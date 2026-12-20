import { BiologicalReviewStatus, FloraItem } from '../types';
import {
  RAIZER_CATALOG_CONSULTED_AT,
  RAIZER_CATALOG_CONSULTED_AT_BR,
  RAIZER_CATALOG_SOURCE_NAME,
  RAIZER_FLORA_CATALOG_SOURCES,
  RaizerCatalogSourceEntry,
} from '../data/raizerFloraCatalogSources';

export interface FloraDuplicateMergeRecord {
  canonicalId: string;
  canonicalScientificName: string;
  canonicalPlantName: string;
  mergedIds: string[];
  mergedTitles: string[];
  note?: string;
}

export interface EvaluatedFloraItem extends FloraItem {
  cleanPlantName: string;
  cleanScientificName: string;
  cleanDescription: string;
  phenologyStatus: BiologicalReviewStatus;
  verifiedBloomingMonths: number[];
  distributionStatus: BiologicalReviewStatus;
  distributionLabelType: 'ocorrencia_catalogo' | 'indicacao_cultivo' | 'a_verificar';
  displayRegion: string;
  suitableForRS: 'sim' | 'a_verificar' | 'nao';
  taxonomyStatus: BiologicalReviewStatus;
  originStatus: 'nativa' | 'exotica' | 'a_verificar';
  ecologicalRiskFlag: 'exotica_invasora' | 'toxica_verificar' | 'exotica_nao_invasora' | null;
  ecologicalRiskNote?: string;
  reviewStatus: BiologicalReviewStatus;
  removedClaims: string[];
  auditIssues: string[];
  riskPriority: number; // 1 = Risco ecológico/alegação medicinal/CBD, 2 = Taxonomia, 3 = Fenologia/distribuição pendente, 4 = Verificado
}

export interface FloraAuditResult {
  rawCount: number;
  deduplicatedItems: EvaluatedFloraItem[];
  duplicateMerges: FloraDuplicateMergeRecord[];
  stats: {
    totalUnique: number;
    duplicatesMergedCount: number;
    phenologyVerifiedCount: number;
    phenologyPendingCount: number;
    distributionVerifiedCount: number;
    distributionCatalogIndicationCount: number;
    distributionPendingCount: number;
    taxonomyPendingCount: number;
    ecologicalAlertCount: number;
    removedClaimsCount: number;
  };
}

/**
 * Fallback de recuperação de nomes científicos para registros legados sem correspondência direta no mapa Raízer,
 * mais notas taxonômicas específicas que exigem revisão externa (sem inventar epítetos).
 */
const TAXONOMY_REVIEW_NOTES_BY_ID: Record<string, { sci?: string; note: string; keepPending?: boolean }> = {
  'raizer-49': {
    note: 'Catálogo Raízer lista Capsicodendron dinisii — verificar sinonímia aceita (Cinnamodendron dinisii) na Flora e Funga do Brasil.',
    keepPending: true,
  },
  'raizer-96': {
    sci: 'Eugenia cereja',
    note: 'Catálogo Raízer lista "Eugenia cereja" (Cereja SC Pilosa) — manter para revisão do admin e conferir binômio aceito na Flora e Funga do Brasil sem inventar epíteto.',
    keepPending: true,
  },
  'raizer-99': {
    sci: 'Eucalyptus spp.',
    note: 'Catálogo Raízer lista "Eucalyptus spp." (material comercial sem epíteto específico) — manter para revisão do admin sem inventar espécie.',
    keepPending: true,
  },
};

const FALLBACK_RECOVERED_SCIENTIFIC_NAMES_BY_ID: Record<string, string> = {
  'raizer-2': 'Myrcia splendens',
  'raizer-3': 'Piptocarpha angustifolia',
  'raizer-10': 'Myrcia glomerata',
  'raizer-17': 'Acacia mangium',
  'raizer-19': 'Mimosa pudica',
  'raizer-21': 'Callistemon salignus',
  'raizer-23': 'Callistemon viminalis',
  'raizer-32': 'Trema micrantha',
  'raizer-33': 'Eugenia brasiliensis',
  'raizer-36': 'Eugenia hiemalis',
  'raizer-37': 'Calyptranthes concinna',
  'raizer-39': 'Calophyllum brasiliense',
  'raizer-41': 'Inga marginata',
  'raizer-44': 'Liquidambar styraciflua',
  'raizer-46': 'Tetradenia riparia',
  'raizer-49': 'Capsicodendron dinisii',
  'raizer-52': 'Sambucus nigra',
  'raizer-55': 'Baccharis oreophila',
  'raizer-56': 'Vitex agnus-castus',
  'raizer-57': 'Vitex negundo',
  'raizer-58': 'Clethra scabra',
  'raizer-59': 'Callistemon viminalis',
  'raizer-61': 'Baccharis oreophila',
  'raizer-62': 'Mabea fistulifera',
  'raizer-63': 'Abelia × grandiflora',
  'raizer-65': 'Acacia podalyriifolia',
  'raizer-68': 'Dombeya natalensis',
  'raizer-69': 'Dombeya wallichii',
  'raizer-76': 'Parthenocissus tricuspidata',
  'raizer-77': 'Petrea volubilis',
  'raizer-78': 'Cuphea hyssopifolia',
  'raizer-86': 'Mabea fistulifera',
  'raizer-87': 'Dovyalis hebecarpa',
  'raizer-91': 'Myrcia oblongata',
  'raizer-92': 'Bulbine frutescens',
  'raizer-95': 'Cojoba arborea',
  'raizer-96': 'Eugenia cereja',
  'raizer-98': 'Eugenia beaurepairiana',
  'raizer-99': 'Eucalyptus spp.',
  'raizer-101': 'Eriobotrya japonica',
  'raizer-109': 'Drimys brasiliensis',
  'raizer-113': 'Montanoa bipinnatifida',
  'raizer-114': 'Acacia mangium',
  'raizer-115': 'Melaleuca alternifolia',
  'raizer-117': 'Plinia glomerata',
  'raizer-119': 'Iochroma arborescens',
  'raizer-122': 'Antigonon leptopus',
  'raizer-124': 'Mimosa flocculosa',
  'raizer-126': 'Aloysia gratissima',
  'raizer-128': 'Calliandra haematocephala',
  'raizer-129': 'Corymbia ptychocarpa',
  'raizer-130': 'Vernonanthura polyanthes',
  'raizer-133': 'Dombeya natalensis',
  'raizer-134': 'Eugenia hiemalis',
  'raizer-135': 'Acacia podalyriifolia',
  'raizer-136': 'Distimake tuberosus',
  'raizer-138': 'Casearia sylvestris',
  'raizer-139': 'Casearia sylvestris',
};

/**
 * Sinalizações preventivas de origem exótica, potencial invasor ou risco tóxico conhecido
 * — mantidas intactas como alertas a verificar, sem apagar nenhuma planta.
 */
const ECOLOGICAL_RISK_ALERTS: Record<
  string,
  {
    origin: 'nativa' | 'exotica' | 'a_verificar';
    flag: 'exotica_invasora' | 'toxica_verificar' | 'exotica_nao_invasora';
    note: string;
  }
> = {
  'acacia mangium': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Espécie exótica com potencial invasor relatado no Brasil — verificar enquadramento na Base I3N (Instituto Hórus) antes de plantar.',
  },
  'acacia podalyriifolia': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar potencial de dispersão local antes de plantar próximo a áreas naturais.',
  },
  'paulownia tomentosa': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Espécie exótica com potencial invasor conhecido em diversos ecossistemas — verificar na Base I3N (Instituto Hórus).',
  },
  'eriobotrya japonica': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Frutífera exótica com registros de invasão biológica em áreas de Mata Atlântica/Sul — verificar na Base I3N (Instituto Hórus).',
  },
  'antigonon leptopus': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Trepadeira exótica vigorosa com potencial invasor relatado — verificar manejo e contenção na Base I3N (Instituto Hórus).',
  },
  'pyracantha coccinea': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Espécie exótica ornamental com dispersão por aves — verificar potencial invasor no Sul/RS na Base I3N.',
  },
  'anredera cordifolia': {
    origin: 'a_verificar',
    flag: 'exotica_invasora',
    note: 'Trepadeira muito vigorosa com comportamento invasor documentado em bordas florestais — verificar adequação local antes de plantar.',
  },
  'liquidambar styraciflua': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Espécie exótica; o próprio Catálogo Raízer alerta para elevada produção de sementes e possível comportamento invasor no Brasil — verificar na Base I3N.',
  },
  'persicaria capitata': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Herbácea exótica (Ásia); o próprio Catálogo Raízer alerta para espalhamento vigoroso e recomenda evitar plantio próximo a áreas naturais — verificar na Base I3N.',
  },
  'sambucus nigra': {
    origin: 'exotica',
    flag: 'toxica_verificar',
    note: 'Espécie exótica; partes verdes e frutos imaturos possuem compostos cianogênicos relatados em literatura (o próprio Catálogo Raízer traz alerta de consumo) — verificar segurança e não fazer uso medicinal sem fonte.',
  },
  'turbina corymbosa': {
    origin: 'a_verificar',
    flag: 'toxica_verificar',
    note: 'Sementes possuem compostos tóxicos/alcaloides relatados — marcar risco toxicológico para verificação antes de cultivo em áreas com crianças ou animais.',
  },
  'serjania lethalis': {
    origin: 'nativa',
    flag: 'toxica_verificar',
    note: 'Gênero Serjania (cipó-timbó) possui saponinas e relatos de toxicidade de recursos florais/extratos em literatura — verificar segurança do mel/manejo com fonte primária.',
  },
  'eucalyptus deglupta': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica — priorizar flora nativa regional no entorno do meliponário; verificar adequação climática ao RS.',
  },
  'eucalyptus spp.': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Gênero exótico sem espécie definida — verificar identificação exata e priorizar flora nativa regional.',
  },
  'eucalyptus ptychocarpa': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar adequação climática e priorizar espécies nativas.',
  },
  'corymbia ptychocarpa': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana; sin. Eucalyptus ptychocarpa) — verificar adequação climática e priorizar espécies nativas.',
  },
  'corymbia citriodora': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — priorizar espécies nativas regionais na composição principal do pasto.',
  },
  'corymbia torelliana': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar compatibilidade regional e priorizar flora nativa.',
  },
  'dombeya natalensis': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem africana) — verificar adequação local sem substituir flora nativa.',
  },
  'dombeya wallichii': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (Madagascar) — verificar adequação local sem substituir flora nativa.',
  },
  'dombeya burgessiae': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem africana) — verificar adequação local sem substituir flora nativa.',
  },
  'callistemon salignus': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar adequação regional.',
  },
  'callistemon viminalis': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar adequação regional.',
  },
  'callistemon viridiflorus': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar adequação regional.',
  },
  'melaleuca alternifolia': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem australiana) — verificar adequação regional.',
  },
  'cuphea hyssopifolia': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica — verificar adequação climática local.',
  },
  'dovyalis hebecarpa': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Frutífera exótica (Sri Lanka/Índia) — verificar adequação climática ao RS.',
  },
  'tetradenia riparia': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (África tropical e austral) — verificar adequação regional e sensibilidade a geadas.',
  },
  'muntingia calabura': {
    origin: 'exotica',
    flag: 'exotica_invasora',
    note: 'Espécie exótica/naturalizada de rápido crescimento e dispersão — verificar potencial invasor e sensibilidade ao frio no RS.',
  },
  'parthenocissus tricuspidata': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Trepadeira exótica (origem asiática) — verificar adequação regional.',
  },
  'vitex agnus-castus': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (região mediterrânea) — verificar adequação regional.',
  },
  'vitex negundo': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem asiática) — verificar adequação regional.',
  },
  'abelia x grandiflora': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Híbrido ornamental exótico — verificar adequação regional.',
  },
  'justicia gendarussa': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (origem asiática) — verificar adequação regional.',
  },
  'odontonema strictum': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (América Central) — verificar adequação regional.',
  },
  'bulbine frutescens': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (África do Sul) — verificar adequação regional.',
  },
  'montanoa bipinnatifida': {
    origin: 'exotica',
    flag: 'exotica_nao_invasora',
    note: 'Espécie exótica (México) — verificar adequação regional.',
  },
};

function normalizeCanonicalSpeciesKey(sci: string): string {
  const cleaned = sci
    .replace(/['’"][^'’"]+['’"]/g, '')
    .replace(/×/g, 'x')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  const parts = cleaned.split(' ');
  if (parts.length >= 3 && parts[1] === 'x') {
    return `${parts[0]} x ${parts[2]}`;
  }
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1]}`;
  }
  return cleaned;
}

function sanitizeFloraTitleAndTrack(rawTitle: string): { text: string; removed: string[] } {
  const removed: string[] = [];
  let text = (rawTitle || '').replace(/&#39;/g, "'").replace(/\u00a0/g, ' ').trim();

  if (/canabidiol|\bcbd\b/i.test(text)) {
    removed.push('Alegação de CBD/canabidiol removida do título');
    text = text.replace(/\s*[-–—]?\s*cont[eé]m\s+canabidiol\s*(\(cbd\))?(\s+em\s+suas\s+estruturas)?/gi, '');
    text = text.replace(/\bcanabidiol\b|\bcbd\b/gi, '');
  }
  if (/tratamento\s+da\s+gripe|resfriado|febre/i.test(text)) {
    removed.push('Alegação terapêutica/medicinal removida do título');
    text = text.replace(/\s*,?\s*indicada\s+para\s+tratamento\s+da\s+gripe(\s*,\s*resfriado(\s+e\s+febre)?)?/gi, '');
    text = text.replace(/,?\s*resfriado\s+e\s+febre/gi, '');
  }
  if (/\bmedicinal\b/i.test(text)) {
    removed.push('Rótulo "medicinal" removido da exibição pública do título');
    text = text
      .replace(/,?\s*e?\s*medicinal\b/gi, '')
      .replace(/\bmedicinal\s*,?\s*e?\s*/gi, '');
  }
  if (/floresce\s+(o\s+)?ano\s+todo|que\s+flora\s+o\s+ano\s+todo/i.test(text)) {
    removed.push('Expressão absoluta de floração "o ano todo" removida do título (mantida apenas condição do catálogo na fenologia)');
    text = text
      .replace(/\s*[-–—]?\s*eucalipto\s+que\s+flora\s+o\s+ano\s+todo/gi, '')
      .replace(/\s*floresce\s+(o\s+)?ano\s+todo(\s+em\s+regi[oõ]es\s+quentes\s*(\(\s*sem\s+geada\s*\))?)?/gi, '');
  }
  if (/pinga\s+n[eé]ctar|produz\s+mel\s+branco|a\s+planta\s+preferida/i.test(text)) {
    removed.push('Expressão promocional sem fonte removida do título');
    text = text
      .replace(/\(\s*[áa]rvore\s+que\s+pinga\s+n[eé]ctar\s*\)/gi, '')
      .replace(/\s*[-–—]\s*produz\s+mel\s+branco/gi, '')
      .replace(/\s*a\s+planta\s+preferida\s+dos\s+meliponicultores/gi, '');
  }

  text = text
    .replace(/[🐝🌼🌿🌳🌎🇧🇷🌱🌸🌺❄️]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[-–—,•.]+\s*$/, '')
    .trim();

  return { text: text || rawTitle, removed };
}

function sanitizeFloraDescriptionAndTrack(rawDesc: string): { text: string; removed: string[] } {
  const removed: string[] = [];
  let text = (rawDesc || '').replace(/&#39;/g, "'").replace(/\u00a0/g, ' ').trim();

  if (/canabidiol|\bcbd\b/i.test(text)) {
    removed.push('Alegação de CBD/canabidiol removida da descrição pública');
    text = text.replace(/[^.]*\b(canabidiol|cbd)\b[^.]*\.?/gi, '');
  }
  if (/\bmedicina(l|is)\b|tratamento\s+da\s+gripe|curativ|terap[êe]utic/i.test(text)) {
    removed.push('Menção medicinal/terapêutica omitida da descrição pública (mantida apenas na revisão do admin)');
    text = text
      .replace(/,\s*medicina(l|is)\s+e\b/gi, ' e')
      .replace(/\be\s+medicina(l|is)\b/gi, '')
      .replace(/\bmedicina(l|is)\s+e\b/gi, '')
      .replace(/\bmedicina(l|is)\b/gi, '')
      .replace(/indicada\s+para\s+tratamento[^.]*\.?/gi, '');
  }

  text = text
    .replace(/[🐝🌼🌿🌳🌎🇧🇷🌱🌸🌺❄️]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*\./g, '.')
    .trim();

  return { text, removed };
}

function isGenericDistribution(region?: string): boolean {
  const r = (region || '').trim();
  return !r || /todo o brasil/i.test(r) || /^distribui[çc][ãa]o\s*:?\s*a\s+verificar/i.test(r);
}

function scorePlantCompleteness(item: FloraItem, catalog?: RaizerCatalogSourceEntry): number {
  let score = 0;
  if (item.imageUrl && !item.imageUrl.includes('unsplash')) score += 3;
  // Preferir mudas sobre pacotes de sementes/estacas quando ambos representam a mesma espécie
  if (!/sementes|estacas/i.test(item.plantName)) score += 4;
  if (catalog?.bloomingMonths.length) score += 6;
  if (catalog?.naturalDistribution) score += 4;
  if (catalog?.habit) score += 2;
  if (catalog?.beeVisitorsCatalog) score += 2;
  if (item.phenologySource) score += 10;
  if (item.distributionSource) score += 10;
  if (item.taxonomySource) score += 5;
  score += Math.min(5, Math.floor((item.description || '').length / 60));
  if (/^[A-Z][a-z]+(\s+[x×])?\s+[a-z-]+/.test((item.scientificName || '').trim())) score += 2;
  return score;
}

/**
 * Executa a auditoria biológica completa da Flora Meliponófila integrada ao Catálogo Raízer:
 * - Registra fonte "Catálogo Raízer — Plantas para Abelhas", URL correspondente e data de consulta (19/12/2026)
 * - Preenche nome popular, nome científico, época/meses de floração, recurso floral, porte/hábito,
 *   visitantes e distribuição/indicações de cultivo EXCLUSIVAMENTE quando informados pelo catálogo
 * - Plantas cuja página Raízer não especifica época/meses permanecem "Floração: a verificar" e fora do filtro mensal
 * - Nunca transforma área de cultivo/venda em distribuição natural
 * - Mantém deduplicação por espécie botânica com histórico de fusões para o admin
 * - Omite alegações medicinais/CBD da exibição pública e sinaliza para o admin
 * - Preserva todos os alertas de exóticas, potencial invasor e risco tóxico sem apagar plantas
 */
export function auditAndDeduplicateFlora(rawItems: FloraItem[]): FloraAuditResult {
  interface GroupedEntry {
    item: FloraItem;
    catalog?: RaizerCatalogSourceEntry;
    resolvedSci: string;
    sciNote?: string;
    keepTaxonomyPending: boolean;
  }

  const grouped = new Map<string, GroupedEntry[]>();

  rawItems.forEach((item) => {
    const catalog = RAIZER_FLORA_CATALOG_SOURCES[item.id];
    const taxOverride = TAXONOMY_REVIEW_NOTES_BY_ID[item.id];

    // Se o admin já salvou um nome científico customizado com fonte taxonômica externa, respeita o item
    const hasAdminCustomSci = Boolean(item.taxonomyStatus === 'verificado' && item.taxonomySource && !item.taxonomySource.includes('Catálogo Raízer'));

    const rawSci = hasAdminCustomSci
      ? item.scientificName
      : (taxOverride?.sci || catalog?.catalogScientificName || FALLBACK_RECOVERED_SCIENTIFIC_NAMES_BY_ID[item.id] || item.scientificName || '').trim();

    // Limpa epíteto de cultivar do nome científico principal quando houver agrupamento por espécie (ex.: Antigonon leptopus 'Alba' -> Antigonon leptopus)
    const resolvedSci = rawSci.replace(/\s+['’"][^'’"]+['’"]$/g, '').trim();
    const key = normalizeCanonicalSpeciesKey(resolvedSci) || item.id;
    const list = grouped.get(key) || [];
    list.push({
      item,
      catalog,
      resolvedSci,
      sciNote: taxOverride?.note,
      keepTaxonomyPending: Boolean(taxOverride?.keepPending),
    });
    grouped.set(key, list);
  });

  const duplicateMerges: FloraDuplicateMergeRecord[] = [];
  const evaluated: EvaluatedFloraItem[] = [];

  const raizerSourceTag = `${RAIZER_CATALOG_SOURCE_NAME} (consulta ${RAIZER_CATALOG_CONSULTED_AT_BR})`;

  grouped.forEach((group, canonicalKey) => {
    const sorted = [...group].sort((a, b) => scorePlantCompleteness(b.item, b.catalog) - scorePlantCompleteness(a.item, a.catalog));
    const primary = sorted[0];
    const duplicates = sorted.slice(1);
    const allCatalogs = sorted.map((g) => g.catalog).filter((c): c is RaizerCatalogSourceEntry => Boolean(c));
    const primaryCatalog = primary.catalog || allCatalogs[0];

    const mergedFromIds = duplicates.map((d) => d.item.id);
    const mergedOriginalTitles = duplicates.map((d) => `${d.item.id}: ${d.item.plantName}`);

    // Nome popular: prefere o nome limpo do Catálogo Raízer (ou o do item se editado manualmente fora do padrão Raízer)
    const preferredRawTitle =
      canonicalKey === 'antigonon leptopus' && duplicates.length > 0
        ? 'Amor-Agarradinho (Rosa e Branco)'
        : primaryCatalog?.catalogPopularName || primary.item.plantName;

    const titleSan = sanitizeFloraTitleAndTrack(preferredRawTitle);

    // Descrição pública: prioriza observações limpas do Catálogo Raízer (sanitizadas de menções medicinais/CBD)
    const baseDescSource = primaryCatalog?.catalogObservations || primary.item.description;
    const descSan = sanitizeFloraDescriptionAndTrack(baseDescSource);

    // Coleta também alegações removidas de títulos legados ou sinalizadas pelo parser nas páginas do grupo Raízer
    const removedClaimsSet = new Set<string>([...titleSan.removed, ...descSan.removed]);
    // Verifica se o título legado no cadastro tinha CBD/medicinal/promessa
    const legacyTitleSan = sanitizeFloraTitleAndTrack(primary.item.plantName);
    legacyTitleSan.removed.forEach((r) => removedClaimsSet.add(r));
    allCatalogs.forEach((cat) => {
      if (cat.flaggedCatalogClaims && cat.flaggedCatalogClaims.length > 0) {
        removedClaimsSet.add(
          `Catálogo Raízer menciona uso medicinal/terapêutico (${cat.id}) — omitido da exibição pública como fato de saúde e mantido para revisão do admin`
        );
      }
    });
    const removedClaims = Array.from(removedClaimsSet);

    // Nota de fusão de duplicidades
    let cleanDescription = descSan.text;
    let mergeNote: string | undefined;
    if (duplicates.length > 0) {
      const uniqueVariantNames = Array.from(
        new Set(
          duplicates.map((d) =>
            sanitizeFloraTitleAndTrack(d.catalog?.catalogPopularName || d.item.plantName).text
          )
        )
      ).filter((n) => n.toLowerCase() !== titleSan.text.toLowerCase());

      if (canonicalKey === 'mimosa flocculosa') {
        mergeNote =
          'Corrigido via Catálogo Raízer: raizer-124 (sementes de Bracatinga Rosa) pertence a Mimosa flocculosa e foi unido a raizer-111 (mudas), mantendo Mimosa scabrella (raizer-70) separada.';
      } else if (uniqueVariantNames.length > 0) {
        mergeNote = `Registros unidos da mesma espécie (${uniqueVariantNames.join('; ')}).`;
      } else {
        mergeNote = `Registros duplicados (mudas/sementes/estacas) da mesma espécie unidos sob ${primary.resolvedSci}.`;
      }

      duplicateMerges.push({
        canonicalId: primary.item.id,
        canonicalScientificName: primary.resolvedSci,
        canonicalPlantName: titleSan.text,
        mergedIds: [primary.item.id, ...mergedFromIds],
        mergedTitles: [primary.item.plantName, ...duplicates.map((d) => d.item.plantName)],
        note: mergeNote,
      });

      if (uniqueVariantNames.length > 0 && !cleanDescription.includes('Variantes/registros unidos')) {
        cleanDescription = `${cleanDescription} [Variantes/registros unidos da mesma espécie: ${uniqueVariantNames.join(', ')}.]`;
      }
    }

    // --- FENOLOGIA (FLORAÇÃO) ---
    // 1. Verifica se admin salvou fenologia manual verificada com outra fonte
    const hasAdminVerifiedPhenology = Boolean(
      primary.item.phenologyStatus === 'verificado' &&
        primary.item.phenologySource?.trim() &&
        !primary.item.phenologySource.includes('Catálogo Raízer') &&
        Array.isArray(primary.item.bloomingMonths) &&
        primary.item.bloomingMonths.length > 0
    );

    // 2. Combina meses informados no Catálogo Raízer dentro do grupo (somente páginas que informam época/meses)
    const catalogWithBlooming = allCatalogs.find((c) => c.bloomingMonths.length > 0);
    const mergedCatalogMonths = Array.from(
      new Set(allCatalogs.flatMap((c) => c.bloomingMonths))
    ).sort((a, b) => a - b);
    const floweringCatalogText =
      catalogWithBlooming?.floweringCatalogText ||
      primaryCatalog?.floweringCatalogText ||
      primary.item.floweringCatalogText;
    const floweringIsConditional = Boolean(
      catalogWithBlooming?.floweringIsConditional || primaryCatalog?.floweringIsConditional
    );

    const hasRaizerPhenology = mergedCatalogMonths.length > 0;
    const hasVerifiedPhenology = hasAdminVerifiedPhenology || hasRaizerPhenology;

    const phenologyStatus: BiologicalReviewStatus = hasVerifiedPhenology
      ? 'verificado'
      : primary.item.phenologyStatus === 'oculto_ate_verificar'
      ? 'oculto_ate_verificar'
      : 'a_verificar';

    const verifiedBloomingMonths = hasAdminVerifiedPhenology
      ? primary.item.bloomingMonths
      : hasRaizerPhenology
      ? mergedCatalogMonths
      : [];

    const phenologySource = hasAdminVerifiedPhenology
      ? primary.item.phenologySource
      : hasRaizerPhenology
      ? raizerSourceTag
      : undefined;

    const phenologyReferenceRegion = hasAdminVerifiedPhenology
      ? primary.item.phenologyReferenceRegion
      : hasRaizerPhenology
      ? floweringIsConditional
        ? 'Varia por clima/região (Catálogo Raízer)'
        : 'Ref. Hemisfério Sul — varia por região/clima'
      : undefined;

    // --- DISTRIBUIÇÃO vs INDICAÇÃO DE CULTIVO ---
    const hasAdminVerifiedDistribution = Boolean(
      primary.item.distributionStatus === 'verificado' &&
        primary.item.distributionSource?.trim() &&
        !primary.item.distributionSource.includes('Catálogo Raízer') &&
        !isGenericDistribution(primary.item.region)
    );

    const catalogNaturalDistribution = allCatalogs.find((c) => c.naturalDistribution)?.naturalDistribution;
    const catalogCultivationIndication = allCatalogs.find((c) => c.cultivationIndication)?.cultivationIndication;

    const hasRaizerDistribution = Boolean(catalogNaturalDistribution);
    const hasVerifiedDistribution = hasAdminVerifiedDistribution || hasRaizerDistribution;

    const distributionStatus: BiologicalReviewStatus = hasVerifiedDistribution ? 'verificado' : 'a_verificar';
    const distributionSource = hasAdminVerifiedDistribution
      ? primary.item.distributionSource
      : hasRaizerDistribution
      ? raizerSourceTag
      : undefined;

    const distributionLabelType: 'ocorrencia_catalogo' | 'indicacao_cultivo' | 'a_verificar' = hasVerifiedDistribution
      ? 'ocorrencia_catalogo'
      : catalogCultivationIndication
      ? 'indicacao_cultivo'
      : 'a_verificar';

    const displayRegion = hasAdminVerifiedDistribution
      ? primary.item.region
      : catalogNaturalDistribution || 'Distribuição: a verificar';

    const suitableForRS: 'sim' | 'a_verificar' | 'nao' = hasAdminVerifiedDistribution && primary.item.suitableForRS
      ? primary.item.suitableForRS
      : catalogNaturalDistribution && /\b(sul\s+do\s+brasil|rio\s+grande\s+do\s+sul)\b/i.test(catalogNaturalDistribution)
      ? 'sim'
      : 'a_verificar';

    // --- RECURSO FLORAL, PORTE/HÁBITO E VISITANTES ---
    const catalogResourceEntry = allCatalogs.find((c) => c.floralResourceCatalogText);
    const resolvedValueType =
      primary.item.resourceSource && !primary.item.resourceSource.includes('Catálogo Raízer')
        ? primary.item.valueType
        : catalogResourceEntry?.normalizedValueType || primary.item.valueType;
    const floralResourceCatalogText = catalogResourceEntry?.floralResourceCatalogText || primary.item.floralResourceCatalogText;
    const resourceSource =
      primary.item.resourceSource ||
      (catalogResourceEntry ? raizerSourceTag : undefined);

    const resolvedHabit = allCatalogs.find((c) => c.habit)?.habit || primary.item.habit;
    const resolvedBeeVisitors = allCatalogs.find((c) => c.beeVisitorsCatalog)?.beeVisitorsCatalog || primary.item.beeVisitorsCatalog;
    const resolvedSynonymNote = allCatalogs.find((c) => c.catalogSynonymNote)?.catalogSynonymNote || primary.item.catalogSynonymNote;
    const resolvedCatalogAlert = allCatalogs.find((c) => c.catalogAlert)?.catalogAlert || primary.item.catalogAlert;

    // --- TAXONOMIA ---
    const looksValidBinomial = /^[A-Z][a-z]+(\s+[x×])?\s+[a-z-]+$/.test(
      primary.resolvedSci.replace(/['’"][^'’"]+['’"]/g, '').trim()
    );
    const hasAdminVerifiedTaxonomy = Boolean(
      primary.item.taxonomyStatus === 'verificado' && primary.item.taxonomySource?.trim()
    );
    const hasRaizerVerifiedTaxonomy = Boolean(
      primaryCatalog?.catalogScientificName &&
        looksValidBinomial &&
        !primary.keepTaxonomyPending &&
        !/spp\.$/i.test(primary.resolvedSci)
    );
    const taxonomyStatus: BiologicalReviewStatus =
      hasAdminVerifiedTaxonomy || hasRaizerVerifiedTaxonomy ? 'verificado' : 'a_verificar';
    const taxonomySource = hasAdminVerifiedTaxonomy
      ? primary.item.taxonomySource
      : hasRaizerVerifiedTaxonomy
      ? raizerSourceTag
      : undefined;

    // --- ORIGEM E ALERTAS ECOLÓGICOS (mantidos sem apagar nenhuma planta) ---
    const ecoRule = ECOLOGICAL_RISK_ALERTS[canonicalKey];
    const catalogOriginStatus = allCatalogs.find((c) => c.originStatus !== 'a_verificar')?.originStatus;

    const originStatus: 'nativa' | 'exotica' | 'a_verificar' =
      primary.item.originStatus ||
      ecoRule?.origin ||
      catalogOriginStatus ||
      'a_verificar';

    const ecologicalRiskFlag =
      primary.item.ecologicalRiskFlag !== undefined
        ? primary.item.ecologicalRiskFlag
        : ecoRule?.flag || (originStatus === 'exotica' ? 'exotica_nao_invasora' : null);

    const ecologicalRiskNote =
      primary.item.ecologicalRiskNote ||
      ecoRule?.note ||
      (originStatus === 'exotica'
        ? 'Espécie indicada como exótica no Catálogo Raízer — confirmar adequação local e eventual potencial invasor na Base I3N (Instituto Hórus).'
        : undefined);

    // --- PENDÊNCIAS DETALHADAS PARA A FILA DO ADMIN ---
    // Campos preenchidos pelo Catálogo Raízer saem da pendência; permanecem pendentes apenas campos ausentes ou que exigem confirmação externa.
    const auditIssues: string[] = [];
    if (ecologicalRiskFlag === 'toxica_verificar') {
      auditIssues.push('Risco toxicológico relatado — verificar segurança antes de recomendar');
    } else if (ecologicalRiskFlag === 'exotica_invasora') {
      auditIssues.push('Espécie exótica com potencial invasor — verificar na Base I3N (Instituto Hórus)');
    } else if (ecologicalRiskFlag === 'exotica_nao_invasora') {
      auditIssues.push('Espécie exótica — confirmar adequação regional e priorizar flora nativa');
    }

    if (removedClaims.length > 0) {
      auditIssues.push(...removedClaims);
    }
    if (primary.sciNote) {
      auditIssues.push(primary.sciNote);
    }
    if (taxonomyStatus !== 'verificado') {
      if (!looksValidBinomial) {
        auditIssues.push(`Nome científico pendente de confirmação externa ("${primary.resolvedSci}")`);
      } else if (!primary.sciNote) {
        auditIssues.push('Nome científico sem fonte taxonômica registrada');
      }
    }

    if (!hasVerifiedPhenology) {
      auditIssues.push(
        floweringCatalogText
          ? `Floração não mapeada por mês ("${floweringCatalogText}" no Catálogo Raízer) — mantida fora do filtro mensal até confirmação`
          : 'Floração não informada pelo catálogo — mantida fora do filtro mensal como "a verificar"'
      );
    } else if (floweringIsConditional && floweringCatalogText) {
      auditIssues.push(
        `Floração condicional no Catálogo Raízer ("${floweringCatalogText}") — depende de clima, solo e cultivo`
      );
    }

    if (!hasVerifiedDistribution) {
      auditIssues.push(
        catalogCultivationIndication
          ? 'Distribuição natural não informada pelo Catálogo Raízer (exibida apenas indicação de cultivo — confirmar distribuição natural e adequação ao RS)'
          : 'Distribuição natural não informada pelo Catálogo Raízer — preencher ocorrência com fonte e adequação ao RS'
      );
    }

    if (!resourceSource) {
      auditIssues.push('Recurso floral (néctar/pólen/resina) sem fonte registrada — a verificar');
    }
    if (mergeNote && canonicalKey === 'mimosa flocculosa') {
      auditIssues.push(mergeNote);
    }

    const reviewStatus: BiologicalReviewStatus =
      primary.item.reviewStatus === 'oculto_ate_verificar'
        ? 'oculto_ate_verificar'
        : hasVerifiedPhenology && hasVerifiedDistribution && taxonomyStatus === 'verificado' && !ecologicalRiskFlag && removedClaims.length === 0
        ? 'verificado'
        : 'a_verificar';

    let riskPriority = 4;
    if (ecologicalRiskFlag === 'toxica_verificar' || ecologicalRiskFlag === 'exotica_invasora' || removedClaims.length > 0) {
      riskPriority = 1;
    } else if (taxonomyStatus !== 'verificado' || primary.sciNote) {
      riskPriority = 2;
    } else if (!hasVerifiedPhenology || !hasVerifiedDistribution) {
      riskPriority = 3;
    } else {
      riskPriority = 4;
    }

    const sourceUrl = primaryCatalog?.sourceUrl || primary.item.raizerUrl;
    const isFromRaizer = Boolean(primaryCatalog || primary.item.verifiedInRaizer);

    evaluated.push({
      ...primary.item,
      plantName: titleSan.text,
      scientificName: primary.resolvedSci,
      valueType: resolvedValueType,
      description: cleanDescription,
      raizerUrl: sourceUrl,
      sourceName: isFromRaizer ? RAIZER_CATALOG_SOURCE_NAME : primary.item.sourceName,
      sourceConsultedAt: isFromRaizer ? RAIZER_CATALOG_CONSULTED_AT : primary.item.sourceConsultedAt,
      habit: resolvedHabit,
      floweringCatalogText,
      floweringIsConditional,
      floralResourceCatalogText,
      cultivationIndication: catalogCultivationIndication || primary.item.cultivationIndication,
      beeVisitorsCatalog: resolvedBeeVisitors,
      catalogSynonymNote: resolvedSynonymNote,
      catalogAlert: resolvedCatalogAlert,
      cleanPlantName: titleSan.text,
      cleanScientificName: primary.resolvedSci,
      cleanDescription,
      phenologyStatus,
      phenologySource,
      phenologyReferenceRegion,
      verifiedBloomingMonths,
      bloomingMonths: verifiedBloomingMonths,
      distributionStatus,
      distributionSource,
      distributionLabelType,
      displayRegion,
      region: displayRegion,
      suitableForRS,
      taxonomyStatus,
      taxonomySource,
      resourceSource,
      originStatus,
      ecologicalRiskFlag,
      ecologicalRiskNote,
      reviewStatus,
      mergedFromIds: mergedFromIds.length > 0 ? mergedFromIds : undefined,
      mergedOriginalTitles: mergedOriginalTitles.length > 0 ? mergedOriginalTitles : undefined,
      removedClaims,
      auditIssues,
      riskPriority,
    });
  });

  const duplicatesMergedCount = duplicateMerges.reduce((acc, m) => acc + (m.mergedIds.length - 1), 0);
  const phenologyVerifiedCount = evaluated.filter((f) => f.phenologyStatus === 'verificado').length;
  const phenologyPendingCount = evaluated.length - phenologyVerifiedCount;
  const distributionVerifiedCount = evaluated.filter((f) => f.distributionStatus === 'verificado').length;
  const distributionCatalogIndicationCount = evaluated.filter(
    (f) => f.distributionStatus !== 'verificado' && f.distributionLabelType === 'indicacao_cultivo'
  ).length;
  const distributionPendingCount = evaluated.length - distributionVerifiedCount;
  const taxonomyPendingCount = evaluated.filter((f) => f.taxonomyStatus !== 'verificado').length;
  const ecologicalAlertCount = evaluated.filter((f) => Boolean(f.ecologicalRiskFlag)).length;
  const removedClaimsCount = evaluated.filter((f) => f.removedClaims.length > 0).length;

  return {
    rawCount: rawItems.length,
    deduplicatedItems: evaluated,
    duplicateMerges,
    stats: {
      totalUnique: evaluated.length,
      duplicatesMergedCount,
      phenologyVerifiedCount,
      phenologyPendingCount,
      distributionVerifiedCount,
      distributionCatalogIndicationCount,
      distributionPendingCount,
      taxonomyPendingCount,
      ecologicalAlertCount,
      removedClaimsCount,
    },
  };
}
