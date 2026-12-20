import { FloraItem, MarketplaceCategory, MarketplaceItem } from '../types';
import { RAIZER_PLANTS_CATALOG } from './raizerFloraData';
import { RAIZER_FLORA_CATALOG_SOURCES } from './raizerFloraCatalogSources';
import {
  RAIZER_MARKETPLACE_LIVE_PRICES,
  RAIZER_PRICE_CONSULTED_AT,
} from './raizerMarketplaceLivePrices';
import { auditAndDeduplicateFlora } from '../utils/floraAudit';
import {
  isValidProductUrl,
  sanitizeMarketplaceDescription,
  sanitizeMarketplaceTitle,
} from '../utils/marketplaceSanitizer';

export interface RaizerMarketplaceDuplicateMerge {
  canonicalMarketplaceId: string;
  canonicalRawId: string;
  productId?: string;
  url: string;
  title: string;
  mergedRawIds: string[];
  mergedMarketplaceIds: string[];
  mergedOriginalTitles: string[];
  reason: string;
}

function normalizeUrlForSaleDedup(url?: string): string {
  if (!url) return '';
  return url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');
}

function inferUnitFromSaleTitle(rawTitle: string, isSeed: boolean, isCutting: boolean): string {
  const seedCountMatch = rawTitle.match(/\b(\d+)\s*sementes?\b/i);
  if (seedCountMatch) {
    return `${seedCountMatch[1]} sementes`;
  }
  const cuttingCountMatch = rawTitle.match(/\b(\d+)\s*estacas?\b/i);
  if (cuttingCountMatch) {
    return `${cuttingCountMatch[1]} estacas`;
  }
  const mudaCountMatch = rawTitle.match(/\bkit\s+(?:com\s+)?(\d+)\s*mudas?\b/i);
  if (mudaCountMatch) {
    return `kit com ${mudaCountMatch[1]} mudas`;
  }
  if (isCutting) return 'kit de estacas';
  if (isSeed) return 'envelope de sementes';
  return 'muda';
}

// Reaproveita em modo somente leitura a auditoria biológica da Flora Meliponófila
// (sem alterar raizerFloraData.ts, raizerFloraCatalogSources.ts ou floraAudit.ts).
const READONLY_AUDITED_FLORA_BY_RAW_ID = (() => {
  const rawFloraItems: FloraItem[] = RAIZER_PLANTS_CATALOG.map((p) => ({
    id: p.id,
    plantName: p.plantName,
    scientificName: p.scientificName,
    bloomingMonths: p.bloomingMonths,
    valueType: p.valueType,
    attractiveForSpecies: p.attractiveForSpecies,
    region: p.region,
    description: p.description,
    iconBg: p.iconBg,
    imageUrl: p.imageUrl,
    raizerUrl: p.raizerUrl,
    approxPrice: p.approxPrice,
    verifiedInRaizer: true,
  }));

  const auditResult = auditAndDeduplicateFlora(rawFloraItems);
  const byRawId = new Map<string, FloraItem>();

  auditResult.deduplicatedItems.forEach((item) => {
    byRawId.set(item.id, item);
    if (item.mergedFromIds) {
      item.mergedFromIds.forEach((mergedId) => {
        byRawId.set(mergedId, item);
      });
    }
  });

  return byRawId;
})();

/**
 * Catálogo da Raízer Plantas para Abelhas (https://www.raizerplantasparaabelhas.com.br)
 * restaurado na Loja sob a categoria única "Plantas e Sementes".
 *
 * Regras comerciais e de transparência:
 * - Link de compra direto para a página do produto no site da Raízer (NÃO é link de afiliado de plataforma).
 * - Comissão comercial direta paga pela empresa ao admin (isDirectSellerCommission: true, isAffiliate: false).
 * - Preços reais consultados nas páginas ao vivo da Raízer em 19/12/2026 (RAIZER_MARKETPLACE_LIVE_PRICES).
 * - Itens com preço visível e disponíveis ficam "ativo"; itens indisponíveis (sem preço visível na página)
 *   permanecem em "rascunho" na Manutenção & Revisão do admin (nunca apagados, nunca com preço inventado).
 * - Itens de venda duplicados (mesmo productId/URL exata) são agrupados em 1 único card com histórico ao admin.
 *   SKUs distintos da mesma espécie (ex.: muda vs. pacote de sementes) permanecem separados.
 */
const BUILT_RAIZER_MARKETPLACE = (() => {
  const groupedBySaleKey = new Map<string, typeof RAIZER_PLANTS_CATALOG>();

  RAIZER_PLANTS_CATALOG.forEach((plant) => {
    const live = RAIZER_MARKETPLACE_LIVE_PRICES[plant.id];
    const saleKey =
      live?.productId
        ? `pid:${live.productId}`
        : `url:${normalizeUrlForSaleDedup(live?.finalUrl || plant.raizerUrl || plant.id)}`;
    const group = groupedBySaleKey.get(saleKey) || [];
    group.push(plant);
    groupedBySaleKey.set(saleKey, group);
  });

  const items: MarketplaceItem[] = [];
  const duplicateMerges: RaizerMarketplaceDuplicateMerge[] = [];
  const mergedMarketplaceIds = new Set<string>();

  groupedBySaleKey.forEach((group) => {
    // Escolhe o registro primário priorizando disponibilidade/preço e depois menor ID numérico
    const sorted = [...group].sort((a, b) => {
      const liveA = RAIZER_MARKETPLACE_LIVE_PRICES[a.id];
      const liveB = RAIZER_MARKETPLACE_LIVE_PRICES[b.id];
      const scoreA = (liveA?.availability === 'disponivel' ? 10 : 0) + (liveA?.priceBrl ? 5 : 0);
      const scoreB = (liveB?.availability === 'disponivel' ? 10 : 0) + (liveB?.priceBrl ? 5 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      const numA = parseInt(a.id.replace(/\D/g, ''), 10) || 0;
      const numB = parseInt(b.id.replace(/\D/g, ''), 10) || 0;
      return numA - numB;
    });

    const primary = sorted[0];
    const duplicates = sorted.slice(1);
    const live = RAIZER_MARKETPLACE_LIVE_PRICES[primary.id];
    const catalogSource = RAIZER_FLORA_CATALOG_SOURCES[primary.id];
    const auditedFlora = READONLY_AUDITED_FLORA_BY_RAW_ID.get(primary.id);

    const directUrl = (live?.finalUrl || primary.raizerUrl || '').trim();
    const rawSaleTitle = (live?.liveTitle || primary.plantName || '').trim();
    const cleanTitle = sanitizeMarketplaceTitle(rawSaleTitle);

    const lowerTitle = rawSaleTitle.toLowerCase();
    const lowerUrl = directUrl.toLowerCase();
    const isCutting = lowerTitle.includes('estaca') || lowerUrl.includes('estaca');
    const isSeed =
      !isCutting &&
      (lowerTitle.includes('semente') ||
        lowerUrl.includes('semente') ||
        primary.plantName.toLowerCase().includes('semente'));

    const condition: MarketplaceItem['condition'] = isSeed
      ? 'Sementes Selecionadas'
      : 'Muda Enraizada';
    const unit = inferUnitFromSaleTitle(rawSaleTitle, isSeed, isCutting);

    // Descrição factual limpa (sem alegações medicinais/CBD, sem promessas absolutas e sem misturar distribuição natural com cultivo)
    const rawDescSource =
      catalogSource?.catalogObservations ||
      auditedFlora?.description ||
      primary.description;
    let cleanDescription = sanitizeMarketplaceDescription(rawDescSource);
    // Remove colchetes internos de fusão biológica da Flora caso tenham vindo de auditedFlora.description
    cleanDescription = cleanDescription
      .replace(/\s*\[Variantes\/registros unidos da mesma espécie:[^\]]*\]/gi, '')
      .trim();

    if (!cleanDescription) {
      cleanDescription = isSeed
        ? 'Sementes de planta meliponófila listadas no catálogo da Raízer.'
        : 'Muda de planta meliponófila listada no catálogo da Raízer.';
    }

    // Metadados botânicos complementares (somente quando existentes no catálogo/auditoria da mesma espécie)
    const rawSci = (
      catalogSource?.catalogScientificName ||
      auditedFlora?.scientificName ||
      ''
    ).trim();
    const scientificName =
      rawSci && !/^a\s+verificar$/i.test(rawSci) ? rawSci : undefined;

    const floweringCatalogText =
      catalogSource?.floweringCatalogText ||
      (auditedFlora?.phenologyStatus === 'verificado'
        ? auditedFlora?.floweringCatalogText
        : undefined);

    const floralResourceCatalogText =
      catalogSource?.floralResourceCatalogText ||
      auditedFlora?.floralResourceCatalogText ||
      auditedFlora?.valueType;

    const habit = catalogSource?.habit || auditedFlora?.habit;

    // Disponibilidade e preço ao vivo (sem estimar ou inventar valores)
    const hasLivePrice =
      live?.availability === 'disponivel' &&
      typeof live.priceBrl === 'number' &&
      live.priceBrl > 0 &&
      Boolean(live.priceCheckedAt);
    const hasValidUrl = isValidProductUrl(directUrl);
    const isAvailableAndActive = hasLivePrice && hasValidUrl;

    const canonicalMarketplaceId = `mkt-raizer-${primary.id}`;
    const dupMarketplaceIds = duplicates.map((d) => `mkt-raizer-${d.id}`);
    const dupOriginalTitles = duplicates.map((d) => `${d.id}: ${d.plantName}`);

    if (duplicates.length > 0) {
      dupMarketplaceIds.forEach((id) => mergedMarketplaceIds.add(id));
      duplicateMerges.push({
        canonicalMarketplaceId,
        canonicalRawId: primary.id,
        productId: live?.productId,
        url: directUrl,
        title: cleanTitle,
        mergedRawIds: [primary.id, ...duplicates.map((d) => d.id)],
        mergedMarketplaceIds: [canonicalMarketplaceId, ...dupMarketplaceIds],
        mergedOriginalTitles: [`${primary.id}: ${primary.plantName}`, ...dupOriginalTitles],
        reason: live?.productId
          ? `Mesmo anúncio na Raízer (productId ${live.productId} e URL idêntica).`
          : 'Mesmo link direto de produto na Raízer.',
      });
    }

    items.push({
      id: canonicalMarketplaceId,
      title: cleanTitle,
      category: 'plantas_sementes' as MarketplaceCategory,
      priceBrl: hasLivePrice ? live!.priceBrl : undefined,
      priceCheckedAt: hasLivePrice ? live!.priceCheckedAt : undefined,
      originalPriceBrl: undefined,
      originalPriceCheckedAt: undefined,
      unit,
      sellerName: 'Raízer',
      sellerCityState: 'Blumenau / SC',
      shippingOrigin: 'nacional',
      estimatedDelivery: undefined,
      description: cleanDescription,
      imageUrl: primary.imageUrl,
      condition,
      status: isAvailableAndActive ? 'ativo' : 'rascunho',
      createdAt: '2026-12-19',
      featured: false,
      isAffiliate: false,
      isDirectSellerCommission: true,
      affiliatePlatform: 'Raizer',
      affiliateUrl: directUrl || undefined,
      discountCoupon: undefined,
      scientificName,
      floweringCatalogText,
      floralResourceCatalogText,
      habit,
      ecologicalRiskFlag: auditedFlora?.ecologicalRiskFlag ?? null,
      ecologicalRiskNote: auditedFlora?.ecologicalRiskNote,
      raizerStockStatus: live?.availability || 'indisponivel',
      raizerLastCheckedAt: live?.pageCheckedAt || RAIZER_PRICE_CONSULTED_AT,
      mergedFromIds: dupMarketplaceIds.length > 0 ? dupMarketplaceIds : undefined,
      mergedOriginalTitles: dupOriginalTitles.length > 0 ? dupOriginalTitles : undefined,
    });
  });

  return {
    items,
    duplicateMerges,
    mergedMarketplaceIds,
  };
})();

export const RAIZER_MARKETPLACE_CATALOG: MarketplaceItem[] = BUILT_RAIZER_MARKETPLACE.items;

export const RAIZER_MARKETPLACE_DUPLICATE_MERGES: RaizerMarketplaceDuplicateMerge[] =
  BUILT_RAIZER_MARKETPLACE.duplicateMerges;

export const MERGED_RAIZER_DUPLICATE_MARKETPLACE_IDS: Set<string> =
  BUILT_RAIZER_MARKETPLACE.mergedMarketplaceIds;
