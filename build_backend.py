"""Tiny dependency-free build backend for the static Ancestry Health prototype.

The repository is primarily a static website, but some environments run
`pip install -e .` as a project check. This backend makes the repo a valid
PEP 517 Python project without requiring setuptools or network access.
"""

from __future__ import annotations

import base64
import csv
import hashlib
import io
import os
import pathlib
import zipfile

NAME = "ancestry-health"
NORMALIZED = "ancestry_health"
VERSION = "0.1.0"
DIST_INFO = f"{NORMALIZED}-{VERSION}.dist-info"


def _metadata() -> str:
    readme = pathlib.Path("README.md").read_text(encoding="utf-8") if pathlib.Path("README.md").exists() else ""
    return "\n".join(
        [
            "Metadata-Version: 2.3",
            f"Name: {NAME}",
            f"Version: {VERSION}",
            "Summary: Static sci-fi DNA health explorer prototype with local NCBI-backed preview data.",
            "Requires-Python: >=3.9",
            "Description-Content-Type: text/markdown",
            "",
            readme,
        ]
    )


def _wheel() -> str:
    return "\n".join(
        [
            "Wheel-Version: 1.0",
            "Generator: ancestry-health-build-backend",
            "Root-Is-Purelib: true",
            "Tag: py3-none-any",
            "",
        ]
    )


def _hash(data: bytes) -> str:
    digest = hashlib.sha256(data).digest()
    return "sha256=" + base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


def _write_metadata(metadata_directory: str) -> str:
    dist_info = pathlib.Path(metadata_directory, DIST_INFO)
    dist_info.mkdir(parents=True, exist_ok=True)
    (dist_info / "METADATA").write_text(_metadata(), encoding="utf-8")
    (dist_info / "WHEEL").write_text(_wheel(), encoding="utf-8")
    (dist_info / "RECORD").write_text("", encoding="utf-8")
    return DIST_INFO


def get_requires_for_build_wheel(config_settings=None):
    return []


def get_requires_for_build_editable(config_settings=None):
    return []


def prepare_metadata_for_build_wheel(metadata_directory, config_settings=None):
    return _write_metadata(metadata_directory)


def prepare_metadata_for_build_editable(metadata_directory, config_settings=None):
    return _write_metadata(metadata_directory)


def build_wheel(wheel_directory, config_settings=None, metadata_directory=None):
    return _build_wheel(wheel_directory)


def build_editable(wheel_directory, config_settings=None, metadata_directory=None):
    return _build_wheel(wheel_directory)


def _build_wheel(wheel_directory: str) -> str:
    filename = f"{NORMALIZED}-{VERSION}-py3-none-any.whl"
    wheel_path = pathlib.Path(wheel_directory, filename)
    records: list[tuple[str, bytes]] = []

    metadata_bytes = _metadata().encode("utf-8")
    wheel_bytes = _wheel().encode("utf-8")
    records.append((f"{DIST_INFO}/METADATA", metadata_bytes))
    records.append((f"{DIST_INFO}/WHEEL", wheel_bytes))

    record_buffer = io.StringIO()
    writer = csv.writer(record_buffer, lineterminator="\n")
    for path, data in records:
        writer.writerow([path, _hash(data), str(len(data))])
    writer.writerow([f"{DIST_INFO}/RECORD", "", ""])
    record_bytes = record_buffer.getvalue().encode("utf-8")

    os.makedirs(wheel_directory, exist_ok=True)
    with zipfile.ZipFile(wheel_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for path, data in records:
            archive.writestr(path, data)
        archive.writestr(f"{DIST_INFO}/RECORD", record_bytes)
    return filename
