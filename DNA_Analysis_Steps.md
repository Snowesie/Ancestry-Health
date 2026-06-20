# DNA Analysis Pipeline: Reproducible Workflow

This project includes a browser-side adaptation of the requested workflow for AncestryDNA/23andMe-style raw data files. The website keeps uploaded DNA data in the browser, parses large files in chunks, and uses local reference data for education-focused triage.

## Browser workflow implemented

1. **Ingestion & quality preview**: stream the raw TXT/CSV/TSV file, count rows, detect variant-like rows, sample GC content, and enforce the 1 GB file limit.
2. **Core traits and wellness**: match uploaded rsIDs/genotypes against local SNP reference rows, trait detector rules, and expanded panels.
3. **Strand / allele caution**: compare observed genotypes against local GWAS/effect alleles, proxy notes, and reverse-complement caution flags.
4. **Daily life and aging**: use local methylation, nutrition, longevity, skin, sleep, fitness, and phenotype SNP rules.
5. **Hidden actionable risks**: surface ClinVar-style seed loci, pharmacogenomic markers, clotting risk markers, and HLA proxy notes with confirmation guardrails.
6. **Expanded panels**: build cardiometabolic, neuro/psych, cancer, pharmacogenomics, lifestyle, functional health, and fun trait panels from local data.
7. **Research augmentation**: generate research-template topics and suggested follow-up queries for higher-priority findings.
8. **Clinical trials search**: optionally query ClinicalTrials.gov API v2 for recruiting studies mapped to detected critical findings.
9. **Final report generation**: generate Markdown/HTML-style report content in-browser using parsed results, clinical interpretation guardrails, trials, and limitations.

## Local reference tables

- `data/snp_reference.csv` — browser-compatible panel/rsID/label/effect allele table.
- `data/clinical_interpretations.json` — clinical guardrails and gene-level interpretation notes.
- `data/gwas_risk_alleles.json` — local GWAS/effect allele table.
- `data/clinvar_loci_reference.json` — compact ClinVar-style rsID/locus seed table.

## Limitations

This website is not a medical device. SNP-array raw data can be incomplete, strand-dependent, and unreliable for indels/repeats/CNVs. Confirm all actionable findings with a qualified clinician, genetic counselor, or clinical-grade laboratory test.
