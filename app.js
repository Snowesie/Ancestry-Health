const ONE_GB = 1024 * 1024 * 1024;
const CHUNK_SIZE = 4 * 1024 * 1024;

const ncbiState = { resources: [], markers: [], markerByRsid: new Map(), markerByGene: new Map(), traitRules: [], traitByRsid: new Map(), clinvarLoci: [], clinvarByRsid: new Map(), clinvarByPosition: new Map(), expandedPanels: {}, funPanels: {}, researchTemplates: {}, trialQueries: {}, gwasRiskAlleles: {}, proxyNotes: {}, verificationTargets: [], clinicalInterpretations: {}, riskInterpretation: { rules: [], apoe: {}, nat2: {} }, loaded: false };

const categories = [
  { name: 'Cardiovascular', icon: '🫀', description: 'Heart disease, cholesterol transport, blood pressure, clotting, and vascular inflammation signals.', tags: ['LDLR', 'APOB', 'NOS3', 'F5'] },
  { name: 'Neurological', icon: '🧠', description: 'Cognition, migraine, sleep rhythm, neuroinflammation, dementia-associated markers, and neurotransmitter pathways.', tags: ['APOE', 'COMT', 'BDNF', 'CLOCK'] },
  { name: 'Cancer Risk', icon: '🎗️', description: 'Hereditary cancer predisposition, DNA repair, tumor suppressor, and screening conversation flags.', tags: ['BRCA1', 'BRCA2', 'TP53', 'CHEK2'] },
  { name: 'Metabolic', icon: '⚗️', description: 'Glucose regulation, insulin sensitivity, lipid handling, methylation, and mitochondrial energy metabolism.', tags: ['MTHFR', 'FTO', 'TCF7L2', 'PPARG'] },
  { name: 'Pharmacogenomics', icon: '💊', description: 'Medication response, detoxification enzymes, transporter activity, and drug dosing considerations.', tags: ['CYP2D6', 'CYP2C19', 'SLCO1B1', 'VKORC1'] },
  { name: 'Carrier Status', icon: '🧫', description: 'Recessive disease carrier markers that may be relevant for family planning and genetic counseling.', tags: ['CFTR', 'HEXA', 'HBB', 'PAH'] },
  { name: 'Traits & Phenotype', icon: '🧬', description: 'Observable traits including eye color, lactose tolerance, caffeine response, taste, and morphology.', tags: ['LCT', 'HERC2', 'ACTN3', 'ALDH2'] },
  { name: 'Nutrition', icon: '🥗', description: 'Vitamin metabolism, nutrient absorption, fatty acid processing, and antioxidant pathway markers.', tags: ['VDR', 'BCMO1', 'FADS1', 'SOD2'] },
  { name: 'Fitness & Recovery', icon: '🏃', description: 'Power/endurance balance, collagen and tendon risk, oxygen utilization, and recovery biology.', tags: ['ACE', 'ACTN3', 'COL5A1', 'AMPD1'] },
  { name: 'Immune & Autoimmune', icon: '🛡️', description: 'HLA context, inflammatory tone, immune regulation, celiac-associated variants, and autoimmune predisposition.', tags: ['HLA', 'IL6', 'TNF', 'PTPN22'] },
  { name: 'Digestive & Microbiome', icon: '🦠', description: 'Gut barrier, celiac and lactose pathways, bile acid handling, and microbiome-adjacent host genetics.', tags: ['FUT2', 'LCT', 'HLA-DQ', 'NOD2'] },
  { name: 'Hormonal & Endocrine', icon: '⚖️', description: 'Thyroid, sex hormone metabolism, adrenal response, PCOS-adjacent signals, and endocrine rhythm markers.', tags: ['DIO2', 'SHBG', 'CYP19A1', 'TSHR'] },
  { name: 'Mental Health', icon: '🌙', description: 'Stress response, mood biology, circadian regulation, and neurotransmitter metabolism associations.', tags: ['SLC6A4', 'MAOA', 'COMT', 'FKBP5'] },
  { name: 'Inflammation & Pain', icon: '🔥', description: 'Inflammatory cytokines, pain sensitivity, histamine response, and recovery from tissue stress.', tags: ['IL1B', 'TNF', 'TRPV1', 'AOC1'] },
  { name: 'Detox & Methylation', icon: '♻️', description: 'Methylation cycle, glutathione, sulfation, oxidative stress defense, and xenobiotic metabolism.', tags: ['MTHFR', 'MTRR', 'GSTT1', 'NAT2'] },
  { name: 'Ancestry & Population', icon: '🌍', description: 'Population frequency context, ancestry-informative markers, haplogroup hints, and regional variant background.', tags: ['AIMs', 'mtDNA', 'Y-DNA', '1KG'] },
  { name: 'Rare Disease Flags', icon: '🔎', description: 'ClinVar-prioritized pathogenic or likely pathogenic flags that should be reviewed by professionals.', tags: ['ClinVar', 'OMIM', 'ACMG', 'LOF'] },
  { name: 'Longevity', icon: '⏳', description: 'Healthy aging pathways, lipid longevity markers, DNA repair, cellular stress, and inflammation moderation.', tags: ['FOXO3', 'APOE', 'SIRT1', 'TERT'] },
  { name: 'Skin & Allergy', icon: '✨', description: 'Pigmentation, sun sensitivity, histamine, eczema-associated biology, and allergy tendency.', tags: ['MC1R', 'FLG', 'HLA', 'AOC1'] },
  { name: 'Reproductive Health', icon: '🧡', description: 'Fertility-adjacent markers, pregnancy nutrient pathways, hormone handling, and carrier-screening prompts.', tags: ['MTHFR', 'FSHR', 'F2', 'CFTR'] },
  { name: 'Blood & Clotting', icon: '🩸', description: 'Thrombophilia, hemochromatosis, anemia-related markers, and blood group-associated variants.', tags: ['F5', 'F2', 'HFE', 'HBB'] },
  { name: 'Vision & Hearing', icon: '👁️', description: 'Macular degeneration, pigmentation-linked vision traits, and hearing-loss-associated variant prompts.', tags: ['CFH', 'ARMS2', 'GJB2', 'OPA1'] },
  { name: 'Respiratory', icon: '🫁', description: 'Asthma tendency, airway inflammation, nicotine metabolism, and pulmonary risk context.', tags: ['CHRNA5', 'ORMDL3', 'SERPINA1', 'IL13'] },
  { name: 'Kidney & Liver', icon: '🧪', description: 'Filtration, uric acid handling, bile processing, alcohol response, and hepatic detox pathways.', tags: ['APOL1', 'SLC2A9', 'PNPLA3', 'ALDH2'] }
];

const selectedCategories = new Set(['Cardiovascular', 'Neurological', 'Cancer Risk', 'Metabolic', 'Pharmacogenomics']);
const grid = document.querySelector('#categoryGrid');
const insightList = document.querySelector('#insightList');
const selectedCount = document.querySelector('#selectedCount');
const ncbiStatus = document.querySelector('#ncbiStatus');

function renderCategories() {
  grid.innerHTML = categories.map(category => `
    <button class="category-card ${selectedCategories.has(category.name) ? 'active' : ''} ${activeCategory === category.name ? 'opened' : ''}" data-category="${category.name}" aria-pressed="${selectedCategories.has(category.name)}">
      <span class="category-glow"></span>
      <div class="card-top"><span class="icon">${category.icon}</span><span class="status-label">${selectedCategories.has(category.name) ? 'Selected' : 'Optional'}</span></div>
      <h3>${category.name}</h3>
      <p>${category.description}</p>
      <div class="tag-list">${category.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
    </button>
  `).join('');
  selectedCount.textContent = `${selectedCategories.size} selected`;
}

function updateInsights(extra = 'Upload a file to begin local variant matching and category triage.') {
  const active = [...selectedCategories];
  const activeSummary = active.length ? `${active.slice(0, 8).join(', ')}${active.length > 8 ? `, +${active.length - 8} more` : ''}` : 'None selected';
  insightList.innerHTML = `
    <li><strong>Selected domains:</strong> ${activeSummary}.</li>
    <li><strong>Annotation route:</strong> ClinVar clinical significance, NCBI rsID metadata, Genetic Genie pathway hints, and 1000 Genomes population frequency context.</li>
    <li><strong>Reference behavior:</strong> Rare, pathogenic, pharmacogenomic, and category-tagged variants rise to the top of the preview queue.</li>
    <li>${extra}</li>
  `;
}

function getDisplayOrigin() {
  if (window.location.protocol === 'file:') return 'http://localhost:4173';
  return window.location.origin;
}

function updateLocalLinks() {
  const origin = getDisplayOrigin();
  document.querySelectorAll('.local-site-link').forEach(link => {
    link.href = origin;
  });
  const localSiteUrl = document.querySelector('#localSiteUrl');
  if (localSiteUrl) localSiteUrl.textContent = origin;
}

grid.addEventListener('click', event => {
  const card = event.target.closest('.category-card');
  if (!card) return;
  const name = card.dataset.category;
  activeCategory = name;
  if (selectedCategories.has(name)) selectedCategories.delete(name);
  else selectedCategories.add(name);
  renderCategories();
  renderCategoryDetail(name);
  updateInsights(`Opened ${name}. Category-specific marker and trait results are shown below the category grid.`);
});

document.querySelector('#selectAll').addEventListener('click', () => {
  categories.forEach(category => selectedCategories.add(category.name));
  renderCategories();
  updateInsights('All DNA Explorer-style categories are now included in the report plan.');
});

document.querySelector('#clearAll').addEventListener('click', () => {
  selectedCategories.clear();
  renderCategories();
  updateInsights('No domains are selected. Choose categories before running a focused analysis.');
});

const fileInput = document.querySelector('#dnaFile');
const progressBar = document.querySelector('#progressBar');
const parserStatus = document.querySelector('#parserStatus');
const lineCountEl = document.querySelector('#lineCount');
const variantCountEl = document.querySelector('#variantCount');
const gcContentEl = document.querySelector('#gcContent');
const ncbiMatchCountEl = document.querySelector('#ncbiMatchCount');
const resultsSummary = document.querySelector('#resultsSummary');
const resultsTableBody = document.querySelector('#resultsTableBody');
const downloadResultsButton = document.querySelector('#downloadResults');
const downloadReportButton = document.querySelector('#downloadReport');
const loadSampleButton = document.querySelector('#loadSample');
let latestResults = [];
let latestTraitResults = [];
let latestExpandedPanels = {};
let latestResearchFindings = [];
let latestTrialQueries = [];
let latestTrialResults = [];
let latestVariantVerifications = [];
let latestRiskCards = [];
let activeCategory = null;
const categoryDetail = document.querySelector('#categoryDetail');
const categoryDetailBody = document.querySelector('#categoryDetailBody');
const trialLocationInput = document.querySelector('#trialLocation');
const searchTrialsButton = document.querySelector('#searchTrials');
const trialResults = document.querySelector('#trialResults');

renderCategories();
updateInsights();
updateLocalLinks();
loadNcbiReferenceData();

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (file) parseDnaFile(file);
});

loadSampleButton.addEventListener('click', async () => {
  loadSampleButton.disabled = true;
  parserStatus.textContent = 'Loading synthetic sample file…';
  try {
    const response = await fetch('samples/ancestrydna-test-file.txt');
    if (!response.ok) throw new Error(`sample fetch returned ${response.status}`);
    const text = await response.text();
    const file = new File([text], 'ancestrydna-test-file.txt', { type: 'text/plain' });
    await parseDnaFile(file);
  } catch (error) {
    parserStatus.textContent = `Unable to load sample: ${error.message}. Serve the site over http://localhost:4173 and try again.`;
  } finally {
    loadSampleButton.disabled = false;
  }
});

async function loadNcbiReferenceData() {
  try {
    const [catalogResponse, markerResponse, traitResponse, clinvarResponse, expandedResponse, researchResponse, trialResponse, gwasRiskResponse, verificationResponse, clinicalInterpretationResponse, riskInterpretationResponse] = await Promise.all([
      fetch('data/ncbi_data_software_resources.json'),
      fetch('data/health_marker_reference.json'),
      fetch('data/trait_detector_snps.json'),
      fetch('data/clinvar_loci_reference.json'),
      fetch('data/expanded_panels_reference.json'),
      fetch('data/research_templates.json'),
      fetch('data/clinical_trials_queries.json'),
      fetch('data/gwas_risk_alleles.json'),
      fetch('data/variant_verification_reference.json'),
      fetch('data/clinical_interpretations.json'),
      fetch('data/risk_interpretation_rules.json')
    ]);
    const catalog = await catalogResponse.json();
    const markerReference = await markerResponse.json();
    const traitReference = await traitResponse.json();
    const clinvarReference = await clinvarResponse.json();
    const expandedReference = await expandedResponse.json();
    const researchReference = await researchResponse.json();
    const trialReference = await trialResponse.json();
    const gwasRiskReference = await gwasRiskResponse.json();
    const verificationReference = await verificationResponse.json();
    const clinicalInterpretationReference = await clinicalInterpretationResponse.json();
    const riskInterpretationReference = await riskInterpretationResponse.json();
    ncbiState.resources = catalog.resources || [];
    ncbiState.markers = markerReference.markers || [];
    ncbiState.markerByRsid = new Map(ncbiState.markers.map(marker => [marker.rsid.toLowerCase(), marker]));
    ncbiState.traitRules = traitReference.rules || [];
    ncbiState.clinvarLoci = clinvarReference.loci || [];
    ncbiState.expandedPanels = expandedReference.panels || {};
    ncbiState.funPanels = expandedReference.fun_panels || {};
    ncbiState.researchTemplates = researchReference || {};
    ncbiState.trialQueries = trialReference.queries || {};
    ncbiState.gwasRiskAlleles = gwasRiskReference || {};
    ncbiState.proxyNotes = verificationReference.proxy_notes || {};
    ncbiState.verificationTargets = verificationReference.targets || [];
    ncbiState.clinicalInterpretations = clinicalInterpretationReference || {};
    ncbiState.riskInterpretation = riskInterpretationReference || { rules: [], apoe: {}, nat2: {} };
    ncbiState.clinvarByRsid = new Map(ncbiState.clinvarLoci.map(locus => [locus.rsid.toLowerCase(), locus]));
    ncbiState.clinvarByPosition = new Map(ncbiState.clinvarLoci.map(locus => [`${locus.chromosome}:${locus.positionGRCh37}`, locus]));
    ncbiState.traitByRsid = ncbiState.traitRules.reduce((map, rule) => {
      const rsid = rule.rsid.toLowerCase();
      if (!map.has(rsid)) map.set(rsid, []);
      map.get(rsid).push(rule);
      return map;
    }, new Map());
    ncbiState.markerByGene = ncbiState.markers.reduce((map, marker) => {
      const gene = marker.gene.toUpperCase();
      if (!map.has(gene)) map.set(gene, []);
      map.get(gene).push(marker);
      return map;
    }, new Map());
    ncbiState.loaded = true;
    ncbiStatus.textContent = `Loaded ${ncbiState.resources.length} NCBI resource routes, ${ncbiState.markers.length} clinical marker seeds, ${ncbiState.traitRules.length} trait detector SNP rules, ${ncbiState.clinvarLoci.length} ClinVar locus references, ${Object.keys(ncbiState.expandedPanels).length} expanded panels, ${Object.keys(ncbiState.funPanels).length} fun trait panels, ${Object.keys(ncbiState.trialQueries).length} clinical trial query maps, and ${ncbiState.verificationTargets.length} verification targets, ${(ncbiState.riskInterpretation.rules || []).length} risk-card rules from local data files.`;
    updateInsights('NCBI reference data is loaded locally. Upload a raw file to compare rows against marker seeds and official resource routes.');
    if (activeCategory) renderCategoryDetail(activeCategory);
  } catch (error) {
    ncbiStatus.textContent = 'Unable to load local NCBI data files. Serve the site over http://localhost:4173 so browser fetch can access the data directory.';
    updateInsights('NCBI data files were not loaded, so the preview will use basic variant counting only.');
  }
}

function normalizeGenotype(value) {
  return value.toUpperCase().replace(/[()]/g, '').replace(/[\/|\s]+/g, ';').replace(/;+$/g, '');
}

function parseRowVariant(row) {
  const parts = row.trim().split(/[\s,]+/).filter(Boolean);
  const rsid = (row.match(/\brs\d+\b/i) || [])[0];
  if (!rsid) return null;
  const alleles = parts.filter(part => /^[ACGTID-]$/i.test(part));
  const genotype = alleles.length >= 2 ? `${alleles.at(-2)};${alleles.at(-1)}` : (parts.at(-1) || '');
  return { rsid, genotype: normalizeGenotype(genotype) };
}

function addTraitMatch(traitMatches, rule, lineNumber, row, genotype) {
  const key = `${rule.rsid}-${rule.trait}-${genotype}`;
  const existing = traitMatches.get(key) || { rule, genotype, count: 0, firstLine: lineNumber, lastLine: lineNumber, example: row.slice(0, 180) };
  existing.count += 1;
  existing.lastLine = lineNumber;
  traitMatches.set(key, existing);
}

function collectTraitMatches(row, traitMatches, lineNumber) {
  if (!ncbiState.loaded) return;
  const parsed = parseRowVariant(row);
  if (!parsed) return;
  const rules = ncbiState.traitByRsid.get(parsed.rsid.toLowerCase()) || [];
  rules.forEach(rule => {
    const normalizedRuleGenotypes = rule.genotypes.map(normalizeGenotype);
    if (normalizedRuleGenotypes.includes(parsed.genotype)) {
      addTraitMatch(traitMatches, rule, lineNumber, row, parsed.genotype);
    }
  });
}

function toTraitResults(traitMatches) {
  return [...traitMatches.values()].map(match => ({
    rsid: match.rule.rsid,
    genotype: match.genotype,
    trait: match.rule.trait,
    category: match.rule.category,
    effect: match.rule.effect,
    confidence: match.rule.confidence,
    count: match.count,
    firstLine: match.firstLine,
    lastLine: match.lastLine
  })).sort((a, b) => b.count - a.count || a.trait.localeCompare(b.trait));
}

function recordGenotype(row, genotypeLookup) {
  const parsed = parseRowVariant(row);
  if (parsed?.rsid && parsed.genotype) genotypeLookup.set(parsed.rsid, parsed.genotype);
}

function formatFunTrait(entry, genotype) {
  if (!genotype) return `${entry.label} (${entry.rsid}): Not Found`;
  if (!entry.effect_allele) return `${entry.label} (${entry.rsid}): Genotype ${genotype}`;
  const alleleCount = genotype.replace(/;/g, '').split('').filter(allele => allele === entry.effect_allele).length;
  let message;
  if (alleleCount === 0) {
    message = `${entry.label} (${entry.rsid}): Genotype ${genotype}. This marker is more often linked to ${entry.non_effect_trait || `not carrying the ${entry.effect_allele} effect allele`}.`;
  } else if (alleleCount === 1) {
    message = `${entry.label} (${entry.rsid}): Genotype ${genotype}. One copy of the allele has been associated with ${entry.effect_trait}.`;
  } else {
    message = `${entry.label} (${entry.rsid}): Genotype ${genotype}. Two copies of the allele have been associated with ${entry.effect_trait}, often with a stronger effect.`;
  }
  return entry.evidence_note ? `${message} ${entry.evidence_note}` : message;
}

function buildExpandedPanels(genotypeLookup) {
  const panels = {};
  Object.entries(ncbiState.expandedPanels).forEach(([panelName, records]) => {
    panels[panelName] = records.map(entry => ({ ...entry, genotype: genotypeLookup.get(entry.rsid) || 'Not Found' }));
  });
  const funPanels = {};
  Object.entries(ncbiState.funPanels).forEach(([panelName, records]) => {
    funPanels[panelName] = records.map(entry => ({
      ...entry,
      genotype: genotypeLookup.get(entry.rsid) || null,
      message: formatFunTrait(entry, genotypeLookup.get(entry.rsid))
    }));
  });
  return { panels, funPanels };
}

function buildResearchFindings(markerResults, traitResults) {
  const present = new Set([...markerResults.map(result => result.rsid), ...traitResults.map(result => result.rsid)]);
  return Object.entries(ncbiState.researchTemplates)
    .filter(([, template]) => (template.rsids || []).some(rsid => present.has(rsid)))
    .map(([label, template]) => ({ label, topic: template.topic, suggested_query: template.suggested_query, matched_rsids: (template.rsids || []).filter(rsid => present.has(rsid)) }));
}

function buildTrialQueries(markerResults, traitResults) {
  const presentRsids = new Set([...markerResults.map(result => result.rsid), ...traitResults.map(result => result.rsid)]);
  const presentCategories = new Set([...markerResults.map(result => result.category), ...traitResults.map(result => result.category)]);
  return Object.values(ncbiState.trialQueries).filter(query => {
    const rsidMatch = (query.match_rsids || []).some(rsid => presentRsids.has(rsid));
    const categoryMatch = (query.match_categories || []).some(category => presentCategories.has(category));
    return rsidMatch || categoryMatch;
  });
}

function complementAllele(allele) {
  return { A: 'T', T: 'A', C: 'G', G: 'C' }[allele] || allele;
}

function buildVariantVerifications(genotypeLookup) {
  return ncbiState.verificationTargets.map(rsid => {
    const genotype = genotypeLookup.get(rsid) || null;
    const riskAllele = ncbiState.gwasRiskAlleles[rsid] || null;
    const proxyNote = ncbiState.proxyNotes[rsid] || null;
    if (!genotype) {
      return { rsid, observed_genotype: null, match_status: 'missing_in_file', gwas_risk_allele: riskAllele, proxy_note: proxyNote, note: 'Target rsID was not found in the uploaded file.' };
    }
    const observed = genotype.replace(/;/g, '').split('');
    const riskCount = riskAllele ? observed.filter(allele => allele === riskAllele).length : 0;
    const complementCount = riskAllele ? observed.filter(allele => allele === complementAllele(riskAllele)).length : 0;
    let matchStatus = 'observed_no_risk_table';
    let note = 'No local GWAS/effect risk allele is available for this marker.';
    if (riskAllele) {
      if (riskCount > 0) {
        matchStatus = riskCount === 2 ? 'risk_allele_homozygous' : 'risk_allele_heterozygous';
        note = `${riskCount} copy/copies of local risk/effect allele ${riskAllele} observed.`;
      } else if (complementCount > 0) {
        matchStatus = 'possible_reverse_complement';
        note = `Observed allele may be reverse complement of local risk allele ${riskAllele}; verify strand against Ensembl/ClinVar before interpretation.`;
      } else {
        matchStatus = 'risk_allele_absent';
        note = `Local risk/effect allele ${riskAllele} was not observed.`;
      }
    }
    return { rsid, observed_genotype: genotype, match_status: matchStatus, gwas_risk_allele: riskAllele, proxy_note: proxyNote, note };
  });
}


function alleleCount(genotype, allele) {
  if (!genotype || !allele) return 0;
  return genotype.replace(/;/g, '').split('').filter(base => base === allele).length;
}

function zygosityLabel(count) {
  if (count >= 2) return 'homozygous risk allele';
  if (count === 1) return 'heterozygous risk allele';
  return 'observed marker';
}

function buildRiskCards(genotypeLookup) {
  const rules = ncbiState.riskInterpretation.rules || [];
  const cards = [];
  rules.forEach(rule => {
    const genotype = genotypeLookup.get(rule.rsid);
    if (!genotype) return;
    const count = rule.risk_allele ? alleleCount(genotype, rule.risk_allele) : 1;
    if (rule.risk_allele && count === 0) return;
    const proxyNote = ncbiState.proxyNotes[rule.rsid] || '';
    cards.push({
      label: rule.label,
      rsid: rule.rsid,
      genotype,
      riskAllele: rule.risk_allele || 'non-SNP / manual review',
      alleleCount: count,
      level: rule.level || 'info',
      category: rule.category || 'Risk Review',
      evidence: rule.evidence || 'local rule',
      description: `${rule.description} ${rule.risk_allele ? `Detected ${zygosityLabel(count)} (${count} copy/copies of ${rule.risk_allele}).` : 'Marker observed; manual review required.'}`,
      action: rule.action,
      proxyNote
    });
  });

  const apoe = ncbiState.riskInterpretation.apoe || {};
  const apoeRsids = apoe.required_rsids || [];
  if (apoeRsids.every(rsid => genotypeLookup.has(rsid))) {
    const key = apoeRsids.map(rsid => genotypeLookup.get(rsid)).join('|');
    cards.push({
      label: 'APOE haplotype context',
      rsid: apoeRsids.join(' + '),
      genotype: key,
      riskAllele: 'haplotype pair',
      alleleCount: 0,
      level: /ε4/.test(apoe.haplotype_map?.[key] || '') ? 'med' : 'info',
      category: 'Neurological',
      evidence: 'haplotype rule',
      description: apoe.haplotype_map?.[key] || `APOE components observed (${key}); mapping unavailable in local rules.`,
      action: 'Interpret APOE only with rs429358 + rs7412 together, verified strand/orientation, and clinical context.',
      proxyNote: ''
    });
  }

  const nat2 = ncbiState.riskInterpretation.nat2 || {};
  const nat2Rsids = nat2.rsids || [];
  if (nat2Rsids.length && nat2Rsids.every(rsid => genotypeLookup.has(rsid))) {
    const slowCount = nat2Rsids.reduce((sum, rsid) => sum + alleleCount(genotypeLookup.get(rsid), nat2.slow_alleles?.[rsid]), 0);
    const status = slowCount >= 2 ? 'Likely slow acetylator screening pattern' : slowCount === 1 ? 'Indeterminate partial NAT2 pattern' : 'No slow NAT2 markers in this partial panel';
    cards.push({
      label: nat2.label || 'NAT2 acetylation screening',
      rsid: nat2Rsids.join(' + '),
      genotype: nat2Rsids.map(rsid => `${rsid}:${genotypeLookup.get(rsid)}`).join('; '),
      riskAllele: 'partial NAT2 haplotype',
      alleleCount: slowCount,
      level: slowCount >= 2 ? 'med' : 'info',
      category: 'Detox & Methylation',
      evidence: 'partial PGx panel',
      description: `${status}; ${slowCount} slow allele calls across rs1801280/rs1799930/rs1799931.`,
      action: nat2.action || 'Confirm clinically before drug decisions.',
      proxyNote: ''
    });
  }

  const levelOrder = { high: 0, med: 1, low: 2, info: 3 };
  return cards.sort((a, b) => (levelOrder[a.level] ?? 9) - (levelOrder[b.level] ?? 9) || a.label.localeCompare(b.label));
}

function updateTrialSearchState() {
  searchTrialsButton.disabled = latestTrialQueries.length === 0;
  trialResults.textContent = latestTrialQueries.length
    ? `${latestTrialQueries.length} finding-based ClinicalTrials.gov searches are ready: ${latestTrialQueries.map(query => query.label).join(', ')}.`
    : 'No mapped clinical trial searches were triggered by the parsed findings.';
}

async function fetchTrialsForQuery(query, location) {
  const params = new URLSearchParams({
    'query.cond': query.condition,
    'filter.overallStatus': 'RECRUITING',
    pageSize: '5',
    sort: 'LastUpdatePostDate:desc'
  });
  if (query.query_term) params.set('query.term', query.query_term);
  if (location) params.set('query.locn', location);
  const response = await fetch(`https://clinicaltrials.gov/api/v2/studies?${params}`);
  if (!response.ok) throw new Error(`ClinicalTrials.gov returned ${response.status}`);
  const data = await response.json();
  const studies = (data.studies || []).map(study => {
    const protocol = study.protocolSection || {};
    const ident = protocol.identificationModule || {};
    const design = protocol.designModule || {};
    const nctId = ident.nctId || 'N/A';
    return {
      nct_id: nctId,
      title: ident.briefTitle || 'N/A',
      phase: (design.phases || ['N/A']).join(', '),
      url: nctId !== 'N/A' ? `https://clinicaltrials.gov/study/${nctId}` : ''
    };
  });
  return { label: query.label, query_term: query.query_term || query.condition, total_count: data.totalCount || studies.length, recruiting_studies: studies };
}

async function searchRelevantTrials() {
  if (!latestTrialQueries.length) return;
  const location = trialLocationInput.value.trim();
  searchTrialsButton.disabled = true;
  trialResults.textContent = 'Searching ClinicalTrials.gov recruiting studies…';
  try {
    latestTrialResults = await Promise.all(latestTrialQueries.map(query => fetchTrialsForQuery(query, location)));
    trialResults.innerHTML = latestTrialResults.map(result => `
      <section class="trial-result-card">
        <h4>${result.label}</h4>
        <p>${result.total_count.toLocaleString()} recruiting/filtered studies for ${result.query_term}.</p>
        <ul>${result.recruiting_studies.map(study => `<li><a href="${study.url}" target="_blank" rel="noreferrer">${study.nct_id}</a> — ${study.title}<small>${study.phase}</small></li>`).join('') || '<li>No studies returned in the first page.</li>'}</ul>
      </section>
    `).join('');
  } catch (error) {
    trialResults.textContent = `Unable to fetch ClinicalTrials.gov data: ${error.message}`;
  } finally {
    searchTrialsButton.disabled = latestTrialQueries.length === 0;
  }
}

searchTrialsButton.addEventListener('click', searchRelevantTrials);

function addMatch(matches, marker, lineNumber, row, matchType) {
  const key = marker.rsid;
  const existing = matches.get(key) || { marker, count: 0, matchTypes: new Set(), firstLine: lineNumber, lastLine: lineNumber, example: row.slice(0, 180) };
  existing.count += 1;
  existing.lastLine = lineNumber;
  existing.matchTypes.add(matchType);
  matches.set(key, existing);
}

function parseLocusVariant(row) {
  const parts = row.trim().split(/[\s,]+/).filter(Boolean);
  const rsid = (row.match(/\brs\d+\b/i) || [])[0] || null;
  const looksVcf = parts.length > 4 && /^#?CHROM$/i.test(parts[0]) === false && /^chr?[0-9XYMT]+$/i.test(parts[0]) && /^\d+$/.test(parts[1]);
  if (looksVcf) {
    return { chromosome: parts[0].replace(/^chr/i, ''), position: Number(parts[1]), rsid: parts[2]?.startsWith('rs') ? parts[2] : rsid, genotype: normalizeGenotype(parts.at(-1) || '') };
  }
  const index = parts.findIndex(part => /^rs\d+$/i.test(part));
  if (index >= 0 && parts.length >= index + 4) {
    return { chromosome: parts[index + 1]?.replace(/^chr/i, ''), position: Number(parts[index + 2]), rsid, genotype: normalizeGenotype(parts[index + 3] || '') };
  }
  return rsid ? { chromosome: null, position: null, rsid, genotype: normalizeGenotype(parts.at(-1) || '') } : null;
}

function collectClinvarLociMatches(row, matches, lineNumber) {
  if (!ncbiState.loaded) return;
  const parsed = parseLocusVariant(row);
  if (!parsed) return;
  const byRsid = parsed.rsid ? ncbiState.clinvarByRsid.get(parsed.rsid.toLowerCase()) : null;
  const byPosition = parsed.chromosome && parsed.position ? ncbiState.clinvarByPosition.get(`${parsed.chromosome}:${parsed.position}`) : null;
  const locus = byRsid || byPosition;
  if (!locus) return;
  addMatch(matches, {
    rsid: locus.rsid,
    gene: locus.gene,
    category: locus.category,
    signal: locus.condition,
    meaning: `${locus.meaning} Matched by ${byRsid ? 'rsID' : 'chromosome position'} against local ClinVar locus reference.`,
    clinicalSignificance: locus.clinicalSignificance,
    evidenceLevel: `ClinVar locus seed ${locus.chromosome}:${locus.positionGRCh37}; risk allele ${locus.riskAllele}`,
    resourceIds: ['clinvar', 'dbsnp', 'gene']
  }, lineNumber, row, byRsid ? 'ClinVar rsID/locus' : 'ClinVar locus');
}

function collectNcbiMatches(row, matches, lineNumber) {
  if (!ncbiState.loaded) return;
  const rsids = row.match(/\brs\d+\b/gi) || [];
  rsids.forEach(rsid => {
    const marker = ncbiState.markerByRsid.get(rsid.toLowerCase());
    if (marker) addMatch(matches, marker, lineNumber, row, 'rsID');
  });

  const upperRow = row.toUpperCase();
  ncbiState.markerByGene.forEach((markers, gene) => {
    if (new RegExp(`\\b${gene}\\b`).test(upperRow)) {
      markers.forEach(marker => addMatch(matches, marker, lineNumber, row, 'gene'));
    }
  });
}

function toResults(matches) {
  return [...matches.values()]
    .map(match => ({
      rsid: match.marker.rsid,
      gene: match.marker.gene,
      category: match.marker.category,
      signal: match.marker.signal,
      meaning: match.marker.meaning || match.marker.signal,
      clinicalSignificance: match.marker.clinicalSignificance || 'review official records',
      evidenceLevel: match.marker.evidenceLevel || 'local seed match',
      routes: (match.marker.resourceIds || []).map(id => ncbiState.resources.find(resource => resource.id === id)?.name || id),
      routeUrls: (match.marker.resourceIds || []).map(id => ncbiState.resources.find(resource => resource.id === id)?.officialUrl || ''),
      count: match.count,
      matchTypes: [...match.matchTypes],
      firstLine: match.firstLine,
      lastLine: match.lastLine,
      example: match.example
    }))
    .sort((a, b) => b.count - a.count || a.rsid.localeCompare(b.rsid));
}

function summarizeMatches(matches) {
  const values = toResults(matches);
  if (!values.length) return 'No local NCBI marker seed hits were found in the preview scan. Continue with full ClinVar/dbSNP validation for clinical work.';
  const top = values.slice(0, 5).map(result => `${result.gene} ${result.rsid} (${result.category})`).join('; ');
  const routes = [...new Set(values.flatMap(result => result.routes))].join(', ');
  return `${values.length.toLocaleString()} distinct local ClinVar/NCBI marker hits detected: ${top}${values.length > 5 ? '; more available in the results page' : ''}. Suggested official routes: ${routes || 'ClinVar/dbSNP/Gene'}.`;
}

function renderCategoryDetail(categoryName) {
  if (!categoryName) return;
  const markerResults = latestResults.filter(result => result.category === categoryName);
  const traitResults = latestTraitResults.filter(result => result.category === categoryName);
  const referenceTraits = ncbiState.traitRules.filter(rule => rule.category === categoryName);
  const panelRows = Object.entries(latestExpandedPanels.panels || {}).flatMap(([panel, rows]) => rows.filter(row => row.genotype !== 'Not Found' && row.label.toLowerCase().includes(categoryName.split(' ')[0].toLowerCase())).map(row => ({ panel, ...row })));
  const researchRows = latestResearchFindings.filter(item => item.matched_rsids.some(rsid => markerResults.some(result => result.rsid === rsid) || traitResults.some(result => result.rsid === rsid)));
  const verificationRows = latestVariantVerifications.filter(item => markerResults.some(result => result.rsid === item.rsid) || traitResults.some(result => result.rsid === item.rsid));
  const riskRows = latestRiskCards.filter(item => item.category === categoryName || markerResults.some(result => result.rsid === item.rsid) || traitResults.some(result => result.rsid === item.rsid));
  categoryDetail.querySelector('h3').textContent = `${categoryName} results`;
  const markerHtml = markerResults.length ? markerResults.map(result => `<li><strong>${result.gene} ${result.rsid}</strong> — ${result.meaning}</li>`).join('') : '<li>No parsed ClinVar/NCBI marker seed matches for this category yet.</li>';
  const traitHtml = traitResults.length ? traitResults.map(result => `<li><strong>${result.trait}</strong> (${result.rsid} ${result.genotype}) — ${result.effect}</li>`).join('') : '<li>No genotype-specific trait detector matches for this category yet.</li>';
  const panelHtml = panelRows.length ? panelRows.map(row => `<li><strong>${row.panel}</strong> — ${row.label}: ${row.genotype}</li>`).join('') : '<li>No expanded panel genotype hits for this category yet.</li>';
  const researchHtml = researchRows.length ? researchRows.map(item => `<li><strong>${item.label}</strong> — ${item.topic}<small>${item.suggested_query}</small></li>`).join('') : '<li>No research templates triggered for this category yet.</li>';
  const verificationHtml = verificationRows.length ? verificationRows.map(item => `<li><strong>${item.rsid}</strong> — ${item.match_status}<small>${item.note}${item.proxy_note ? ` ${item.proxy_note}` : ''}</small></li>`).join('') : '<li>No variant verification rows for this category yet.</li>';
  const riskHtml = riskRows.length ? riskRows.map(item => `<li><strong>${item.label}</strong> (${item.rsid} ${item.genotype}) — ${item.description}<small>${item.action}${item.proxyNote ? ` ${item.proxyNote}` : ''}</small></li>`).join('') : '<li>No risk-card rules triggered for this category yet.</li>';
  const referenceHtml = referenceTraits.slice(0, 8).map(rule => `<span>${rule.rsid}: ${rule.trait}</span>`).join('') || '<span>No seeded trait SNPs for this category yet.</span>';
  categoryDetailBody.innerHTML = `
    <div class="category-detail-grid">
      <section><h4>Matched health markers</h4><ul>${markerHtml}</ul></section>
      <section><h4>Detected genetic traits</h4><ul>${traitHtml}</ul></section>
      <section><h4>Expanded panel calls</h4><ul>${panelHtml}</ul></section>
      <section><h4>Research templates</h4><ul>${researchHtml}</ul></section>
      <section><h4>Variant verification</h4><ul>${verificationHtml}</ul></section>
      <section><h4>Risk-card interpretations</h4><ul>${riskHtml}</ul></section>
    </div>
    <div class="trait-chip-list"><strong>Seed SNPs watched:</strong>${referenceHtml}</div>
  `;
}

function renderResults(results, scannedLines, variantRows) {
  latestResults = results;
  if (!results.length) {
    resultsSummary.textContent = `Scanned ${scannedLines.toLocaleString()} lines and ${variantRows.toLocaleString()} variant-like rows. Found ${latestTraitResults.length.toLocaleString()} genotype-specific trait matches, ${latestRiskCards.length.toLocaleString()} risk-card interpretations, and no local ClinVar/NCBI marker seed matches.`;
    resultsTableBody.innerHTML = '<tr><td colspan="6">No local marker seed matches found. Open a category to review genotype-specific trait detector matches and risk-card interpretations, and validate clinical work against current ClinVar, dbSNP, and Gene downloads.</td></tr>';
    downloadResultsButton.disabled = latestTraitResults.length === 0 && latestRiskCards.length === 0;
    downloadReportButton.disabled = latestTraitResults.length === 0 && latestRiskCards.length === 0;
    return;
  }

  const totalOccurrences = results.reduce((sum, result) => sum + result.count, 0);
  resultsSummary.textContent = `Scanned ${scannedLines.toLocaleString()} lines and ${variantRows.toLocaleString()} variant-like rows. Found ${results.length.toLocaleString()} distinct ClinVar/NCBI seed markers, ${latestTraitResults.length.toLocaleString()} genotype-specific trait matches, ${latestRiskCards.length.toLocaleString()} risk-card interpretations, ${latestResearchFindings.length.toLocaleString()} research templates, ${latestVariantVerifications.filter(item => item.observed_genotype).length.toLocaleString()} verified target genotypes, and expanded panel calls across ${totalOccurrences.toLocaleString()} marker line matches.`;
  resultsTableBody.innerHTML = results.map(result => `
    <tr>
      <td><strong>${result.rsid}</strong><small>${result.clinicalSignificance}</small></td>
      <td>${result.gene}</td>
      <td>${result.category}</td>
      <td>${result.routes.join(', ') || 'ClinVar/dbSNP/Gene'}<small>${result.matchTypes.join(' + ')} match</small></td>
      <td>${result.meaning}<small>${result.evidenceLevel}</small></td>
      <td>${result.count.toLocaleString()}<small>first ${result.firstLine.toLocaleString()}, last ${result.lastLine.toLocaleString()}</small></td>
    </tr>
  `).join('');
  downloadResultsButton.disabled = false;
  downloadReportButton.disabled = false;
}

function generateFinalReport() {
  const critical = [...latestResults.filter(result => /pathogenic|drug response|risk/i.test(`${result.clinicalSignificance} ${result.meaning}`)), ...latestRiskCards.filter(card => ['high', 'med'].includes(card.level)).map(card => ({ gene: card.label, rsid: card.rsid, category: card.category, meaning: `${card.description} ${card.action}`, clinicalSignificance: `${card.level} ${card.evidence}` }))];
  const observedVerifications = latestVariantVerifications.filter(item => item.observed_genotype);
  const guardrails = ncbiState.clinicalInterpretations.guardrails || [];
  const lines = [
    '# Helix Horizon DNA Analysis Report',
    '',
    `Generated: ${new Date().toLocaleString()}`,
    '',
    '## Executive summary',
    `- ${latestResults.length} ClinVar/NCBI marker results were found.`,
    `- ${latestTraitResults.length} genotype-specific trait results were found.`,
    `- ${observedVerifications.length} verification target genotypes were observed.`,
    `- ${latestRiskCards.length} report-style risk-card rules were triggered.`,
    `- ${latestResearchFindings.length} research follow-up topics and ${latestTrialQueries.length} clinical-trial query mappings were triggered.`,
    '',
    '## Critical and clinically relevant findings',
    ...(critical.length ? critical.map(result => `- **${result.gene} ${result.rsid}** (${result.category}): ${result.meaning} _${result.clinicalSignificance}._`) : ['- No local critical/actionable seed findings were detected.']),
    '',
    '## Lifestyle, wellness, and traits',
    ...(latestTraitResults.length ? latestTraitResults.map(result => `- **${result.trait}** (${result.rsid}, ${result.genotype}): ${result.effect}`) : ['- No genotype-specific trait rules matched.']),
    '',
    '## Pharmacogenomics and verification cautions',
    ...(observedVerifications.length ? observedVerifications.map(item => `- **${item.rsid}** ${item.observed_genotype}: ${item.match_status}. ${item.note}${item.proxy_note ? ` ${item.proxy_note}` : ''}`) : ['- No verification target genotypes were observed.']),
    '',
    '## Research follow-up topics',
    ...(latestResearchFindings.length ? latestResearchFindings.map(item => `- **${item.label}**: ${item.topic}. Suggested query: ${item.suggested_query}`) : ['- No high-priority research templates were triggered.']),
    '',
    '## Clinical trials',
    ...(latestTrialResults.length ? latestTrialResults.flatMap(result => [`### ${result.label}`, ...result.recruiting_studies.map(study => `- ${study.nct_id}: ${study.title} (${study.phase}) ${study.url}`)]) : ['- Use the ClinicalTrials.gov search button after parsing to fetch recruiting studies for mapped findings.']),
    '',
    '## Limitations and guardrails',
    ...guardrails.map(item => `- ${item}`),
    '- This report is educational and must not be used as diagnosis or treatment advice.'
  ];
  return lines.join('\n');
}

function downloadText(filename, text, type = 'text/markdown') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

downloadReportButton.addEventListener('click', () => {
  downloadText('helix-horizon-final-report.md', generateFinalReport());
});

downloadResultsButton.addEventListener('click', () => {
  const payload = { generatedAt: new Date().toISOString(), markerResults: latestResults, traitResults: latestTraitResults, riskCards: latestRiskCards, expandedPanels: latestExpandedPanels, researchFindings: latestResearchFindings, trialQueries: latestTrialQueries, trialResults: latestTrialResults, variantVerifications: latestVariantVerifications };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'helix-horizon-marker-results.json';
  link.click();
  URL.revokeObjectURL(url);
});

async function parseDnaFile(file) {
  if (file.size > ONE_GB) {
    parserStatus.textContent = 'File rejected: maximum supported size is 1 GB.';
    progressBar.style.width = '0%';
    return;
  }

  let offset = 0;
  let lines = 0;
  let variants = 0;
  let gc = 0;
  let bases = 0;
  let remainder = '';
  const matches = new Map();
  const traitMatches = new Map();
  const genotypeLookup = new Map();
  const decoder = new TextDecoder();

  parserStatus.textContent = `Parsing ${file.name} locally in ${Math.round(CHUNK_SIZE / 1024 / 1024)} MB chunks...`;
  resultsSummary.textContent = 'Parsing in progress. Results will populate after every line has been scanned.';
  resultsTableBody.innerHTML = '<tr><td colspan="6">Scanning file for ClinVar/NCBI marker matches…</td></tr>';
  downloadResultsButton.disabled = true;
  downloadReportButton.disabled = true;

  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK_SIZE);
    const buffer = await chunk.arrayBuffer();
    const text = remainder + decoder.decode(buffer, { stream: true });
    const rows = text.split(/\r?\n/);
    remainder = rows.pop() || '';

    for (const row of rows) {
      if (!row.trim() || row.startsWith('#')) continue;
      lines += 1;
      if (/\brs\d+\b/i.test(row) || /\b[ACGT]{2}\b/i.test(row)) variants += 1;
      collectNcbiMatches(row, matches, lines);
      collectClinvarLociMatches(row, matches, lines);
      collectTraitMatches(row, traitMatches, lines);
      recordGenotype(row, genotypeLookup);
      const sample = row.toUpperCase().match(/[ACGT]/g);
      if (sample) {
        bases += sample.length;
        gc += sample.filter(base => base === 'G' || base === 'C').length;
      }
    }

    offset += CHUNK_SIZE;
    const percent = Math.min(100, Math.round((offset / file.size) * 100));
    progressBar.style.width = `${percent}%`;
    lineCountEl.textContent = lines.toLocaleString();
    variantCountEl.textContent = variants.toLocaleString();
    gcContentEl.textContent = bases ? `${Math.round((gc / bases) * 100)}%` : '0%';
    ncbiMatchCountEl.textContent = matches.size.toLocaleString();
    await new Promise(requestAnimationFrame);
  }

  if (remainder.trim()) {
    lines += 1;
    if (/\brs\d+\b/i.test(remainder) || /\b[ACGT]{2}\b/i.test(remainder)) variants += 1;
    collectNcbiMatches(remainder, matches, lines);
    collectClinvarLociMatches(remainder, matches, lines);
    collectTraitMatches(remainder, traitMatches, lines);
    recordGenotype(remainder, genotypeLookup);
    const sample = remainder.toUpperCase().match(/[ACGT]/g);
    if (sample) {
      bases += sample.length;
      gc += sample.filter(base => base === 'G' || base === 'C').length;
    }
  }
  parserStatus.textContent = `Parsing complete: ${lines.toLocaleString()} rows scanned.`;
  lineCountEl.textContent = lines.toLocaleString();
  variantCountEl.textContent = variants.toLocaleString();
  gcContentEl.textContent = bases ? `${Math.round((gc / bases) * 100)}%` : '0%';
  ncbiMatchCountEl.textContent = matches.size.toLocaleString();
  const results = toResults(matches);
  latestTraitResults = toTraitResults(traitMatches);
  latestExpandedPanels = buildExpandedPanels(genotypeLookup);
  latestVariantVerifications = buildVariantVerifications(genotypeLookup);
  latestRiskCards = buildRiskCards(genotypeLookup);
  latestResearchFindings = buildResearchFindings(results, latestTraitResults);
  latestTrialQueries = buildTrialQueries(results, latestTraitResults);
  updateTrialSearchState();
  renderResults(results, lines, variants);
  if (activeCategory) renderCategoryDetail(activeCategory);
  updateInsights(`${variants.toLocaleString()} variant-like rows detected. ${summarizeMatches(matches)} The selected report would prioritize ${[...selectedCategories].join(', ') || 'all available'} categories.`);
  document.querySelector('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
