import {
  AffiliatePlatform,
  MarketplaceCategory,
  MarketplaceItem,
  MarketplaceProductStatus,
  MarketplaceShippingOrigin,
} from '../types';

/**
 * Categorias suspensas na vitrine pública até haver enquadramento sanitário/legal e rotulagem definidos.
 */
export const SUSPENDED_MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  'mel_produtos',
  'enxames_matrizes',
  'servicos',
];

export const ACTIVE_MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  'caixas_equipamentos',
  'insumos_atrativos',
  'plantas_sementes',
  'presentes_acessorios',
  'livros_cursos',
];

export const ALL_MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  ...ACTIVE_MARKETPLACE_CATEGORIES,
  ...SUSPENDED_MARKETPLACE_CATEGORIES,
];

/**
 * URLs conhecidas como placeholders, buscas genéricas ou exemplos de demonstração.
 */
const PLACEHOLDER_URL_PATTERNS: RegExp[] = [
  /shopee\.com\.br\/search\?/i,
  /aliexpress\.com\/item\/1005005001234\.html/i,
  /aliexpress\.com\/w\/wholesale-/i,
  /amazon\.com\.br\/dp\/856000000X/i,
  /amazon\.com\.br\/s\?k=/i,
  /temu\.com\/search_result\.html/i,
  /mercadolivre\.com\.br\/cera-mista-abelhas-sem-ferrao$/i,
  /example\.com/i,
  /12345\/67890/i,
  /goods_id=987654/i,
  /dp\/8521312345/i,
];

/**
 * Imagens Unsplash genéricas de favo hexagonal de Apis mellifera — não devem representar ASF na Loja.
 */
export const HEXAGONAL_APIS_HONEYCOMB_URLS = new Set<string>([
  'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
]);

export const SAFE_STORE_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80';

/**
 * Palavras-chave para reclassificar itens decorativos/presentes colocados por engano em Caixas & Equipamentos.
 */
const GIFT_ACCESSORY_KEYWORDS =
  /\b(chaveiro|chaveiros|carimbo|carimbos|molde|moldes|pingente|colar|brinco|pulseira|caneca|adesivo|adesivos|enfeite|decora[cç][aã]o|decorativo|lembrancinha|camiseta|bon[eé]|broche|im[aã]|porta-chaves|pel[uú]cia|estatueta)\b/i;

/**
 * Palavras-chave para identificar mudas/sementes colocadas fora de Plantas & Sementes.
 */
const PLANT_SEED_KEYWORDS = /\b(muda|mudas|semente|sementes|enxerto|estaquia)\b/i;

/**
 * Palavras-chave que sugerem equipamento originalmente de apicultura Apis adaptado para ASF.
 */
const APIS_ADAPTED_KEYWORDS =
  /\b(apis|langstroth|fumigador|form[aã]o de apicultor|cera alveolada|tela excluidora|macac[aã]o de apicultor|macac[aã]o ap[ií]cola|garfo desoperculador|centr[ií]fuga de mel)\b/i;

/**
 * Valida data ISO YYYY-MM-DD real.
 */
export function isValidIsoDate(value?: string | null): boolean {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Formata YYYY-MM-DD para DD/MM/AAAA.
 */
export function formatIsoDateBr(value?: string | null): string | null {
  if (!isValidIsoDate(value)) return null;
  const [y, m, d] = value!.trim().split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Calcula quantos dias se passaram desde a consulta do preço.
 */
export function getDaysSinceDate(value?: string | null): number | null {
  if (!isValidIsoDate(value)) return null;
  const [y, m, d] = value!.trim().split('-').map(Number);
  const checkedUtc = Date.UTC(y, m - 1, d);
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((todayUtc - checkedUtc) / (1000 * 60 * 60 * 24));
}

/**
 * Valida URL externa real (exclui buscas genéricas e URLs placeholder).
 */
export function isValidProductUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
  } catch {
    return false;
  }
  return !PLACEHOLDER_URL_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/**
 * Identifica produtos cadastrados manualmente pelo admin da Shopee ou da Temu
 * (excluindo registros base Raízer e referências de exemplo mkt-partner-*).
 */
export function isManualShopeeOrTemuItem(item?: Pick<MarketplaceItem, 'id' | 'affiliatePlatform'> | null): boolean {
  if (!item || !item.id) return false;
  if (item.id.startsWith('mkt-raizer-') || item.id.startsWith('mkt-partner-')) return false;
  return item.affiliatePlatform === 'Shopee' || item.affiliatePlatform === 'Temu';
}

/**
 * Retorna rótulo de botão de destino padronizado por plataforma, sem prometer descontos.
 */
export function getPlatformActionLabel(platform?: AffiliatePlatform): string {
  switch (platform) {
    case 'Shopee':
      return 'Ver na Shopee';
    case 'Temu':
      return 'Ver na Temu';
    case 'Mercado Livre':
      return 'Ver no Mercado Livre';
    case 'Amazon':
      return 'Ver na Amazon';
    case 'AliExpress':
      return 'Ver no AliExpress';
    case 'TikTok Shop':
      return 'Ver no TikTok Shop';
    case 'Raizer':
      return 'Comprar na Raízer';
    default:
      return 'Ver na Loja Parceira';
  }
}

/**
 * Limpa títulos da Loja: corrige digitação conhecida e remove alegações medicinais/CBD ou promessas absolutas de floração.
 */
export function sanitizeMarketplaceTitle(rawTitle: string): string {
  if (!rawTitle) return '';
  let text = rawTitle.trim();

  // Correções de digitação conhecidas
  text = text.replace(/\bscova de garrafa\b/gi, 'Escova de Garrafa');
  text = text.replace(/^roeira\b/i, 'Aroeira');

  // Remover alegações de CBD / canabidiol
  text = text.replace(/\bcont[eé]m\s+canabidiol\s*\(?\s*cbd\s*\)?\s*(em\s+suas\s+estruturas)?/gi, '');
  text = text.replace(/\(?\s*\bcbd\b\s*\)?/gi, '');
  text = text.replace(/\bcanabidiol\b/gi, '');

  // Remover alegações medicinais e de tratamento de doenças
  text = text.replace(/\bindicada?\s+para\s+tratamento\s+d[aeo]s?\s+[^•|]+/gi, '');
  text = text.replace(/\bplanta\s+mel[ií]fera\s+e\s+medicina(?:l|is)\b/gi, 'Planta Melífera');
  text = text.replace(/\bmel[ií]fera\s*,?\s*e?\s*medicina(?:l|is)\b/gi, 'Melífera');
  text = text.replace(/\bmedicina(?:l|is)\s*[-–—,•]?\s*mel[ií]fera\b/gi, 'Melífera');
  text = text.replace(/\b[-–—,•]\s*medicina(?:l|is)\b/gi, '');
  text = text.replace(/\bmedicina(?:l|is)\b/gi, '');

  // Suavizar promessas absolutas de floração permanente / ano todo sem fonte
  text = text.replace(
    /floresce\s+(o\s+)?ano\s+todo(\s+em\s+regi[oõ]es\s+quentes\s*\(?\s*sem\s+geada\s*\)?)?/gi,
    'de floração prolongada (em regiões sem geada)'
  );
  text = text.replace(/\bfloração\s+permanente\b/gi, 'floração prolongada');

  // Limpar sobras de separadores duplicados
  text = text
    .replace(/\s*[-–—]\s*[-–—]\s*/g, ' - ')
    .replace(/\s*,\s*,+\s*/g, ', ')
    .replace(/\s*\(\s*\)\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s\-–—,.;:]+$/g, '')
    .trim();

  return text;
}

/**
 * Limpa descrições da Loja: corrige letras iniciais cortadas/typos, remove alegações medicinais/CBD
 * e promessas sem fonte (floração permanente, garantia de pegamento, parcelamento inventado).
 */
export function sanitizeMarketplaceDescription(rawDesc: string): string {
  if (!rawDesc) return '';
  let text = rawDesc.trim();

  // Correções pontuais de primeira letra cortada / erro de digitação do catálogo raspado
  text = text.replace(/^scova\b/i, 'Escova');
  text = text.replace(/^roeira\b/i, 'Aroeira');
  text = text.replace(/^b[eé]lia\b/i, 'Abélia');
  text = text.replace(/^ra[cç][aá]-de-macaco\b/i, 'Araçá-de-Macaco');
  text = text.replace(/^êspera\b/i, 'Nêspera');
  text = text.replace(/\bavees\b/gi, 'aves');
  text = text.replace(/\bscova de garrafa\b/gi, 'Escova de Garrafa');

  // Remover promessas comerciais sintéticas e sem prova
  text = text.replace(/\s*•?\s*Parcelamento em até 2x sem juros no site oficial\.?/gi, '');
  text = text.replace(/garantia de pegamento|100% de pegamento/gi, 'envio em embalagem apropriada para transporte');
  text = text.replace(/\balt[ií]ssima taxa de captura\b/gi, 'uso indicado para atração de enxames em iscas');

  // Remover alegações medicinais, terapêuticas e de CBD
  text = text.replace(/\bcont[eé]m\s+canabidiol\s*\(?\s*cbd\s*\)?\s*(em\s+suas\s+estruturas)?/gi, '');
  text = text.replace(/\bcanabidiol\b|\bcbd\b/gi, '');
  text = text.replace(/\bindicada?\s+para\s+tratamento\s+d[aeo]s?\s+[^.•\n]+/gi, '');
  text = text.replace(/\b(?:com|possui)\s+(?:propriedades|efeitos|usos?)\s+medicina(?:l|is)[^.•\n]*/gi, '');
  text = text.replace(/,\s*medicina(?:l|is)\s+e\b/gi, ' e');
  text = text.replace(/\be\s+medicina(?:l|is)\b/gi, '');
  text = text.replace(/\bmedicina(?:l|is)\s+e\b/gi, '');
  text = text.replace(/\b(?:medicina(?:l|is)|fitoter[áa]pic[ao]s?|terap[êe]utic[ao]s?)\b/gi, '');

  // Suavizar promessas absolutas de floração/néctar permanente sem fonte
  text = text.replace(/\bEucalipto\s+PERMANENTE\b/g, 'Cultivar de Eucalipto');
  text = text.replace(/\bcom\s+flora[cç][aã]o\s+(o\s+)?ano\s+todo\b/gi, 'com floração prolongada conforme clima e manejo');
  text = text.replace(/\bpor\s+florescer\s+(o\s+)?ano\s+todo\b/gi, 'por apresentar floração prolongada conforme clima e manejo');
  text = text.replace(/\bA\s+flora[cç][aã]o\s+ocorre\s+(o\s+)?ano\s+todo\b/gi, 'A floração pode ocorrer de forma prolongada conforme o clima local');
  text = text.replace(/\bFloresce:\s*Ano\s+todo(\s+com\s+ápice\s+no\s+final\s+do\s+Inverno)?/gi, 'Floração: prolongada conforme clima local (ápice no final do inverno)');
  text = text.replace(/\bfloração\s+permanente\b/gi, 'floração prolongada');
  text = text.replace(/\bnéctar\s+permanente\b/gi, 'oferta de néctar na florada');

  // Normalização de espaços e pontuação
  text = text
    .replace(/\s*,\s*,+/g, ',')
    .replace(/\s+\./g, '.')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s*[,;.\-•]+\s*/g, '')
    .trim();

  if (text.length > 0 && /^[a-zà-ÿ]/.test(text)) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }

  return text;
}

/**
 * Limpa nome de vendedor artificial (ex: "Temu Oficial / MeliApp Curadoria", "Shopee Oficial").
 */
export function sanitizeSellerName(rawSeller?: string, platform?: AffiliatePlatform): string {
  if (!rawSeller) return '';
  let name = rawSeller.trim();
  name = name.replace(/\s*\/\s*MeliApp\s+Curadoria/gi, '').trim();
  name = name.replace(/\s+Oficial$/i, '').trim();
  if (/^Verificado\s+MeliApp$/i.test(name)) return '';
  if (platform === 'Raizer') {
    return name || 'Raízer';
  }
  if (platform && name.toLowerCase() === platform.toLowerCase()) return '';
  return name;
}

/**
 * Resolve origem de envio única (Nacional OU Internacional, nunca ambos).
 */
export function resolveShippingOrigin(item: MarketplaceItem): MarketplaceShippingOrigin | undefined {
  if (item.shippingOrigin === 'nacional' || item.shippingOrigin === 'internacional') {
    return item.shippingOrigin;
  }
  const hasIntlDelivery = (item.deliveryOptions || []).some((o) => /internacional/i.test(o));
  if (item.affiliatePlatform === 'Temu' || item.affiliatePlatform === 'AliExpress' || hasIntlDelivery) {
    return 'internacional';
  }
  if (item.affiliatePlatform === 'Raizer' || item.affiliatePlatform === 'Mercado Livre') {
    return 'nacional';
  }
  const city = (item.sellerCityState || '').toLowerCase();
  if (city.includes('internacional') && !city.includes('nacional')) {
    return 'internacional';
  }
  if (city.includes('nacional') && !city.includes('internacional')) {
    return 'nacional';
  }
  return undefined;
}

/**
 * Limpa sellerCityState de strings contraditórias ("Envio Nacional / Internacional").
 */
export function sanitizeSellerCityState(rawCity?: string): string {
  if (!rawCity) return '';
  let clean = rawCity.trim();
  if (/envio\s+nacional\s*\/\s*internacional/i.test(clean)) return '';
  if (/^envio\s+(nacional|internacional)$/i.test(clean)) return '';
  clean = clean.replace(/\s*\(Envio\s+(Nacional|Internacional)\)\s*/gi, '').trim();
  return clean;
}

/**
 * Detecta se o produto está categorizado incorretamente e retorna a categoria corrigida.
 */
export function resolveNormalizedCategory(item: MarketplaceItem): {
  category: MarketplaceCategory;
  wasReclassified: boolean;
  previousCategory?: MarketplaceCategory;
} {
  const combined = `${item.title || ''} ${item.description || ''}`;
  if (
    (item.category === 'caixas_equipamentos' || item.category === 'insumos_atrativos') &&
    GIFT_ACCESSORY_KEYWORDS.test(combined)
  ) {
    return {
      category: 'presentes_acessorios',
      wasReclassified: true,
      previousCategory: item.category,
    };
  }
  if (
    item.category === 'caixas_equipamentos' &&
    PLANT_SEED_KEYWORDS.test(combined) &&
    !/\b(caixa|sugador|extrator|alimentador|term[oô]metro|serra|form[aã]o)\b/i.test(combined)
  ) {
    return {
      category: 'plantas_sementes',
      wasReclassified: true,
      previousCategory: item.category,
    };
  }
  return {
    category: item.category,
    wasReclassified: false,
  };
}

/**
 * Verifica se há desconto real comprovado (preço anterior > preço atual + data real do preço anterior).
 */
export function hasVerifiedDiscount(item: MarketplaceItem): boolean {
  return Boolean(
    typeof item.priceBrl === 'number' &&
      item.priceBrl > 0 &&
      typeof item.originalPriceBrl === 'number' &&
      item.originalPriceBrl > item.priceBrl &&
      isValidIsoDate(item.originalPriceCheckedAt)
  );
}

export interface EvaluatedMarketplaceItem {
  item: MarketplaceItem;
  effectiveStatus: MarketplaceProductStatus;
  isPubliclyVisible: boolean;
  pendingReasons: string[];
  daysSincePriceCheck: number | null;
  wasReclassified: boolean;
  previousCategory?: MarketplaceCategory;
  detectedApisAdaptationHint: boolean;
  isManualShopeeOrTemu: boolean;
  needsManualAffiliateLinkFix: boolean;
}

/**
 * Sanitiza, normaliza e avalia elegibilidade pública de um item da Loja.
 * - Produtos cadastrados manualmente pelo admin da Shopee ou Temu preservam integralmente
 *   título, descrição, imagem, preço, categoria, link e visibilidade ativa anterior até correção manual,
 *   mantendo as proteções aprovadas (sem avaliações fictícias, selos artificiais ou Frete Grátis sem prova).
 * - Demais itens seguem a regra estrita de URL válida + preço + data de consulta.
 */
export function evaluateMarketplaceItem(raw: MarketplaceItem): EvaluatedMarketplaceItem {
  const manualShopeeOrTemu = isManualShopeeOrTemuItem(raw);
  const needsManualAffiliateLinkFix = manualShopeeOrTemu && !raw.affiliateLinkManuallyFixed;

  const normCat = manualShopeeOrTemu
    ? { category: raw.category, wasReclassified: false, previousCategory: undefined }
    : resolveNormalizedCategory(raw);
  const { category, wasReclassified, previousCategory } = normCat;

  const title = manualShopeeOrTemu ? (raw.title || '') : sanitizeMarketplaceTitle(raw.title || '');
  const description = manualShopeeOrTemu
    ? (raw.description || '')
    : sanitizeMarketplaceDescription(raw.description || '');
  const sellerName = sanitizeSellerName(raw.sellerName, raw.affiliatePlatform);
  const sellerCityState = sanitizeSellerCityState(raw.sellerCityState);
  const shippingOrigin = resolveShippingOrigin(raw);

  // Evita favo hexagonal de Apis mellifera como imagem de produto de ASF (preserva imagem original em itens manuais Shopee/Temu)
  const safeImageUrl = manualShopeeOrTemu
    ? raw.imageUrl || SAFE_STORE_FALLBACK_IMAGE
    : raw.imageUrl && !HEXAGONAL_APIS_HONEYCOMB_URLS.has(raw.imageUrl)
    ? raw.imageUrl
    : SAFE_STORE_FALLBACK_IMAGE;

  // Filtra deliveryOptions removendo "Frete Grátis" genérico e opções contraditórias
  const cleanedDeliveryOptions = (raw.deliveryOptions || []).filter((opt) => {
    if (opt === 'Frete Grátis') return false;
    if (shippingOrigin === 'nacional' && opt === 'Envio Internacional') return false;
    return true;
  });

  const combinedText = `${title} ${description}`;
  const detectedApisAdaptationHint =
    !manualShopeeOrTemu &&
    (category === 'caixas_equipamentos' || category === 'insumos_atrativos') &&
    APIS_ADAPTED_KEYWORDS.test(combinedText);

  const sanitized: MarketplaceItem = {
    ...raw,
    title,
    description,
    category,
    sellerName,
    sellerCityState: sellerCityState || undefined,
    shippingOrigin,
    imageUrl: safeImageUrl,
    deliveryOptions: cleanedDeliveryOptions.length > 0 ? cleanedDeliveryOptions : undefined,
    // Avaliações só existem se marcadas explicitamente como verificadas
    rating: raw.ratingVerified ? raw.rating : undefined,
    reviewCount: raw.ratingVerified ? raw.reviewCount : undefined,
    verifiedSeller: undefined,
    // Desconto anterior só mantido se datado
    originalPriceBrl: isValidIsoDate(raw.originalPriceCheckedAt) ? raw.originalPriceBrl : undefined,
    originalPriceCheckedAt: isValidIsoDate(raw.originalPriceCheckedAt)
      ? raw.originalPriceCheckedAt
      : undefined,
    isApisAdapted: raw.isApisAdapted ?? false,
    isAffiliate: manualShopeeOrTemu ? raw.isAffiliate !== false : raw.isAffiliate,
    isDirectSellerCommission:
      raw.isDirectSellerCommission ?? (raw.affiliatePlatform === 'Raizer' && !raw.isAffiliate),
  };

  const pendingReasons: string[] = [];
  const hasPrice = typeof sanitized.priceBrl === 'number' && !Number.isNaN(sanitized.priceBrl) && sanitized.priceBrl > 0;
  const hasPriceDate = isValidIsoDate(sanitized.priceCheckedAt);
  const hasValidUrl = isValidProductUrl(sanitized.affiliateUrl);
  const isSuspendedCategory = SUSPENDED_MARKETPLACE_CATEGORIES.includes(sanitized.category);
  const daysSincePriceCheck = hasPriceDate ? getDaysSinceDate(sanitized.priceCheckedAt) : null;
  const isUnavailableRaizerWithoutPrice =
    sanitized.affiliatePlatform === 'Raizer' &&
    sanitized.raizerStockStatus === 'indisponivel' &&
    !hasPrice;

  if (!hasValidUrl) {
    pendingReasons.push('Sem URL de produto válida');
  }
  if (isUnavailableRaizerWithoutPrice) {
    const checkedBr = formatIsoDateBr(sanitized.raizerLastCheckedAt);
    pendingReasons.push(
      checkedBr
        ? `Indisponível na Raízer em ${checkedBr} (sem preço visível na página)`
        : 'Indisponível na Raízer (sem preço visível na página)'
    );
  } else {
    if (!hasPrice) {
      pendingReasons.push('Sem preço consultado');
    }
    if (!hasPriceDate) {
      pendingReasons.push('Sem data de consulta do preço');
    } else if (daysSincePriceCheck !== null && daysSincePriceCheck > 30) {
      pendingReasons.push(`Preço consultado há ${daysSincePriceCheck} dias (revisar)`);
    }
  }
  if (!sanitized.sellerName) {
    pendingReasons.push('Sem vendedor/loja informado');
  }
  if (!sanitized.shippingOrigin) {
    pendingReasons.push('Origem do envio indefinida (Nacional ou Internacional)');
  }
  if (isSuspendedCategory) {
    pendingReasons.push('Categoria suspensa nesta etapa (aguardando regra sanitária/legal)');
  }
  if (wasReclassified) {
    pendingReasons.push('Reclassificado automaticamente para categoria adequada');
  }
  if (detectedApisAdaptationHint && !sanitized.isApisAdapted) {
    pendingReasons.push('Verificar se é equipamento Apis adaptado para ASF');
  }

  // Determinar status efetivo:
  // - Itens cadastrados manualmente pelo admin (Shopee/Temu) voltam com status "ativo" quando não tinham status salvo,
  //   e permanecem visíveis na vitrine enquanto não forem ocultados ou marcados como rascunho manualmente pelo admin.
  // - Demais itens exigem URL válida + preço + data de consulta.
  const declaredStatus: MarketplaceProductStatus =
    raw.status || (manualShopeeOrTemu ? 'ativo' : 'rascunho');
  const meetsPublicTruthGate = manualShopeeOrTemu
    ? !isSuspendedCategory
    : hasValidUrl && hasPrice && hasPriceDate && !isSuspendedCategory;

  let effectiveStatus: MarketplaceProductStatus = declaredStatus;
  if (declaredStatus === 'oculto') {
    effectiveStatus = 'oculto';
  } else if (declaredStatus === 'ativo' && meetsPublicTruthGate) {
    effectiveStatus = 'ativo';
  } else {
    effectiveStatus = 'rascunho';
  }

  const isPubliclyVisible = effectiveStatus === 'ativo' && meetsPublicTruthGate;

  return {
    item: {
      ...sanitized,
      status: effectiveStatus,
    },
    effectiveStatus,
    isPubliclyVisible,
    pendingReasons,
    daysSincePriceCheck,
    wasReclassified,
    previousCategory,
    detectedApisAdaptationHint,
    isManualShopeeOrTemu: manualShopeeOrTemu,
    needsManualAffiliateLinkFix,
  };
}
