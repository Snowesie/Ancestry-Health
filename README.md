# Ancestry Health

A stylized sci-fi DNA Explorer prototype for exploring raw DNA health insights across cardiovascular, neurological, cancer risk, metabolic, pharmacogenomic, carrier status, phenotype, nutrition, immune, ancestry, rare disease, and wellness categories.

## Local website link and port

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Open the website at: `http://localhost:4173` (or the forwarded port 4173 URL in Codespaces/containers).

## Features

- Genome Dashboard-inspired light UI with a private upload-first workflow and GenVue-style ClinVar locus result routing.
- Browser-only parser for raw DNA TXT/CSV/TSV files up to 1 GB.
- Chunked 4 MB file reading to keep large-file analysis responsive.
- Preview metrics for scanned rows, variant-like rows, sampled GC content, and NCBI marker hits.
- Results page with every matched local ClinVar/NCBI marker seed, meaning, category, source routes, line counts, and downloadable JSON.
- Category detail panel that opens from each category tile and shows category-specific marker matches, detected genetic traits, and watched SNP rules.
- Genetic trait detector algorithm using local SNP/genotype rules inspired by referenced open-source DNA analysis repositories.
- 24 selectable analysis categories covering preventative care, disease risk, traits, carrier screening, pharmacogenomics, ancestry, and wellness modules.
- Dataset routing concepts for ClinVar, NCBI, Genetic Genie, and 1000 Genomes annotations.
- Compact ClinVar locus seed matching by rsID and chromosome position for candidate clinical interpretation results.
- Integrated expanded panels, fun trait formatting, research templates, and genotype lookups adapted from the provided Python workflows.
- ClinicalTrials.gov query integration for finding-based searches such as AMD/vision, clotting risk, methylation, detox/drug metabolism, and pharmacogenomics.
- Browser-side variant verification targets with local GWAS/effect risk alleles, proxy marker notes, and reverse-complement caution flags adapted from the provided Ensembl verification workflow.
- In-browser final Markdown report generation following `DNA_Analysis_Steps.md`, including critical findings, wellness/trait findings, report-style risk-card interpretations, pharmacogenomic cautions, research topics, clinical trials, and limitations.

> This prototype is for research and educational use only. It is not a medical device and does not provide diagnosis or treatment advice.

## Synthetic demo file

The website includes a synthetic, fictional DNA sample for quick UI validation. Click **Load synthetic sample** in the upload panel, or download `samples/ancestrydna-test-file.txt` and upload it manually. This file is not real genetic data and is only intended to exercise marker matching, trait detection, category results, and report exports.

## Optional full local database downloads

The static site ships compact seed data for fast browser previews. For deeper offline workflows, run the bundled database downloader once from the repository root:

```bash
python3 download_databases.py --clinvar
python3 download_databases.py --pharmgkb
```

- `download_databases.py --clinvar` downloads NCBI ClinVar `variant_summary.txt.gz`, filters GRCh37 single-nucleotide variants, and writes `data/clinvar_snps_grch37.tsv`.
- `download_databases.py --pharmgkb` prints manual PharmGKB download instructions and verifies whether `data/clinical_annotations.tsv` and `data/clinical_ann_alleles.tsv` are present.
- `config.py` centralizes the local data paths used by the downloader. The DNA website itself remains browser-only and does not upload user DNA files.

## Local NCBI data

The app includes compact JSON files in `data/` derived from the NCBI Data & Software guide. These files do not bundle full NCBI databases; instead, they provide official resource routes and a small marker seed set so the browser preview can prioritize rows that should be checked against ClinVar, dbSNP, Gene, RefSeq, BLAST, and CDD.

- `data/ncbi_data_software_resources.json` — local catalog of official NCBI resource routes.
- `data/health_marker_reference.json` — educational marker seeds mapped to NCBI resource routes for improved preview triage.
- `data/clinvar_loci_reference.json` — compact ClinVar-style locus seeds for rsID and chromosome-position matching.
- `data/expanded_panels_reference.json` — expanded panel and fun trait definitions adapted for browser-side genotype matching.
- `data/research_templates.json` — high-priority finding topics and suggested follow-up query templates.
- `data/clinical_trials_queries.json` — ClinicalTrials.gov condition/query mappings adapted from the provided trial-search scripts.
- `data/gwas_risk_alleles.json` — local GWAS/effect allele lookup used for browser-side variant verification.
- `data/variant_verification_reference.json` — target rsIDs and HLA/UGT proxy notes adapted from the provided verification workflow.
- `data/snp_reference.csv` — CSV SNP panel reference for workflows that expect `snp_reference.py`-style panel records.
- `data/clinical_interpretations.json` — report guardrails and gene-level interpretation notes.
- `data/risk_interpretation_rules.json` — report-style risk-card rules adapted from the provided Python generator, including PGx, clotting, carrier, APOE, NAT2, cancer, cardiovascular, liver, vision, and proxy-marker cautions.

## Python project metadata

This repo is still a static website, but it includes `pyproject.toml` and a tiny dependency-free build backend so tooling that runs `pip install -e .` recognizes it as a valid Python project without downloading build dependencies.