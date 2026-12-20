import brazilSvgMap from '@svg-maps/brazil';
import { BeeSpecies } from '../types';

export type UFCode =
  | 'AC' | 'AL' | 'AP' | 'AM' | 'BA' | 'CE' | 'DF' | 'ES' | 'GO'
  | 'MA' | 'MT' | 'MS' | 'MG' | 'PA' | 'PB' | 'PR' | 'PE' | 'PI'
  | 'RJ' | 'RN' | 'RS' | 'RO' | 'RR' | 'SC' | 'SP' | 'SE' | 'TO';

export type MacroRegion = 'Norte' | 'Nordeste' | 'Centro-Oeste' | 'Sudeste' | 'Sul';

export interface BrazilStateInfo {
  uf: UFCode;
  name: string;
  region: MacroRegion;
  /** Authentic IBGE-derived cartographic SVG path (viewBox 0 0 613 639) */
  path: string;
  /** Optical label center inside the state (or leader anchor for compact states) */
  labelX: number;
  labelY: number;
  /** Optional external cartographic leader-line callout position for small coastal/enclave states */
  calloutX?: number;
  calloutY?: number;
}

export const ALL_UF_CODES: UFCode[] = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export const MACRO_REGIONS: MacroRegion[] = [
  'Norte',
  'Nordeste',
  'Centro-Oeste',
  'Sudeste',
  'Sul',
];

interface StateMeta {
  uf: UFCode;
  name: string;
  region: MacroRegion;
  labelX: number;
  labelY: number;
  calloutX?: number;
  calloutY?: number;
}

const STATE_METADATA: StateMeta[] = [
  // NORTE
  { uf: 'RR', name: 'Roraima', region: 'Norte', labelX: 192, labelY: 58 },
  { uf: 'AP', name: 'Amapá', region: 'Norte', labelX: 342, labelY: 64 },
  { uf: 'AM', name: 'Amazonas', region: 'Norte', labelX: 136, labelY: 150 },
  { uf: 'PA', name: 'Pará', region: 'Norte', labelX: 326, labelY: 158 },
  { uf: 'AC', name: 'Acre', region: 'Norte', labelX: 58, labelY: 232 },
  { uf: 'RO', name: 'Rondônia', region: 'Norte', labelX: 172, labelY: 262 },
  { uf: 'TO', name: 'Tocantins', region: 'Norte', labelX: 404, labelY: 240 },

  // NORDESTE
  { uf: 'MA', name: 'Maranhão', region: 'Nordeste', labelX: 448, labelY: 168 },
  { uf: 'PI', name: 'Piauí', region: 'Nordeste', labelX: 488, labelY: 202 },
  { uf: 'CE', name: 'Ceará', region: 'Nordeste', labelX: 544, labelY: 166 },
  { uf: 'RN', name: 'Rio Grande do Norte', region: 'Nordeste', labelX: 588, labelY: 173, calloutX: 636, calloutY: 156 },
  { uf: 'PB', name: 'Paraíba', region: 'Nordeste', labelX: 592, labelY: 194, calloutX: 636, calloutY: 184 },
  { uf: 'PE', name: 'Pernambuco', region: 'Nordeste', labelX: 588, labelY: 213, calloutX: 636, calloutY: 213 },
  { uf: 'AL', name: 'Alagoas', region: 'Nordeste', labelX: 586, labelY: 232, calloutX: 636, calloutY: 240 },
  { uf: 'SE', name: 'Sergipe', region: 'Nordeste', labelX: 574, labelY: 248, calloutX: 636, calloutY: 268 },
  { uf: 'BA', name: 'Bahia', region: 'Nordeste', labelX: 494, labelY: 290 },

  // CENTRO-OESTE
  { uf: 'MT', name: 'Mato Grosso', region: 'Centro-Oeste', labelX: 286, labelY: 294 },
  { uf: 'GO', name: 'Goiás', region: 'Centro-Oeste', labelX: 376, labelY: 348 },
  { uf: 'MS', name: 'Mato Grosso do Sul', region: 'Centro-Oeste', labelX: 304, labelY: 412 },

  // SUDESTE
  { uf: 'MG', name: 'Minas Gerais', region: 'Sudeste', labelX: 452, labelY: 384 },
  { uf: 'ES', name: 'Espírito Santo', region: 'Sudeste', labelX: 522, labelY: 392, calloutX: 580, calloutY: 392 },
  { uf: 'RJ', name: 'Rio de Janeiro', region: 'Sudeste', labelX: 496, labelY: 436, calloutX: 556, calloutY: 446 },
  { uf: 'SP', name: 'São Paulo', region: 'Sudeste', labelX: 392, labelY: 444 },

  // SUL
  { uf: 'PR', name: 'Paraná', region: 'Sul', labelX: 356, labelY: 480 },
  { uf: 'SC', name: 'Santa Catarina', region: 'Sul', labelX: 364, labelY: 528 },
  { uf: 'RS', name: 'Rio Grande do Sul', region: 'Sul', labelX: 322, labelY: 574 },

  // DF rendered last so it sits cleanly on top of GO
  { uf: 'DF', name: 'Distrito Federal', region: 'Centro-Oeste', labelX: 409, labelY: 330 },
];

const svgPathById = new Map<string, string>(
  brazilSvgMap.locations.map((loc) => [loc.id.toUpperCase(), loc.path])
);

export const BRAZIL_STATES: BrazilStateInfo[] = STATE_METADATA.map((meta) => ({
  ...meta,
  path: svgPathById.get(meta.uf) || '',
}));

/**
 * Natural occurrence by Brazilian State (UF) based on Catálogo Moure,
 * Embrapa Meio Ambiente, ICMBio, Guia SEAPI/DDPA RS (2023), and Guia ITV (Costa, 2019).
 */
export const SPECIES_STATE_DISTRIBUTION: Record<string, UFCode[]> = {
  // 24 espécies originais
  jatai: [...ALL_UF_CODES],
  jatai_fiebrigi: ['RS', 'SC', 'PR', 'MS', 'SP'],
  mandacaia_mqq: ['RS', 'SC', 'PR', 'SP'],
  'mandaçaia': ['SP', 'RJ', 'MG', 'ES', 'BA', 'PR', 'MS', 'GO', 'DF'],
  guaraipo: ['RS', 'SC', 'PR', 'SP', 'MG'],
  guarupu: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'BA'],
  manduri: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'BA', 'GO', 'MS'],
  tubuna: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'MS', 'GO', 'MT', 'BA', 'MA', 'PA', 'TO', 'CE', 'PE', 'AC'],
  canudo: ['RS', 'SC', 'PR', 'SP', 'MG', 'MS', 'MT', 'GO', 'DF'],
  irai: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'MS', 'GO', 'DF', 'BA', 'SE', 'AL', 'PE', 'PB', 'CE', 'MT'],
  bora: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'MS', 'MT', 'GO', 'DF', 'BA', 'TO', 'MA', 'PA', 'AM', 'RO', 'AC', 'PI', 'CE'],
  mirim_droriana: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'BA', 'MS', 'GO', 'DF', 'CE', 'PE', 'PB'],
  mirim_emerina: ['RS', 'SC', 'PR', 'SP'],
  'mirim_guaçu': ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES'],
  iratim: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'MS', 'MT', 'GO', 'DF', 'BA', 'TO', 'PA', 'AM', 'RO', 'AC', 'MA', 'CE', 'PE'],
  irapua: [...ALL_UF_CODES],
  bieira: ['RS', 'SC', 'PR'],
  'uruçu_nordestina': ['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE'],
  jandaira: ['RN', 'PB', 'PE', 'CE', 'PI', 'MA', 'BA', 'AL', 'SE'],
  tiuba: ['MA', 'PI', 'PA', 'TO', 'MT', 'GO'],
  bugia: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'BA'],
  marmelada: ['SP', 'MG', 'RJ', 'ES', 'GO', 'DF', 'MT', 'MS', 'BA', 'TO', 'PR', 'MA', 'PI', 'CE', 'PE'],
  lambe_olhos: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'MS', 'MT', 'GO', 'DF', 'BA', 'TO', 'MA', 'PI', 'CE', 'PE', 'PA', 'RO'],
  mombuca: ['RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'MS', 'MT', 'GO', 'DF', 'BA', 'TO', 'PA', 'AM', 'RO', 'AC', 'AP', 'MA', 'CE'],

  // 35 espécies adicionadas do Guia ITV (Luciano Costa, 2019 — Carajás / Amazônia Oriental & Catálogo Moure)
  urucu_boca_de_renda: ['PA', 'AM', 'AP', 'MT', 'TO', 'MA'],
  urucu_amarela_amazonica: ['PA', 'MA', 'TO', 'AP', 'MT', 'CE'],
  urucu_timida: ['PA', 'AM', 'AP', 'MA', 'TO', 'MT'],
  urucu_barriga_preta: ['PA', 'MA', 'TO', 'AM', 'MT'],
  urucu_olho_verde: ['PA', 'AM', 'AC', 'RO', 'AP', 'MT'],
  urucu_boca_de_ralo: ['PA', 'AM', 'AP', 'RR', 'RO'],
  urucu_boi: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'TO', 'MA', 'BA', 'ES'],
  manduri_amazonia: ['PA', 'AM', 'AC', 'RO', 'MT', 'TO', 'MA'],
  bora_mansa: ['PA', 'AM', 'AC', 'RO', 'MT', 'MA'],
  bico_de_vidro: ['PA', 'AM', 'AP', 'RR', 'RO', 'AC', 'MA', 'TO', 'MT', 'CE'],
  abelha_de_fogo_preta: ['PA', 'AM', 'AP', 'RR', 'RO', 'AC', 'MT'],
  tataira_vermelha: ['PA', 'AM', 'AC', 'RO', 'MT', 'TO', 'MA'],
  abelha_necrofaga: ['PA', 'AM', 'RO', 'AC', 'AP', 'MT', 'GO', 'TO', 'MA', 'BA', 'MG', 'SP', 'MS'],
  bora_mansa_laranja: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'MA'],
  olho_de_vidro: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'MA', 'TO', 'CE'],
  mumbuca_femorata: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'MA'],
  canudo_amarela: ['PA', 'BA', 'ES', 'RJ', 'MG', 'SP', 'PR', 'SC', 'MT', 'GO'],
  canudo_preta: ['PA', 'MA', 'TO', 'PI', 'CE', 'BA', 'MT', 'GO', 'MS', 'MG', 'SP', 'RJ', 'DF'],
  abelha_piranha: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'MA'],
  cupira_gregaria: ['PA', 'AM', 'MA', 'TO', 'MT'],
  jatai_negra: ['PA', 'AM', 'AC', 'RO', 'MT', 'GO', 'TO', 'MA', 'BA', 'MG', 'SP', 'ES', 'RJ'],
  irai_punctata: ['PA', 'AM', 'AP', 'MA', 'TO', 'MT'],
  marmelada_longipes: ['PA', 'MA', 'TO', 'AP', 'MT', 'PI'],
  moca_branca: ['PA', 'AM', 'AP', 'RR', 'RO', 'MT', 'MA'],
  abelha_mosquito_alvarengai: ['PA', 'AM', 'RO', 'MT', 'TO'],
  abelha_mosquito_minima: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'MA'],
  abelha_mosquito_nataliae: ['PA', 'AM', 'RO', 'MT', 'TO', 'MA'],
  abelha_formiga: ['PA', 'AM', 'AC', 'RO', 'MT', 'GO', 'TO', 'MA'],
  irapua_vermelha: ['PA', 'AM', 'AC', 'RO', 'AP', 'MT', 'MA'],
  irapua_amazonensis: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'TO', 'MA'],
  mosquito_cupira: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'MA'],
  cupira_ailyae: ['PA', 'AM', 'RO', 'AC', 'MT', 'GO', 'TO', 'MA', 'BA'],
  cupira_amarela_vicina: ['PA', 'AM', 'AC', 'RO', 'AP', 'RR', 'MT', 'TO', 'MA'],
  jatai_negra_cupira: ['PA', 'AM', 'AC', 'RO', 'AP', 'MT', 'GO', 'TO', 'MA', 'BA', 'MG', 'SP', 'ES', 'RJ'],
  cupira_amarela_chanchamayoensis: ['PA', 'AM', 'AC', 'RO', 'MT', 'GO', 'TO', 'MA'],
};

const REGION_TO_UFS: Record<MacroRegion, UFCode[]> = {
  Sul: ['RS', 'SC', 'PR'],
  Sudeste: ['SP', 'RJ', 'MG', 'ES'],
  'Centro-Oeste': ['MS', 'MT', 'GO', 'DF'],
  Nordeste: ['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA'],
  Norte: ['AM', 'PA', 'TO', 'RO', 'AC', 'RR', 'AP'],
};

export function getStateByCode(uf: string): BrazilStateInfo | undefined {
  return BRAZIL_STATES.find((s) => s.uf === uf);
}

export function getStatesByMacroRegion(region: MacroRegion): UFCode[] {
  return REGION_TO_UFS[region] || [];
}

/**
 * Returns the list of Brazilian states (UFs) where the species naturally occurs.
 * Uses curated scientific mapping first, with a region-text fallback for any custom species.
 */
export function getSpeciesStates(species: BeeSpecies): UFCode[] {
  const mapped = SPECIES_STATE_DISTRIBUTION[species.id];
  if (mapped) return mapped;

  const regionText = (species.region || '').toLowerCase();
  if (regionText.includes('todo o brasil')) return [...ALL_UF_CODES];

  const found = new Set<UFCode>();
  ALL_UF_CODES.forEach((uf) => {
    const regex = new RegExp(`\\b${uf}\\b`, 'i');
    if (regex.test(species.region || '')) {
      found.add(uf);
    }
  });

  if (regionText.includes('sul')) REGION_TO_UFS.Sul.forEach((u) => found.add(u));
  if (regionText.includes('sudeste')) REGION_TO_UFS.Sudeste.forEach((u) => found.add(u));
  if (regionText.includes('centro-oeste')) REGION_TO_UFS['Centro-Oeste'].forEach((u) => found.add(u));
  if (regionText.includes('nordeste')) REGION_TO_UFS.Nordeste.forEach((u) => found.add(u));
  if (regionText.includes('norte') && !regionText.includes('nordeste')) REGION_TO_UFS.Norte.forEach((u) => found.add(u));

  return Array.from(found);
}

export function speciesOccursInState(species: BeeSpecies, uf: UFCode | 'todos'): boolean {
  if (uf === 'todos') return true;
  return getSpeciesStates(species).includes(uf);
}

export function getSpeciesCountByState(speciesList: BeeSpecies[]): Record<UFCode, number> {
  const counts = {} as Record<UFCode, number>;
  ALL_UF_CODES.forEach((uf) => {
    counts[uf] = 0;
  });
  speciesList.forEach((sp) => {
    const states = getSpeciesStates(sp);
    states.forEach((uf) => {
      counts[uf] = (counts[uf] || 0) + 1;
    });
  });
  return counts;
}
