import { BeeSpecies, BiologicalReviewStatus, ManagementSafetyClass } from '../types';
import {
  MACRO_REGIONS,
  MacroRegion,
  UFCode,
  getSpeciesStates,
  getStateByCode,
} from '../data/brazilDistributionData';

export const SPECIES_BIO_OVERRIDES_KEY = 'meliapp_species_bio_overrides_v1';

export interface SpeciesBiologicalOverride {
  reviewStatus?: BiologicalReviewStatus;
  taxonomyStatus?: BiologicalReviewStatus;
  taxonomySource?: string;
  taxonomyNotes?: string;
  quantitativeSource?: string;
  boxModelSource?: string;
  distributionSource?: string;
  managementSafety?: ManagementSafetyClass;
  managementSafetyReason?: string;
}

export interface EvaluatedBeeSpecies extends BeeSpecies {
  genus: string;
  didacticGroupLabel: string;
  managementSafety: ManagementSafetyClass;
  managementSafetyLabel: string;
  managementSafetyReason: string;
  blockDirectHiveRegistration: boolean;
  requiresSafetyConfirmation: boolean;
  taxonomyStatus: BiologicalReviewStatus;
  taxonomySource: string;
  quantitativeVerified: boolean;
  boxModelSource?: string;
  distributionVerified: boolean;
  reviewStatus: BiologicalReviewStatus;
  riskPriority: number; // 1 = Segurança/manejo crítico, 2 = Taxonomia, 3 = Distribuição/quantitativos sem fonte, 4 = Verificado
  auditIssues: string[];
}

export const MANAGEMENT_SAFETY_META: Record<
  ManagementSafetyClass,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    bannerClass: string;
    allowDirectAdd: boolean;
    requiresConfirmation: boolean;
  }
> = {
  comum_docil: {
    label: 'Comum / dócil (manejo indicado)',
    shortLabel: 'Comum / Dócil',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700',
    bannerClass: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100',
    allowDirectAdd: true,
    requiresConfirmation: false,
  },
  defensiva_experiente: {
    label: 'Defensiva — manejo experiente',
    shortLabel: 'Defensiva (Experiente)',
    badgeClass: 'bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-700',
    bannerClass: 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-100',
    allowDirectAdd: false,
    requiresConfirmation: true,
  },
  nao_recomendada: {
    label: 'Não recomendada para criação comum',
    shortLabel: 'Não Recomendada',
    badgeClass: 'bg-rose-100 dark:bg-rose-950/80 text-rose-950 dark:text-rose-200 border-rose-400 dark:border-rose-700',
    bannerClass: 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 dark:border-rose-700 text-rose-950 dark:text-rose-100',
    allowDirectAdd: false,
    requiresConfirmation: false,
  },
  cleptoparasita: {
    label: 'Cleptoparasita — não produz mel como as demais',
    shortLabel: 'Cleptoparasita',
    badgeClass: 'bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 border-purple-400 dark:border-purple-700',
    bannerClass: 'bg-purple-50 dark:bg-purple-950/40 border-purple-400 dark:border-purple-700 text-purple-950 dark:text-purple-100',
    allowDirectAdd: false,
    requiresConfirmation: false,
  },
};

/**
 * Classificação de segurança e manejo por espécie baseada em biologia documentada
 * (Guia ITV Costa 2019, Guia SEAPI/DDPA RS 2023, Catálogo Moure).
 */
const SPECIES_SAFETY_RULES: Record<
  string,
  { safety: ManagementSafetyClass; reason: string }
> = {
  // Cleptoparasita obrigatória — botão Cadastrar Colmeia REMOVIDO
  iratim: {
    safety: 'cleptoparasita',
    reason:
      'Espécie cleptoparasita obrigatória (não possui corbícula): não coleta pólen nem néctar em flores como as demais ASF, saqueando colônias vizinhas de outras abelhas sem ferrão. Não deve ser manejada para produção de mel nem mantida próxima a meliponários.',
  },
  // Não recomendadas para criação comum — botão Cadastrar Colmeia REMOVIDO
  abelha_de_fogo_preta: {
    safety: 'nao_recomendada',
    reason:
      'Produz secreção mandibular cáustica (substâncias vesicantes) capaz de causar queimaduras químicas dolorosas na pele humana (Guia ITV, Costa 2019). Uso exclusivo de identificação e resgate técnico especializado.',
  },
  tataira_vermelha: {
    safety: 'nao_recomendada',
    reason:
      'Produz secreção mandibular cáustica com alto risco de queimaduras químicas na pele (Guia ITV, Costa 2019). Não recomendada para criação comum.',
  },
  abelha_necrofaga: {
    safety: 'nao_recomendada',
    reason:
      'Espécie necrófaga obrigatória: coleta tecido animal em decomposição em vez de pólen floral (Guia ITV, Costa 2019). Imprópria para produção de mel e não recomendada para criação comum.',
  },
  irapua: {
    safety: 'nao_recomendada',
    reason:
      'Altamente defensiva (mordeduras, enrosca em cabelos, deposita resina), constrói ninhos aéreos externos de grande porte e pode coletar substâncias impróprias para consumo humano. Não recomendada para criação racional.',
  },
  irapua_vermelha: {
    safety: 'nao_recomendada',
    reason:
      'Comportamento defensivo intenso e nidificação em ninho aéreo externo (Guia ITV, Costa 2019). Não recomendada para criação racional comum.',
  },
  irapua_amazonensis: {
    safety: 'nao_recomendada',
    reason:
      'Espécie defensiva de ninho externo de grande porte em árvores amazônicas (Guia ITV, Costa 2019). Não indicada para criação racional nem para produção de mel.',
  },
  abelha_piranha: {
    safety: 'nao_recomendada',
    reason:
      'Altamente defensiva (ataque em grupo com mordeduras fortes) e armazena pólen fermentado com leveduras sem foco produtivo comum de mel (Guia ITV, Costa 2019). Não recomendada para criação comum.',
  },
  cupira_gregaria: {
    safety: 'nao_recomendada',
    reason:
      'Comportamento defensivo e nidificação em cupinzeiros/ocos silvestres com baixa adaptação a caixas racionais (Guia ITV, Costa 2019).',
  },
  cupira_ailyae: {
    safety: 'nao_recomendada',
    reason:
      'Espécie defensiva associada a cupinzeiros arbóreos (Guia ITV, Costa 2019). Não recomendada para criação comum.',
  },
  cupira_amarela_vicina: {
    safety: 'nao_recomendada',
    reason:
      'Espécie defensiva associada a cupinzeiros arbóreos (Guia ITV, Costa 2019). Não recomendada para criação comum.',
  },
  cupira_amarela_chanchamayoensis: {
    safety: 'nao_recomendada',
    reason:
      'Nidificação silvestre associada a cupinzeiros na Amazônia (Guia ITV, Costa 2019). Não recomendada para criação racional comum.',
  },
  // Defensivas — exigem confirmação explícita de segurança e legalidade antes do cadastro
  tubuna: {
    safety: 'defensiva_experiente',
    reason:
      'Defensiva em revisões (enrosca nos cabelos e mordisca); exige manejo experiente, EPI básico (véu/chapéu) e instalação afastada de circulação de pessoas e animais.',
  },
  canudo: {
    safety: 'defensiva_experiente',
    reason:
      'Defensiva ao manejo (enrosca nos cabelos e deposita resina); indicada apenas para meliponicultores experientes com uso de véu.',
  },
  canudo_amarela: {
    safety: 'defensiva_experiente',
    reason:
      'Espécie defensiva do gênero Scaptotrigona; exige manejo experiente, EPI básico e verificação prévia de ocorrência natural na região.',
  },
  canudo_preta: {
    safety: 'defensiva_experiente',
    reason:
      'Espécie defensiva do gênero Scaptotrigona; exige manejo experiente, EPI básico e verificação prévia de ocorrência natural na região.',
  },
  manduri: {
    safety: 'defensiva_experiente',
    reason:
      'Espécie territorial e defensiva durante aberturas de caixa; recomenda-se experiência prévia em manejo de Melipona e uso de proteção facial em revisões.',
  },
  bora: {
    safety: 'defensiva_experiente',
    reason:
      'Colônias muito populosas, ativas/defensivas em manejo e com intensa deposição de resina pegajosa; exige manejo experiente.',
  },
  urucu_boi: {
    safety: 'defensiva_experiente',
    reason:
      'Abelha de grande porte, comportamento ativo/defensivo em revisões e ocorrência natural amazônica; exige manejo experiente e proibida introdução fora da área natural.',
  },
};

/**
 * Notas taxonômicas auditadas (Catálogo Moure / Camargo & Pedro 2013 / Marchi & Melo 2006 / Melo 2013).
 */
const TAXONOMY_AUDIT_NOTES: Record<
  string,
  { status: BiologicalReviewStatus; source: string; notes?: string }
> = {
  tataira_vermelha: {
    status: 'verificado',
    source: 'Catálogo Moure (Camargo & Pedro, 2013); Guia ITV (Costa, 2019)',
    notes: 'Grafia corrigida de "Oxytrigona flavelola" para o nome válido Oxytrigona flaveola (Friese, 1900).',
  },
  bora_mansa: {
    status: 'verificado',
    source: 'Catálogo Moure (Camargo & Pedro, 2013); Guia ITV (Costa, 2019)',
    notes: 'Nome científico válido confirmado: Tetragona goettei (Friese, 1900), originalmente Trigona goettei.',
  },
  manduri: {
    status: 'verificado',
    source: 'Catálogo Moure (Camargo & Pedro, 2013); Melo (2013)',
    notes: 'Melipona torrida Friese, 1916 é o nome válido (sinônimo sênior de Melipona obscurior Moure, 1971).',
  },
  tiuba: {
    status: 'verificado',
    source: 'Catálogo Moure (Camargo & Pedro, 2013)',
    notes: 'Combinação válida atual: Melipona fasciculata Smith, 1854 (literatura antiga usava M. compressipes fasciculata).',
  },
  abelha_mosquito_alvarengai: {
    status: 'verificado',
    source: 'Catálogo Moure (Camargo & Pedro, 2013); Guia ITV (Costa, 2019)',
    notes: 'Ano/autoria ajustados para Plebeia alvarengai Moure, 1994 (sem parênteses, descrita originalmente em Plebeia).',
  },
  iratim: {
    status: 'a_verificar',
    source: 'Marchi & Melo (2006); Catálogo Moure',
    notes:
      'Registro histórico agrupava Lestrimelitta sulina (Sul/Paraguai) e L. limao (complexo amplo). Separar ficha e distribuição por espécie em revisão futura.',
  },
};

export function extractSpeciesGenus(species: BeeSpecies): string {
  if (species.genus && species.genus.trim()) return species.genus.trim();
  const clean = (species.scientificName || '').trim();
  const match = clean.match(/^([A-Z][a-z]+)/);
  return match ? match[1] : 'A verificar';
}

export function getDidacticGroupLabel(group: BeeSpecies['group']): string {
  switch (group) {
    case 'melipona':
      return 'Gênero Melipona (taxonômico)';
    case 'trigona':
      return 'Agrupamento didático: Médio/grande porte e demais Trigonini';
    case 'plebeia':
      return 'Agrupamento didático: Pequeno porte / Mirins';
    default:
      return 'Agrupamento didático: Outros gêneros';
  }
}

export function loadSpeciesBiologicalOverrides(): Record<string, SpeciesBiologicalOverride> {
  try {
    const raw = localStorage.getItem(SPECIES_BIO_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSpeciesBiologicalOverrides(
  overrides: Record<string, SpeciesBiologicalOverride>
): void {
  try {
    localStorage.setItem(SPECIES_BIO_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch (err) {
    console.warn('[BiologicalAudit] Não foi possível salvar overrides locais de espécies:', err);
  }
}

export function evaluateBeeSpecies(
  species: BeeSpecies,
  override?: SpeciesBiologicalOverride
): EvaluatedBeeSpecies {
  const genus = extractSpeciesGenus(species);
  const states = getSpeciesStates(species);

  // 1. Classificação de segurança e manejo
  const defaultSafetyRule = SPECIES_SAFETY_RULES[species.id];
  const managementSafety: ManagementSafetyClass =
    override?.managementSafety ||
    species.managementSafety ||
    defaultSafetyRule?.safety ||
    (species.fieldAlert?.type === 'caustic' || species.fieldAlert?.type === 'necrophagous'
      ? 'nao_recomendada'
      : species.aggressiveness === 'Defensiva'
      ? 'defensiva_experiente'
      : 'comum_docil');

  const managementSafetyReason =
    override?.managementSafetyReason ||
    species.managementSafetyReason ||
    defaultSafetyRule?.reason ||
    'Espécie de manejo comum/dócil dentro da sua área de ocorrência natural (observar legislação ambiental vigente).';

  const safetyMeta = MANAGEMENT_SAFETY_META[managementSafety];

  // 2. Taxonomia
  const taxAudit = TAXONOMY_AUDIT_NOTES[species.id];
  const taxonomyStatus: BiologicalReviewStatus =
    override?.taxonomyStatus ||
    species.taxonomyStatus ||
    taxAudit?.status ||
    (species.literatureReference ? 'verificado' : 'a_verificar');

  const taxonomySource =
    override?.taxonomySource ||
    species.taxonomySource ||
    taxAudit?.source ||
    species.sourceCredit ||
    'Sem fonte taxonômica registrada';

  const taxonomyNotes = override?.taxonomyNotes || species.taxonomyNotes || taxAudit?.notes;

  // 3. Dados quantitativos (produção de mel, raio de voo, umidade) — só verificados se houver fonte primária explícita
  const quantitativeSource = (override?.quantitativeSource ?? species.quantitativeSource ?? '').trim();
  const quantitativeVerified = Boolean(quantitativeSource);

  // 4. Distribuição nacional — marca genéricos ("Todo o Brasil") ou mistura taxonômica (iratim) como a verificar
  const rawRegion = (species.region || '').trim();
  const hasGenericRegion = /todo o brasil|várias regiões|nacional/i.test(rawRegion) || rawRegion.length === 0;
  const hasExplicitDistributionOverride = Boolean((override?.distributionSource ?? '').trim());
  const registeredDistributionSource = (
    override?.distributionSource ??
    species.distributionSource ??
    species.sourceCredit ??
    ''
  ).trim();
  const distributionVerified =
    states.length > 0 &&
    Boolean(registeredDistributionSource) &&
    (hasExplicitDistributionOverride || (!hasGenericRegion && species.id !== 'iratim'));
  const distributionSource = distributionVerified ? registeredDistributionSource : '';

  // 5. Lista de pendências de auditoria
  const auditIssues: string[] = [];
  if (managementSafety === 'cleptoparasita') {
    auditIssues.push('Cleptoparasita: botão de cadastro de colmeia removido e aviso forte obrigatório');
  } else if (managementSafety === 'nao_recomendada') {
    auditIssues.push('Espécie não recomendada para criação comum: botão direto de cadastro removido');
  } else if (managementSafety === 'defensiva_experiente') {
    auditIssues.push('Espécie defensiva: exige confirmação de segurança e experiência antes do cadastro');
  }

  if (taxonomyStatus !== 'verificado') {
    auditIssues.push('Taxonomia / delimitação de espécie a verificar');
  }

  if (!quantitativeVerified) {
    auditIssues.push('Produção de mel, raio de voo e umidade sem fonte primária + contexto (região/caixa/manejo)');
  }

  if (!distributionVerified) {
    auditIssues.push(
      hasGenericRegion
        ? 'Distribuição genérica ou ausente — especificar estados/regiões com fonte registrada'
        : 'Distribuição geográfica a conferir após separação taxonômica'
    );
  }

  // 6. Status geral e prioridade de risco na fila do admin
  const computedStatus: BiologicalReviewStatus =
    taxonomyStatus === 'verificado' && quantitativeVerified && distributionVerified
      ? 'verificado'
      : 'a_verificar';

  const reviewStatus: BiologicalReviewStatus = override?.reviewStatus || species.reviewStatus || computedStatus;

  let riskPriority = 4;
  if (managementSafety === 'cleptoparasita' || managementSafety === 'nao_recomendada') {
    riskPriority = 1;
  } else if (managementSafety === 'defensiva_experiente') {
    riskPriority = 2;
  } else if (taxonomyStatus !== 'verificado') {
    riskPriority = 3;
  } else if (!distributionVerified || !quantitativeVerified) {
    riskPriority = 4;
  } else {
    riskPriority = 5;
  }

  return {
    ...species,
    genus,
    didacticGroupLabel: getDidacticGroupLabel(species.group),
    managementSafety,
    managementSafetyLabel: safetyMeta.label,
    managementSafetyReason,
    blockDirectHiveRegistration: !safetyMeta.allowDirectAdd,
    requiresSafetyConfirmation: safetyMeta.requiresConfirmation,
    taxonomyStatus,
    taxonomySource,
    taxonomyNotes,
    quantitativeSource: quantitativeSource || undefined,
    quantitativeVerified,
    boxModelSource: (override?.boxModelSource ?? '').trim() || undefined,
    distributionSource: distributionSource || undefined,
    distributionVerified,
    reviewStatus,
    riskPriority,
    auditIssues,
  };
}

/**
 * Texto factual para exibição pública de produção de mel sem inventar precisão solta.
 */
export function getPublicHoneyYieldDisplay(sp: EvaluatedBeeSpecies): {
  text: string;
  isSourced: boolean;
  isNonProducer: boolean;
} {
  if (sp.managementSafety === 'cleptoparasita') {
    return {
      text: 'Cleptoparasita — não produz mel como as demais',
      isSourced: true,
      isNonProducer: true,
    };
  }
  if (sp.id === 'abelha_necrofaga') {
    return {
      text: 'Necrófaga — imprópria para produção de mel',
      isSourced: true,
      isNonProducer: true,
    };
  }
  if (sp.managementSafety === 'nao_recomendada') {
    return {
      text: 'Não indicada para produção de mel',
      isSourced: true,
      isNonProducer: true,
    };
  }
  if (sp.quantitativeVerified && sp.quantitativeSource) {
    return {
      text: sp.honeyYieldPerYear,
      isSourced: true,
      isNonProducer: false,
    };
  }
  return {
    text: 'Estimativa sem fonte primária (a verificar)',
    isSourced: false,
    isNonProducer: false,
  };
}

export function getPublicFlightRangeDisplay(sp: EvaluatedBeeSpecies): {
  text: string;
  isSourced: boolean;
} {
  if (sp.quantitativeVerified && sp.quantitativeSource && sp.flightRange) {
    return {
      text: sp.flightRange,
      isSourced: true,
    };
  }
  return {
    text: 'Sem fonte primária (a verificar)',
    isSourced: false,
  };
}

/**
 * Avaliação factual de medidas de caixa racional (dimensões em cm sem fonte primária específica
 * são sinalizadas como referência prática / estimativa a verificar).
 */
export function getPublicBoxModelDisplay(sp: EvaluatedBeeSpecies): {
  text: string;
  note: string;
  shortNote: string;
  isSourced: boolean;
  isNonCultivated: boolean;
} {
  if (sp.managementSafety === 'cleptoparasita' || sp.managementSafety === 'nao_recomendada') {
    return {
      text: sp.recommendedBoxModel,
      note: 'Espécie não recomendada para criação em caixa racional comum.',
      shortNote: 'Não indicada para caixa comum',
      isSourced: true,
      isNonCultivated: true,
    };
  }
  if (sp.boxModelSource) {
    return {
      text: sp.recommendedBoxModel,
      note: `Fonte registrada: ${sp.boxModelSource}`,
      shortNote: `Fonte: ${sp.boxModelSource}`,
      isSourced: true,
      isNonCultivated: false,
    };
  }
  return {
    text: sp.recommendedBoxModel,
    note: 'Referência prática / estimativa sem fonte primária específica (medidas variam conforme manejo e região — a verificar).',
    shortNote: 'Ref. prática (a verificar)',
    isSourced: false,
    isNonCultivated: false,
  };
}

/**
 * Avaliação factual de tamanho corporal da operária (mm) com citação da fonte registrada.
 */
export function getPublicBodySizeDisplay(sp: EvaluatedBeeSpecies): {
  text: string;
  source: string;
  isSourced: boolean;
} | null {
  if (!sp.bodySizeMm || !sp.bodySizeMm.trim()) return null;
  if (sp.sourceCredit && sp.sourceCredit.includes('ITV')) {
    return {
      text: sp.bodySizeMm,
      source: 'Guia ITV (Costa, 2019)',
      isSourced: true,
    };
  }
  if (sp.literatureReference && sp.literatureReference.trim()) {
    return {
      text: sp.bodySizeMm,
      source: sp.literatureReference,
      isSourced: true,
    };
  }
  return {
    text: sp.bodySizeMm,
    source: 'Estimativa sem fonte primária (a verificar)',
    isSourced: false,
  };
}

export interface PublicDistributionDisplay {
  isVerified: boolean;
  compactLabel: string;
  fullText: string;
  states: UFCode[];
  macroRegions: MacroRegion[];
  source?: string;
}

/**
 * Exibição nacional e factual da distribuição por estados e regiões do Brasil.
 * Só exibe estados/regiões quando há fonte registrada no app; caso contrário retorna "Distribuição: a verificar".
 */
export function getPublicDistributionDisplay(sp: EvaluatedBeeSpecies): PublicDistributionDisplay {
  const rawStates = getSpeciesStates(sp);
  if (!sp.distributionVerified || rawStates.length === 0 || !sp.distributionSource) {
    return {
      isVerified: false,
      compactLabel: 'Distribuição: a verificar',
      fullText: 'Distribuição: a verificar',
      states: [],
      macroRegions: [],
      source: undefined,
    };
  }

  const states = [...rawStates].sort((a, b) => a.localeCompare(b));
  const macroRegions = MACRO_REGIONS.filter((region) =>
    states.some((uf) => getStateByCode(uf)?.region === region)
  );
  const regionsLabel = macroRegions.join(', ');
  const compactLabel =
    states.length <= 4
      ? `${regionsLabel} (${states.join(', ')})`
      : `${regionsLabel} (${states.length} UFs)`;
  const fullText = `${regionsLabel} — ${states.join(', ')}`;

  return {
    isVerified: true,
    compactLabel,
    fullText,
    states,
    macroRegions,
    source: sp.distributionSource,
  };
}

export function isSpeciesBlockedForCommonHive(sp: EvaluatedBeeSpecies): boolean {
  return sp.managementSafety === 'cleptoparasita' || sp.managementSafety === 'nao_recomendada';
}

export function requiresHiveSafetyConfirmation(sp: EvaluatedBeeSpecies): boolean {
  return sp.managementSafety === 'defensiva_experiente';
}

export interface HiveSpeciesValidationResult {
  allowed: boolean;
  requiresConfirmation: boolean;
  preserveLegacyBlocked?: boolean;
  evaluated?: EvaluatedBeeSpecies;
  reason?: string;
}

/**
 * Validação única de segurança biológica para TODOS os caminhos de cadastro/edição de colmeia
 * (Guia de Espécies, ficha, comparador, formulário de Colmeias/Caixas e camada de salvamento).
 * - Nunca permite criar nova colmeia de espécie cleptoparasita, necrófaga, cáustica ou não recomendada.
 * - Preserva colmeias pré-existentes caso o usuário edite outros campos sem trocar para espécie bloqueada.
 */
export function validateHiveSpeciesRegistration(
  speciesId: string,
  speciesList: BeeSpecies[],
  options?: { existingSpeciesId?: string }
): HiveSpeciesValidationResult {
  const found = speciesList.find((s) => s.id === speciesId);
  if (!found) {
    return {
      allowed: false,
      requiresConfirmation: false,
      reason: 'Espécie selecionada não foi encontrada no catálogo oficial do aplicativo.',
    };
  }

  const overrides = loadSpeciesBiologicalOverrides();
  const evaluated = evaluateBeeSpecies(found, overrides[found.id]);

  if (isSpeciesBlockedForCommonHive(evaluated)) {
    if (options?.existingSpeciesId && options.existingSpeciesId === speciesId) {
      return {
        allowed: true,
        requiresConfirmation: false,
        preserveLegacyBlocked: true,
        evaluated,
      };
    }

    const safetyMeta = MANAGEMENT_SAFETY_META[evaluated.managementSafety];
    return {
      allowed: false,
      requiresConfirmation: false,
      evaluated,
      reason: `Cadastro bloqueado para ${evaluated.popularName} (${evaluated.scientificName}): ${safetyMeta.label}. ${evaluated.managementSafetyReason}`,
    };
  }

  return {
    allowed: true,
    requiresConfirmation: requiresHiveSafetyConfirmation(evaluated),
    evaluated,
  };
}

export interface TaxonomicConsistencyAudit {
  duplicateIds: string[];
  duplicateBinomials: {
    binomial: string;
    species: { id: string; popularName: string; scientificName: string }[];
  }[];
  sharedPopularNames: {
    popularNameBase: string;
    species: { id: string; popularName: string; scientificName: string }[];
  }[];
  pendingTaxonomy: EvaluatedBeeSpecies[];
}

/**
 * Audita consistência taxonômica em todo o catálogo para a fila do administrador:
 * detecta IDs duplicados, mesmo nome popular com nomes científicos divergentes,
 * subespécies com mesmo binômio e fichas com taxonomia pendente.
 */
export function auditSpeciesCatalogConsistency(
  evaluatedList: EvaluatedBeeSpecies[]
): TaxonomicConsistencyAudit {
  const idCounts = new Map<string, number>();
  const binomialMap = new Map<string, { id: string; popularName: string; scientificName: string }[]>();
  const popularMap = new Map<string, { id: string; popularName: string; scientificName: string }[]>();

  for (const sp of evaluatedList) {
    idCounts.set(sp.id, (idCounts.get(sp.id) || 0) + 1);

    const binomial = (sp.scientificName || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join(' ')
      .toLowerCase();
    if (binomial) {
      const list = binomialMap.get(binomial) || [];
      list.push({ id: sp.id, popularName: sp.popularName, scientificName: sp.scientificName });
      binomialMap.set(binomial, list);
    }

    const tokens = (sp.popularName || '')
      .split('/')
      .map((part) => part.replace(/\(.*?\)/g, '').trim())
      .filter(Boolean);

    const seenForSpecies = new Set<string>();
    for (const rawToken of tokens) {
      const key = rawToken.toLowerCase();
      if (seenForSpecies.has(key)) continue;
      seenForSpecies.add(key);
      const list = popularMap.get(key) || [];
      list.push({ id: sp.id, popularName: sp.popularName, scientificName: sp.scientificName });
      popularMap.set(key, list);
    }
  }

  const duplicateIds = Array.from(idCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([id]) => id);

  const duplicateBinomials = Array.from(binomialMap.entries())
    .filter(([, list]) => list.length > 1)
    .map(([binomial, species]) => ({ binomial, species }));

  const sharedPopularNames = Array.from(popularMap.entries())
    .filter(([, list]) => {
      if (list.length <= 1) return false;
      const distinctScientific = new Set(list.map((s) => s.scientificName.toLowerCase()));
      return distinctScientific.size > 1;
    })
    .map(([popularNameBase, species]) => ({ popularNameBase, species }));

  const pendingTaxonomy = evaluatedList.filter((sp) => sp.taxonomyStatus !== 'verificado');

  return {
    duplicateIds,
    duplicateBinomials,
    sharedPopularNames,
    pendingTaxonomy,
  };
}

