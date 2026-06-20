#!/usr/bin/env python3
"""Download external reference databases for fully local/offline DNA analysis.

This is the only repository script intended to access the network. It downloads
ClinVar's public variant_summary file and filters it to a compact GRCh37 SNP TSV.
PharmGKB bulk files require a free account, so this script prints exact manual
steps and verifies whether the expected files are present.
"""

from __future__ import annotations

import argparse
import csv
import gzip
from urllib.error import URLError
from urllib.request import urlretrieve

from config import CLINVAR_GZ, CLINVAR_TSV, DATA_DIR, PHARMGKB_ALLELES, PHARMGKB_ANNOTATIONS

CLINVAR_URL = "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz"


def _progress_hook(block_num: int, block_size: int, total_size: int) -> None:
    if total_size <= 0:
        return
    downloaded = block_num * block_size
    pct = min(100, downloaded * 100 // total_size)
    mb = downloaded / (1024 * 1024)
    total_mb = total_size / (1024 * 1024)
    print(f"\r  [{pct:3d}%] {mb:.1f} / {total_mb:.1f} MB", end="", flush=True)


def review_to_stars(review_status: str) -> int:
    status = review_status.lower()
    if "practice guideline" in status or "expert panel" in status:
        return 4
    if "multiple submitters" in status and "no conflicts" in status:
        return 3
    if "multiple submitters" in status:
        return 2
    if "criteria provided" in status:
        return 1
    return 0


def download_clinvar() -> bool:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    print("Downloading ClinVar variant_summary.txt.gz")
    print(f"Source: {CLINVAR_URL}")
    try:
        urlretrieve(CLINVAR_URL, CLINVAR_GZ, reporthook=_progress_hook)
        print()
    except URLError as exc:
        print(f"Download failed: {exc}")
        print(f"Download manually and place the file at: {CLINVAR_GZ}")
        return False

    fields = [
        "chrom", "pos", "ref", "alt", "start", "stop", "strand", "variation_type",
        "variation_id", "rcv", "allele_id", "symbol", "clinical_significance",
        "pathogenic", "likely_pathogenic", "uncertain_significance", "likely_benign",
        "benign", "review_status", "all_traits", "origin", "gold_stars", "conflicted",
    ]
    total = kept = 0
    with gzip.open(CLINVAR_GZ, "rt", encoding="utf-8", errors="replace") as source, CLINVAR_TSV.open("w", newline="", encoding="utf-8") as target:
        reader = csv.DictReader(source, delimiter="\t")
        writer = csv.DictWriter(target, fieldnames=fields, delimiter="\t")
        writer.writeheader()
        for row in reader:
            total += 1
            if row.get("Assembly") != "GRCh37":
                continue
            ref = row.get("ReferenceAllele", "")
            alt = row.get("AlternateAllele", "")
            if len(ref) != 1 or len(alt) != 1 or ref == "na" or alt == "na":
                continue
            significance = row.get("ClinicalSignificance", "")
            lowered = significance.lower()
            writer.writerow({
                "chrom": row.get("Chromosome", ""),
                "pos": row.get("Start", ""),
                "ref": ref,
                "alt": alt,
                "start": row.get("Start", ""),
                "stop": row.get("Stop", ""),
                "strand": "+",
                "variation_type": row.get("Type", ""),
                "variation_id": row.get("VariationID", ""),
                "rcv": row.get("RCVaccession", ""),
                "allele_id": row.get("#AlleleID", ""),
                "symbol": row.get("GeneSymbol", ""),
                "clinical_significance": significance,
                "pathogenic": "1" if "pathogenic" in lowered and "likely" not in lowered else "0",
                "likely_pathogenic": "1" if "likely pathogenic" in lowered else "0",
                "uncertain_significance": "1" if "uncertain" in lowered else "0",
                "likely_benign": "1" if "likely benign" in lowered else "0",
                "benign": "1" if lowered.startswith("benign") else "0",
                "review_status": row.get("ReviewStatus", ""),
                "all_traits": row.get("PhenotypeList", ""),
                "origin": row.get("Origin", ""),
                "gold_stars": review_to_stars(row.get("ReviewStatus", "")),
                "conflicted": "1" if "conflict" in lowered else "0",
            })
            kept += 1
    CLINVAR_GZ.unlink(missing_ok=True)
    print(f"ClinVar complete: {total:,} rows scanned, {kept:,} GRCh37 SNP rows written to {CLINVAR_TSV}")
    return True


def check_pharmgkb() -> bool:
    print("PharmGKB requires a free account for bulk downloads.")
    print("1. Create an account at https://www.pharmgkb.org/")
    print("2. Download Clinical Annotations from https://www.pharmgkb.org/downloads")
    print(f"3. Place clinical_annotations.tsv and clinical_ann_alleles.tsv in {DATA_DIR}")
    present = PHARMGKB_ANNOTATIONS.exists() and PHARMGKB_ALLELES.exists()
    print("PharmGKB files present." if present else "PharmGKB files not found yet.")
    return present


def main() -> int:
    parser = argparse.ArgumentParser(description="Download local reference databases for offline DNA analysis.")
    parser.add_argument("--clinvar", action="store_true", help="Download/filter ClinVar only")
    parser.add_argument("--pharmgkb", action="store_true", help="Print/check PharmGKB instructions only")
    args = parser.parse_args()
    if args.pharmgkb and not args.clinvar:
        return 0 if check_pharmgkb() else 1
    if not args.pharmgkb or args.clinvar:
        download_clinvar()
    if not args.clinvar:
        check_pharmgkb()
    print("After downloads, analysis can run offline and DNA data stays local.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
