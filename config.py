from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
CLINVAR_GZ = DATA_DIR / "variant_summary.txt.gz"
CLINVAR_TSV = DATA_DIR / "clinvar_snps_grch37.tsv"
PHARMGKB_ANNOTATIONS = DATA_DIR / "clinical_annotations.tsv"
PHARMGKB_ALLELES = DATA_DIR / "clinical_ann_alleles.tsv"
