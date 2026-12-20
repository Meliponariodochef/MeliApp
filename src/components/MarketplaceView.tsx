import React, { useState, useEffect, useMemo } from 'react';
import {
  Store,
  Plus,
  Search,
  Filter,
  ShoppingBag,
  MapPin,
  Truck,
  BookOpen,
  Box,
  Droplets,
  GitFork,
  Sparkles,
  X,
  Upload,
  ExternalLink,
  Info,
  Heart,
  Sprout,
  Copy,
  Check,
  BadgePercent,
  Globe,
  TrendingDown,
  Key,
  Trash2,
  Wrench,
  LayoutGrid,
  Pencil,
  RotateCcw,
  Gift,
  AlertTriangle,
  CalendarClock,
  ShieldAlert,
  Eye,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  MarketplaceItem,
  MarketplaceCategory,
  AffiliatePlatform,
  SavedAffiliateLink,
  MarketplaceProductStatus,
  MarketplaceShippingOrigin,
  RaizerCommissionAgreement,
} from '../types';
import { AffiliateGuideModal } from './AffiliateGuideModal';
import { MarketplaceAdminMaintenance } from './MarketplaceAdminMaintenance';
import { RAIZER_MARKETPLACE_DUPLICATE_MERGES } from '../data/raizerMarketplaceData';
import { handleImageError } from '../utils/imageFallback';
import { useAuth } from '../contexts/AuthContext';
import {
  ALL_MARKETPLACE_CATEGORIES,
  ACTIVE_MARKETPLACE_CATEGORIES,
  SUSPENDED_MARKETPLACE_CATEGORIES,
  SAFE_STORE_FALLBACK_IMAGE,
  evaluateMarketplaceItem,
  formatIsoDateBr,
  getPlatformActionLabel,
  hasVerifiedDiscount,
  isManualShopeeOrTemuItem,
  isValidIsoDate,
  isValidProductUrl,
} from '../utils/marketplaceSanitizer';
import {
  PARTNER_CTA_ARIA_LABEL,
  PARTNER_CTA_LABEL,
  PARTNER_SUPPORT_DETAILS,
  PARTNER_SUPPORT_HEADLINE,
  PARTNER_WHATSAPP_URL,
} from '../utils/partnerWhatsApp';
import { PartnerWhatsAppIcon } from './PartnerWhatsAppIcon';

interface MarketplaceViewProps {
  items: MarketplaceItem[];
  syncStatus?: 'idle' | 'loading' | 'success' | 'error';
  syncError?: string | null;
  onRetrySync?: () => void;
  onAddItem?: (newItem: Omit<MarketplaceItem, 'id' | 'createdAt'>) => void;
  onUpdateItem?: (item: MarketplaceItem) => void;
  onDeleteItem?: (id: string) => void;
  onClearItems?: () => void;
  onRestoreDefaultCatalog?: () => void;
  initialSearchQuery?: string;
  initialCategory?: string;
  targetItemId?: string | null;
}

const CATEGORY_META: Record<
  MarketplaceCategory,
  { label: string; shortDesc: string; icon: React.ElementType; color: string; suspended?: boolean }
> = {
  caixas_equipamentos: {
    label: 'Caixas & Equipamentos',
    shortDesc: 'Caixas racionais, sugadores e ferramentas de manejo',
    icon: Box,
    color: 'bg-emerald-100 text-emerald-950 border-emerald-300',
  },
  insumos_atrativos: {
    label: 'Insumos & Atrativos',
    shortDesc: 'Atrativos, ceras e materiais de apoio',
    icon: Sparkles,
    color: 'bg-yellow-100 text-yellow-950 border-yellow-300',
  },
  plantas_sementes: {
    label: 'Plantas e Sementes',
    shortDesc: 'Mudas e sementes para pasto meliponófilo',
    icon: Sprout,
    color: 'bg-lime-100 text-lime-950 border-lime-300',
  },
  presentes_acessorios: {
    label: 'Presentes & Acessórios',
    shortDesc: 'Chaveiros, carimbos, moldes e decoração',
    icon: Gift,
    color: 'bg-pink-100 text-pink-950 border-pink-300',
  },
  livros_cursos: {
    label: 'Livros & Cursos',
    shortDesc: 'Livros técnicos, manuais e guias',
    icon: BookOpen,
    color: 'bg-indigo-100 text-indigo-950 border-indigo-300',
  },
  mel_produtos: {
    label: 'Mel & Derivados',
    shortDesc: 'Suspensa até definição sanitária e rotulagem',
    icon: Droplets,
    color: 'bg-amber-100 text-amber-950 border-amber-300',
    suspended: true,
  },
  enxames_matrizes: {
    label: 'Enxames & Matrizes',
    shortDesc: 'Suspensa até definição sanitária e legal',
    icon: GitFork,
    color: 'bg-orange-100 text-orange-950 border-orange-300',
    suspended: true,
  },
  servicos: {
    label: 'Serviços & Resgates',
    shortDesc: 'Suspensa até definição legal e de cadastro',
    icon: Store,
    color: 'bg-stone-100 text-stone-900 border-stone-300',
    suspended: true,
  },
};

const PLATFORM_STYLES: Record<AffiliatePlatform, { btn: string; badge: string; label: string }> = {
  Shopee: {
    btn: 'bg-orange-600 hover:bg-orange-700 text-white',
    badge: 'bg-orange-100 text-orange-950 border-orange-300',
    label: 'Shopee',
  },
  AliExpress: {
    btn: 'bg-red-700 hover:bg-red-800 text-white',
    badge: 'bg-red-100 text-red-950 border-red-300',
    label: 'AliExpress',
  },
  Temu: {
    btn: 'bg-amber-700 hover:bg-amber-800 text-white',
    badge: 'bg-amber-100 text-amber-950 border-amber-300',
    label: 'Temu',
  },
  'TikTok Shop': {
    btn: 'bg-stone-900 hover:bg-stone-800 text-white',
    badge: 'bg-stone-200 text-stone-900 border-stone-400',
    label: 'TikTok Shop',
  },
  Amazon: {
    btn: 'bg-slate-800 hover:bg-slate-900 text-white',
    badge: 'bg-slate-100 text-slate-900 border-slate-300',
    label: 'Amazon',
  },
  'Mercado Livre': {
    btn: 'bg-amber-400 hover:bg-amber-500 text-stone-950',
    badge: 'bg-yellow-100 text-yellow-950 border-yellow-400',
    label: 'Mercado Livre',
  },
  Raizer: {
    btn: 'bg-emerald-800 hover:bg-emerald-900 text-white',
    badge: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    label: 'Raízer',
  },
  Outro: {
    btn: 'bg-emerald-800 hover:bg-emerald-900 text-white',
    badge: 'bg-stone-100 text-stone-900 border-stone-300',
    label: 'Loja Parceira',
  },
};

// Sem imagens de favo hexagonal de Apis mellifera
const PRESET_STORE_IMAGES = [
  { label: 'Mudas & Cultivo', url: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=800&q=80' },
  { label: 'Sementes & Solo', url: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80' },
  { label: 'Flores Meliponófilas', url: 'https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&w=800&q=80' },
  { label: 'Marcenaria / Madeira', url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80' },
  { label: 'Ferramentas / Equipamento', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80' },
  { label: 'Frascos & Insumos', url: 'https://images.unsplash.com/photo-1473081556163-2a17de81fc97?auto=format&fit=crop&w=800&q=80' },
  { label: 'Livros & Guias', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
];

const PUBLIC_PARTNER_LINK_NOTICE = 'Link de parceiro/afiliado.';

const AFFILIATE_DISCLOSURE_TEXT = PUBLIC_PARTNER_LINK_NOTICE;

const PARTNER_LINK_DISCLOSURE_TEXT = PUBLIC_PARTNER_LINK_NOTICE;

const RAIZER_COMMISSION_STORAGE_KEY = 'meliapp_admin_raizer_commission';

const DEFAULT_RAIZER_AGREEMENT: RaizerCommissionAgreement = {
  commissionPercent: '',
  conditions: '',
  noExtraCostConfirmed: false,
};

function getRaizerDirectDisclosureText(): string {
  return PUBLIC_PARTNER_LINK_NOTICE;
}

function isRaizerDirectItem(item: MarketplaceItem): boolean {
  return Boolean(
    !item.isAffiliate &&
      (item.isDirectSellerCommission || item.affiliatePlatform === 'Raizer')
  );
}

function getEcologicalRiskBadgeLabel(
  flag?: MarketplaceItem['ecologicalRiskFlag']
): { label: string; style: string } | null {
  if (flag === 'exotica_invasora') {
    return {
      label: 'Atenção ecológica: espécie exótica com potencial invasor',
      style:
        'bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-100 border-amber-300 dark:border-amber-700',
    };
  }
  if (flag === 'toxica_verificar') {
    return {
      label: 'Atenção ecológica: verificar risco tóxico antes do plantio',
      style:
        'bg-orange-50 dark:bg-orange-950/60 text-orange-950 dark:text-orange-100 border-orange-300 dark:border-orange-700',
    };
  }
  if (flag === 'exotica_nao_invasora') {
    return {
      label: 'Nota ecológica: espécie exótica (não nativa)',
      style:
        'bg-stone-100 dark:bg-stone-800/80 text-stone-800 dark:text-stone-200 border-stone-300 dark:border-stone-600',
    };
  }
  return null;
}

const HighlightText: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  const trimmed = highlight.trim();
  if (!trimmed) return <>{text}</>;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={index}
            className="bg-amber-200 text-stone-950 font-bold px-0.5 rounded-xs"
          >
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
};

interface ProductFormState {
  title: string;
  category: MarketplaceCategory;
  status: MarketplaceProductStatus;
  priceBrl: string;
  priceCheckedAt: string;
  originalPriceBrl: string;
  originalPriceCheckedAt: string;
  unit: string;
  sellerName: string;
  sellerCityState: string;
  shippingOrigin: MarketplaceShippingOrigin | '';
  estimatedDelivery: string;
  description: string;
  imageUrl: string;
  condition: NonNullable<MarketplaceItem['condition']>;
  linkType: 'direct_commission' | 'affiliate' | 'partner';
  affiliatePlatform: AffiliatePlatform;
  affiliateUrl: string;
  discountCoupon: string;
  isApisAdapted: boolean;
  apisAdaptationNote: string;
  curationEvidence: string;
  adminCommissionNote: string;
  affiliateLinkManuallyFixed: boolean;
}

const getTodayIso = () => new Date().toISOString().split('T')[0];

const BLANK_FORM: ProductFormState = {
  title: '',
  category: 'caixas_equipamentos',
  status: 'rascunho',
  priceBrl: '',
  priceCheckedAt: '',
  originalPriceBrl: '',
  originalPriceCheckedAt: '',
  unit: '',
  sellerName: '',
  sellerCityState: '',
  shippingOrigin: 'nacional',
  estimatedDelivery: '',
  description: '',
  imageUrl: '',
  condition: 'Novo',
  linkType: 'affiliate',
  affiliatePlatform: 'Shopee',
  affiliateUrl: '',
  discountCoupon: '',
  isApisAdapted: false,
  apisAdaptationNote: '',
  curationEvidence: '',
  adminCommissionNote: '',
  affiliateLinkManuallyFixed: false,
};

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  items,
  syncStatus = 'idle',
  syncError = null,
  onRetrySync,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClearItems,
  onRestoreDefaultCatalog,
  initialSearchQuery,
  initialCategory,
  targetItemId,
}) => {
  const { isAdmin, currentUser } = useAuth();

  // Admin pode alternar entre Vitrine Pública e Manutenção & Revisão
  const [adminViewMode, setAdminViewMode] = useState<'storefront' | 'maintenance'>('storefront');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [plantSubFilter, setPlantSubFilter] = useState<'all' | 'sementes' | 'arvores' | 'arbustos' | 'trepadeiras' | 'frutiferas' | 'ervas'>('all');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery || '');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<MarketplaceItem | null>(null);
  const [isAffiliateGuideOpen, setIsAffiliateGuideOpen] = useState<boolean>(false);
  const [viewingItem, setViewingItem] = useState<MarketplaceItem | null>(null);
  const [copiedCouponId, setCopiedCouponId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState<MarketplaceItem | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState<boolean>(false);
  const [formData, setFormData] = useState<ProductFormState>(BLANK_FORM);
  const [raizerAgreement, setRaizerAgreement] = useState<RaizerCommissionAgreement>(() => {
    try {
      const saved = localStorage.getItem(RAIZER_COMMISSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          commissionPercent: typeof parsed.commissionPercent === 'string' ? parsed.commissionPercent : '',
          conditions: typeof parsed.conditions === 'string' ? parsed.conditions : '',
          noExtraCostConfirmed: Boolean(parsed.noExtraCostConfirmed),
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
        };
      }
    } catch {
      // fallback default
    }
    return DEFAULT_RAIZER_AGREEMENT;
  });

  const handleSaveRaizerAgreement = (next: RaizerCommissionAgreement) => {
    if (!isAdmin) return;
    const stamped: RaizerCommissionAgreement = {
      ...next,
      updatedAt: getTodayIso(),
    };
    setRaizerAgreement(stamped);
    try {
      localStorage.setItem(RAIZER_COMMISSION_STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // ignore storage quota errors
    }
    setToastMessage('Registro interno de comissão direta da Raízer salvo (visível somente para admin).');
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (initialCategory) {
      // Mapeia alias antigos para a categoria única oficial
      if (initialCategory === 'plantas') setSelectedCategory('plantas_sementes');
      else if (initialCategory === 'utensilios') setSelectedCategory('caixas_equipamentos');
      else if (initialCategory === 'livros') setSelectedCategory('livros_cursos');
      else setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearchQuery !== undefined) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  // Avalia e higieniza TODOS os itens de forma determinística
  const evaluatedAll = useMemo(() => items.map((item) => evaluateMarketplaceItem(item)), [items]);

  // Apenas itens que cumprem a regra de verdade dos dados (ativos + URL válida + preço + data + categoria não suspensa)
  const publicEvaluated = useMemo(
    () => evaluatedAll.filter((ev) => ev.isPubliclyVisible),
    [evaluatedAll]
  );

  const pendingCount = evaluatedAll.length - publicEvaluated.length;

  useEffect(() => {
    if (!targetItemId) return;
    const pool = isAdmin ? evaluatedAll : publicEvaluated;
    const match = pool.find(
      (ev) =>
        ev.item.id === targetItemId ||
        ev.item.id === `mkt-raizer-${targetItemId}` ||
        (ev.item.id.startsWith('mkt-raizer-') &&
          targetItemId.includes(ev.item.id.replace('mkt-raizer-', '')))
    );
    if (match) {
      setViewingItem(match.item);
    }
  }, [targetItemId, evaluatedAll, publicEvaluated, isAdmin]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingDeleteItem) setPendingDeleteItem(null);
        if (confirmClearAll) setConfirmClearAll(false);
        if (viewingItem) setViewingItem(null);
        if (isModalOpen) {
          setIsModalOpen(false);
          setEditingItem(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingItem, isModalOpen, pendingDeleteItem, confirmClearAll]);

  // Contadores calculados EXCLUSIVAMENTE a partir dos produtos ativos públicos (cada item tem 1 única categoria principal)
  const categoryCounts = useMemo(() => {
    const counts: Record<MarketplaceCategory, number> = {
      caixas_equipamentos: 0,
      insumos_atrativos: 0,
      plantas_sementes: 0,
      presentes_acessorios: 0,
      livros_cursos: 0,
      mel_produtos: 0,
      enxames_matrizes: 0,
      servicos: 0,
    };
    for (const ev of publicEvaluated) {
      counts[ev.item.category] = (counts[ev.item.category] || 0) + 1;
    }
    return counts;
  }, [publicEvaluated]);

  // Categorias visíveis:
  // - Usuário comum: SOMENTE categorias ativas com count > 0 (nunca mostra 0 nem categorias suspensas)
  // - Admin: vê todas as categorias (inclusive 0 e suspensas com selo) para preparar expansão
  const visibleCategoryKeys = useMemo<MarketplaceCategory[]>(() => {
    if (isAdmin) {
      return ALL_MARKETPLACE_CATEGORIES;
    }
    return ACTIVE_MARKETPLACE_CATEGORIES.filter((cat) => categoryCounts[cat] > 0);
  }, [isAdmin, categoryCounts]);

  // Se a categoria selecionada ficou oculta para usuário comum, volta para 'all'
  useEffect(() => {
    if (
      !isAdmin &&
      selectedCategory !== 'all' &&
      !visibleCategoryKeys.includes(selectedCategory as MarketplaceCategory)
    ) {
      setSelectedCategory('all');
    }
  }, [isAdmin, selectedCategory, visibleCategoryKeys]);

  // Lista filtrada na Vitrine Pública (sempre baseada em publicEvaluated para consistência de contadores)
  const filteredPublicItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return publicEvaluated
      .map((ev) => ev.item)
      .filter((item) => {
        if (selectedCategory !== 'all' && item.category !== selectedCategory) {
          return false;
        }
        if (q) {
          const hay = `${item.title} ${item.scientificName || ''} ${item.description} ${item.floralResourceCatalogText || ''} ${item.habit || ''} ${item.sellerName} ${item.sellerCityState || ''} ${item.affiliatePlatform || ''} ${item.discountCoupon || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (selectedCategory === 'plantas_sementes' && plantSubFilter !== 'all') {
          const lowerT = item.title.toLowerCase();
          const lowerD = item.description.toLowerCase();
          if (plantSubFilter === 'sementes') {
            return lowerT.includes('semente') || lowerD.includes('semente') || item.condition === 'Sementes Selecionadas';
          }
          if (plantSubFilter === 'arvores') {
            return lowerD.includes('árvore') || lowerD.includes('arvoreta') || lowerT.includes('árvore') || lowerT.includes('eucalipto');
          }
          if (plantSubFilter === 'arbustos') {
            return lowerD.includes('arbusto') || lowerT.includes('vassoura') || lowerT.includes('guamirim');
          }
          if (plantSubFilter === 'trepadeiras') {
            return lowerD.includes('trepadeira') || lowerT.includes('trepadeira') || lowerT.includes('amor-agarradinho') || lowerT.includes('cipó') || lowerT.includes('guaco');
          }
          if (plantSubFilter === 'frutiferas') {
            return lowerD.includes('frutífera') || lowerT.includes('cereja') || lowerT.includes('pitanga') || lowerT.includes('grumixama') || lowerT.includes('camboim') || lowerT.includes('calabura') || lowerT.includes('amora') || lowerT.includes('goiaba');
          }
          if (plantSubFilter === 'ervas') {
            return lowerD.includes('erva') || lowerD.includes('horta') || lowerT.includes('cebolinha') || lowerT.includes('manjericão') || lowerT.includes('alecrim') || lowerT.includes('hortelã');
          }
        }
        return true;
      });
  }, [publicEvaluated, selectedCategory, searchQuery, plantSubFilter]);

  const handleOpenBlankAddModal = () => {
    if (!isAdmin || !onAddItem) return;
    setEditingItem(null);
    setFormData({ ...BLANK_FORM });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MarketplaceItem) => {
    if (!isAdmin || !onUpdateItem) return;
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      category: item.category,
      status: item.status || 'rascunho',
      priceBrl: typeof item.priceBrl === 'number' && item.priceBrl > 0 ? item.priceBrl.toString() : '',
      priceCheckedAt: item.priceCheckedAt || '',
      originalPriceBrl:
        typeof item.originalPriceBrl === 'number' && item.originalPriceBrl > 0
          ? item.originalPriceBrl.toString()
          : '',
      originalPriceCheckedAt: item.originalPriceCheckedAt || '',
      unit: item.unit || '',
      sellerName: item.sellerName || '',
      sellerCityState: item.sellerCityState || '',
      shippingOrigin: item.shippingOrigin || '',
      estimatedDelivery: item.estimatedDelivery || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      condition: item.condition || 'Novo',
      linkType: item.isAffiliate
        ? 'affiliate'
        : isRaizerDirectItem(item)
        ? 'direct_commission'
        : 'partner',
      affiliatePlatform: item.affiliatePlatform || 'Shopee',
      affiliateUrl: item.affiliateUrl || '',
      discountCoupon: item.discountCoupon || '',
      isApisAdapted: Boolean(item.isApisAdapted),
      apisAdaptationNote: item.apisAdaptationNote || '',
      curationEvidence: item.curationEvidence || '',
      adminCommissionNote: item.adminCommissionNote || '',
      affiliateLinkManuallyFixed: Boolean(item.affiliateLinkManuallyFixed),
    });
    setIsModalOpen(true);
  };

  const handleQuickStatusChange = (item: MarketplaceItem, nextStatus: MarketplaceProductStatus) => {
    if (!isAdmin || !onUpdateItem) return;
    onUpdateItem({ ...item, status: nextStatus });
    setToastMessage(`Status de "${item.title}" atualizado para ${nextStatus}.`);
  };

  const handleToggleAffiliateLinkFixed = (item: MarketplaceItem) => {
    if (!isAdmin || !onUpdateItem) return;
    const nextFixed = !item.affiliateLinkManuallyFixed;
    onUpdateItem({ ...item, affiliateLinkManuallyFixed: nextFixed });
    setToastMessage(
      nextFixed
        ? `Link de "${item.title}" marcado como corrigido manualmente.`
        : `Link de "${item.title}" marcado novamente para correção manual.`
    );
  };

  const handleSelectTemplateToPublish = (templateData: {
    title: string;
    category: MarketplaceCategory;
    priceBrl: string;
    originalPriceBrl?: string;
    unit: string;
    description: string;
    imageUrl: string;
    affiliatePlatform: AffiliatePlatform;
    affiliateUrl: string;
    discountCoupon?: string;
    condition: MarketplaceItem['condition'];
    deliveryOptions: MarketplaceItem['deliveryOptions'];
  }) => {
    if (!isAdmin) return;
    const isIntl = templateData.affiliatePlatform === 'Temu' || templateData.affiliatePlatform === 'AliExpress';
    setEditingItem(null);
    setFormData({
      ...BLANK_FORM,
      title: templateData.title,
      category: templateData.category,
      status: 'rascunho', // Sempre inicia como rascunho até admin preencher preço/data/link reais
      priceBrl: '',
      priceCheckedAt: '',
      unit: templateData.unit,
      sellerName: '',
      sellerCityState: '',
      shippingOrigin: isIntl ? 'internacional' : 'nacional',
      description: templateData.description,
      imageUrl: templateData.imageUrl,
      condition: templateData.condition || 'Novo',
      linkType: templateData.affiliatePlatform === 'Raizer' ? 'direct_commission' : 'affiliate',
      affiliatePlatform: templateData.affiliatePlatform,
      affiliateUrl: '',
      discountCoupon: '',
    });
    setIsModalOpen(true);
  };

  const handleSelectSavedLinkToPublish = (savedLink: SavedAffiliateLink) => {
    if (!isAdmin) return;
    const isIntl = savedLink.platform === 'Temu' || savedLink.platform === 'AliExpress';
    setEditingItem(null);
    setFormData({
      ...BLANK_FORM,
      title: savedLink.title,
      category: savedLink.category || 'caixas_equipamentos',
      status: 'rascunho',
      priceBrl: '',
      priceCheckedAt: '',
      unit: 'unidade',
      sellerName: '',
      shippingOrigin: isIntl ? 'internacional' : 'nacional',
      description: savedLink.notes || '',
      affiliatePlatform: savedLink.platform,
      affiliateUrl: savedLink.trackingUrl,
      discountCoupon: savedLink.coupon || '',
    });
    setIsModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, imageUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    if (!formData.title.trim()) {
      setToastMessage('Informe o título do produto.');
      return;
    }

    const parsedPrice = formData.priceBrl ? parseFloat(formData.priceBrl.replace(',', '.')) : undefined;
    const validPrice = typeof parsedPrice === 'number' && !Number.isNaN(parsedPrice) && parsedPrice > 0 ? parsedPrice : undefined;
    const parsedOriginal = formData.originalPriceBrl ? parseFloat(formData.originalPriceBrl.replace(',', '.')) : undefined;
    const validOriginal =
      typeof parsedOriginal === 'number' && !Number.isNaN(parsedOriginal) && parsedOriginal > 0
        ? parsedOriginal
        : undefined;

    if (formData.status === 'ativo' && SUSPENDED_MARKETPLACE_CATEGORIES.includes(formData.category)) {
      setToastMessage('Esta categoria está suspensa nesta etapa. Salve como Rascunho ou Oculto.');
      return;
    }

    // Sem bloqueios de validação para edição manual pelo admin (permite corrigir link, preço, data, vendedor, plataforma, categoria e status livremente)
    const isManualShopeeTemuEdit = Boolean(
      (editingItem && isManualShopeeOrTemuItem(editingItem)) ||
        formData.affiliatePlatform === 'Shopee' ||
        formData.affiliatePlatform === 'Temu'
    );

    if (!isManualShopeeTemuEdit && formData.status === 'ativo') {
      if (!isValidProductUrl(formData.affiliateUrl)) {
        setToastMessage('Para publicar como Ativo, informe uma URL real e válida do produto.');
        return;
      }
      if (!validPrice || !isValidIsoDate(formData.priceCheckedAt)) {
        setToastMessage('Para publicar como Ativo, informe o preço consultado e a data da consulta.');
        return;
      }
    }

    const urlChangedByAdmin = Boolean(
      editingItem &&
        formData.affiliateUrl.trim() &&
        formData.affiliateUrl.trim() !== (editingItem.affiliateUrl || '').trim()
    );
    const resolvedManualLinkFixed =
      formData.affiliateLinkManuallyFixed || (isManualShopeeTemuEdit && urlChangedByAdmin);

    const payload: Omit<MarketplaceItem, 'id' | 'createdAt'> = {
      title: formData.title.trim(),
      category: formData.category,
      status: formData.status,
      ...(validPrice ? { priceBrl: validPrice } : { priceBrl: undefined }),
      ...(isValidIsoDate(formData.priceCheckedAt) ? { priceCheckedAt: formData.priceCheckedAt.trim() } : { priceCheckedAt: undefined }),
      ...(validOriginal && isValidIsoDate(formData.originalPriceCheckedAt)
        ? {
            originalPriceBrl: validOriginal,
            originalPriceCheckedAt: formData.originalPriceCheckedAt.trim(),
          }
        : { originalPriceBrl: undefined, originalPriceCheckedAt: undefined }),
      unit: formData.unit.trim() || undefined,
      sellerName: formData.sellerName.trim(),
      sellerCityState: formData.sellerCityState.trim() || undefined,
      shippingOrigin: formData.shippingOrigin || undefined,
      estimatedDelivery: formData.estimatedDelivery.trim() || undefined,
      description: formData.description.trim(),
      imageUrl: formData.imageUrl.trim() || SAFE_STORE_FALLBACK_IMAGE,
      condition: formData.condition,
      isAffiliate: formData.linkType === 'affiliate',
      isDirectSellerCommission: formData.linkType === 'direct_commission',
      affiliatePlatform: formData.affiliatePlatform,
      affiliateUrl: formData.affiliateUrl.trim() || undefined,
      discountCoupon: formData.discountCoupon.trim() ? formData.discountCoupon.trim().toUpperCase() : undefined,
      isApisAdapted: formData.isApisAdapted,
      apisAdaptationNote: formData.isApisAdapted && formData.apisAdaptationNote.trim() ? formData.apisAdaptationNote.trim() : undefined,
      curationEvidence: formData.curationEvidence.trim() || undefined,
      adminCommissionNote: formData.adminCommissionNote.trim() || undefined,
      affiliateLinkManuallyFixed: resolvedManualLinkFixed,
      // Nunca inventar avaliação, contagem ou selo verificado
      rating: editingItem?.ratingVerified ? editingItem.rating : undefined,
      reviewCount: editingItem?.ratingVerified ? editingItem.reviewCount : undefined,
      ratingVerified: editingItem?.ratingVerified || false,
      verifiedSeller: undefined,
    };

    if (editingItem && onUpdateItem) {
      onUpdateItem({
        ...editingItem,
        ...payload,
      });
      setToastMessage(`Produto "${payload.title}" atualizado (${payload.status}).`);
    } else if (onAddItem) {
      onAddItem(payload);
      setToastMessage(`Produto "${payload.title}" salvo (${payload.status}).`);
    }

    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({ ...BLANK_FORM });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const copyToClipboard = (text: string, itemId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCouponId(itemId);
    setTimeout(() => setCopiedCouponId(null), 2500);
  };

  const scrollToTransparency = () => {
    const el = document.getElementById('transparencia-afiliados');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-emerald-950 text-amber-100 px-4 py-3 rounded-2xl shadow-2xl border border-amber-400 flex items-center space-x-3 max-w-md">
          <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
          <p className="text-xs font-semibold leading-snug">{toastMessage}</p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 hover:bg-emerald-900 text-amber-300 rounded-lg cursor-pointer"
            aria-label="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Painel Exclusivo do Administrador */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-emerald-950 text-amber-100 p-4 sm:p-5 rounded-3xl border-2 border-amber-500 shadow-lg space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-amber-400 text-emerald-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Painel do Administrador
                  </span>
                  <span className="text-xs text-amber-200 font-bold">
                    {publicEvaluated.length} ativos na vitrine • {pendingCount} em rascunho/ocultos
                  </span>
                </div>
                <p className="text-xs text-stone-300 mt-0.5">
                  Sessão admin ({currentUser?.email}). Produtos sem URL válida ou sem data de consulta de preço ficam fora da vitrine pública até revisão.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onAddItem && (
                <button
                  type="button"
                  onClick={handleOpenBlankAddModal}
                  className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Cadastrar Produto</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsAffiliateGuideOpen(true)}
                className="bg-stone-800 hover:bg-stone-700 text-amber-100 border border-amber-500/40 font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <BadgePercent className="w-4 h-4 text-amber-300" />
                <span>Guia de Afiliados</span>
              </button>

              {onRestoreDefaultCatalog && (
                <button
                  type="button"
                  onClick={() => {
                    onRestoreDefaultCatalog();
                    setToastMessage('Catálogo Raízer recarregado: itens com preço visível ativos e indisponíveis em rascunho.');
                  }}
                  className="bg-emerald-900 hover:bg-emerald-800 text-emerald-100 border border-emerald-600/60 font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                  <span>Sincronizar Raízer</span>
                </button>
              )}

              {onClearItems && items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="bg-rose-950/90 hover:bg-rose-900 text-rose-100 border border-rose-600/70 font-bold px-3 py-2 rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpar</span>
                </button>
              )}
            </div>
          </div>

          {/* Alternador de Visão Admin */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setAdminViewMode('storefront')}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                adminViewMode === 'storefront'
                  ? 'bg-white text-stone-950'
                  : 'bg-white/10 text-stone-200 hover:bg-white/20'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Vitrine Pública ({publicEvaluated.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminViewMode('maintenance')}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                adminViewMode === 'maintenance'
                  ? 'bg-amber-400 text-emerald-950'
                  : 'bg-white/10 text-amber-200 hover:bg-white/20'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Manutenção & Revisão ({evaluatedAll.length} itens • {pendingCount} pendências)</span>
            </button>
          </div>
        </div>
      )}

      {/* Modo Manutenção (Admin Only) */}
      {isAdmin && adminViewMode === 'maintenance' ? (
        <MarketplaceAdminMaintenance
          evaluatedItems={evaluatedAll}
          categoryLabels={CATEGORY_META}
          raizerAgreement={raizerAgreement}
          onSaveRaizerAgreement={handleSaveRaizerAgreement}
          duplicateMerges={RAIZER_MARKETPLACE_DUPLICATE_MERGES}
          onEditItem={handleOpenEditModal}
          onQuickStatusChange={handleQuickStatusChange}
          onToggleAffiliateLinkFixed={handleToggleAffiliateLinkFixed}
          onRequestDeleteItem={onDeleteItem ? (item) => setPendingDeleteItem(item) : undefined}
        />
      ) : (
        <>
          {/* Hero Factual da Vitrine (sem promessas sem evidência e sem favo hexagonal) */}
          <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-stone-900 text-white rounded-3xl p-5 sm:p-7 shadow-md border border-emerald-800/60">
            <div className="max-w-3xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center space-x-1.5 bg-amber-400/20 text-amber-200 px-3 py-1 rounded-full text-xs font-bold border border-amber-400/30">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                  <span>Vitrine de Indicações & Parceiros • Meliponário do Chef</span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold font-serif text-amber-100 tracking-tight">
                Plantas, Sementes, Equipamentos e Livros para Meliponicultura
              </h1>
              <p className="text-stone-200 text-xs sm:text-sm leading-relaxed">
                Indicações de mudas e sementes da Raízer e de itens em plataformas externas. Cada produto ativo exibe o preço na data em que foi consultado — valores, estoque, frete, prazo e pagamento são sempre definidos no site do vendedor.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={scrollToTransparency}
                  className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-amber-200 border border-white/20 px-3 py-1.5 rounded-xl font-semibold cursor-pointer transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>Como funcionam os links externos e a curadoria</span>
                </button>
                {syncStatus === 'loading' && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-1.5 text-[11px] text-emerald-100 bg-emerald-950/60 border border-emerald-700/60 px-2.5 py-1 rounded-xl"
                  >
                    <RotateCcw className="w-3 h-3 animate-spin text-amber-300" />
                    <span>Sincronizando catálogo...</span>
                  </span>
                )}
                {syncStatus === 'error' && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="inline-flex flex-wrap items-center gap-2 text-[11px] text-amber-100 bg-amber-950/80 border border-amber-400/50 px-3 py-1.5 rounded-xl"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      Não foi possível sincronizar o catálogo online agora ({syncError || 'exibindo catálogo local'}).
                    </span>
                    {onRetrySync && (
                      <button
                        type="button"
                        onClick={onRetrySync}
                        className="underline font-bold text-amber-200 hover:text-white cursor-pointer"
                      >
                        Tentar novamente
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Busca e Categorias (sem categorias vazias para usuário comum e sem contadores duplicados) */}
          {(publicEvaluated.length > 0 || isAdmin) && (
            <div className="bg-white dark:bg-stone-900 p-4 sm:p-5 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
              {/* Busca */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="marketplace-search"
                    className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center space-x-1.5"
                  >
                    <Search className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    <span>Buscar na Vitrine</span>
                  </label>
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
                    {filteredPublicItems.length}{' '}
                    {filteredPublicItems.length === 1 ? 'produto ativo' : 'produtos ativos'}
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    id="marketplace-search"
                    type="text"
                    placeholder="Buscar por nome do produto, vendedor ou plataforma..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-2xl text-xs sm:text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-100 flex items-center justify-center text-xs font-bold cursor-pointer"
                      aria-label="Limpar busca"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Categorias — 1 categoria principal por produto, soma exata = Todos */}
              {visibleCategoryKeys.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
                      <Filter className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                      <span>Categorias</span>
                    </div>
                    {selectedCategory !== 'all' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('all');
                          setPlantSubFilter('all');
                        }}
                        className="text-xs text-amber-800 dark:text-amber-300 font-bold underline cursor-pointer"
                      >
                        Ver todas
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setPlantSubFilter('all');
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        selectedCategory === 'all'
                          ? 'bg-emerald-950 text-amber-300 border-amber-400'
                          : 'bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Todos</span>
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-white/10">
                        {publicEvaluated.length}
                      </span>
                    </button>

                    {visibleCategoryKeys.map((catKey) => {
                      const meta = CATEGORY_META[catKey];
                      const Icon = meta.icon;
                      const count = categoryCounts[catKey] || 0;
                      const isSelected = selectedCategory === catKey;
                      const isSuspended = Boolean(meta.suspended);

                      return (
                        <button
                          key={catKey}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(catKey);
                            if (catKey !== 'plantas_sementes') setPlantSubFilter('all');
                          }}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-950 text-amber-300 border-amber-400'
                              : isSuspended
                              ? 'bg-stone-100 dark:bg-stone-800/60 text-stone-500 dark:text-stone-400 border-dashed border-stone-300 dark:border-stone-700'
                              : 'bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
                          }`}
                          title={meta.shortDesc}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{meta.label}</span>
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-white/10">
                            {count}
                          </span>
                          {isAdmin && isSuspended && (
                            <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300">
                              Oculta p/ público
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Filtro secundário (não infla totais) somente quando em Plantas & Sementes com itens ativos */}
                  {selectedCategory === 'plantas_sementes' && categoryCounts.plantas_sementes > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-100 dark:border-stone-800 text-xs">
                      <span className="text-stone-600 dark:text-stone-400 font-semibold mr-1">
                        Refinar plantas:
                      </span>
                      {(
                        [
                          { id: 'all', label: 'Todas' },
                          { id: 'sementes', label: 'Sementes' },
                          { id: 'arvores', label: 'Árvores' },
                          { id: 'arbustos', label: 'Arbustos' },
                          { id: 'trepadeiras', label: 'Trepadeiras' },
                          { id: 'frutiferas', label: 'Frutíferas' },
                          { id: 'ervas', label: 'Ervas' },
                        ] as const
                      ).map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setPlantSubFilter(chip.id)}
                          className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                            plantSubFilter === chip.id
                              ? 'bg-amber-200 text-amber-950 border-amber-400'
                              : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Lista de Produtos Públicos */}
          {filteredPublicItems.length === 0 ? (
            <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-10 text-center border border-stone-200 dark:border-stone-800 shadow-xs space-y-4 max-w-2xl mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 flex items-center justify-center mx-auto">
                <Store className="w-7 h-7" />
              </div>

              {publicEvaluated.length === 0 ? (
                <div className="space-y-2">
                  <h2 className="font-extrabold text-stone-900 dark:text-stone-100 text-lg font-serif">
                    Vitrine em revisão de links e preços
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-lg mx-auto">
                    Para manter transparência total, só exibimos produtos com link verificado, vendedor identificado e preço consultado com data registrada. Novos itens verificados aparecerão aqui conforme concluírmos a revisão do catálogo.
                  </p>
                  {isAdmin && (
                    <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAdminViewMode('maintenance')}
                        className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Abrir Manutenção & Revisão ({pendingCount} itens pendentes)</span>
                      </button>
                      {onAddItem && (
                        <button
                          type="button"
                          onClick={handleOpenBlankAddModal}
                          className="bg-emerald-900 hover:bg-emerald-800 text-amber-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Cadastrar Produto Verificado</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <h2 className="font-extrabold text-stone-900 dark:text-stone-100 text-base font-serif">
                    Nenhum produto encontrado para este filtro
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-stone-300">
                    {isAdmin && SUSPENDED_MARKETPLACE_CATEGORIES.includes(selectedCategory as MarketplaceCategory)
                      ? 'Esta categoria está suspensa na vitrine pública até haver enquadramento sanitário/legal e rotulagem definidos.'
                      : 'Tente limpar a busca ou selecionar outra categoria ativa.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setPlantSubFilter('all');
                      setSearchQuery('');
                    }}
                    className="bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-900 dark:text-stone-100 font-bold text-xs px-4 py-2 rounded-xl cursor-pointer border border-stone-300 dark:border-stone-700"
                  >
                    Mostrar todos os ativos ({publicEvaluated.length})
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPublicItems.map((item) => {
                const categoryInfo = CATEGORY_META[item.category];
                const CatIcon = categoryInfo.icon;
                const isFav = favorites.includes(item.id);
                const platformStyle = item.affiliatePlatform
                  ? PLATFORM_STYLES[item.affiliatePlatform]
                  : PLATFORM_STYLES.Outro;
                const checkedDateBr = formatIsoDateBr(item.priceCheckedAt);
                const verifiedDiscount = hasVerifiedDiscount(item);
                const discountPercent =
                  verifiedDiscount && item.originalPriceBrl && item.priceBrl
                    ? Math.round(((item.originalPriceBrl - item.priceBrl) / item.originalPriceBrl) * 100)
                    : 0;
                const isExpanded = Boolean(expandedCardIds[item.id]);
                const hasLongDesc = item.description.length > 140;
                const isInternational = item.shippingOrigin === 'internacional';
                const isRaizerDirect = isRaizerDirectItem(item);
                const actionLabel = getPlatformActionLabel(item.affiliatePlatform);
                const ecoAlert = getEcologicalRiskBadgeLabel(item.ecologicalRiskFlag);
                const disclosureText = isRaizerDirect
                  ? getRaizerDirectDisclosureText()
                  : item.isAffiliate
                  ? AFFILIATE_DISCLOSURE_TEXT
                  : PARTNER_LINK_DISCLOSURE_TEXT;

                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative"
                  >
                    {/* Admin Quick Controls */}
                    {isAdmin && (
                      <div className="absolute top-3 right-12 z-20 flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="w-8 h-8 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center hover:bg-amber-300 shadow-md cursor-pointer"
                          title="Editar produto (Admin)"
                          aria-label={`Editar ${item.title}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {onDeleteItem && (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteItem(item)}
                            className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 shadow-md cursor-pointer"
                            title="Excluir produto (Admin)"
                            aria-label={`Excluir ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Imagem + Badges Factuais */}
                    <div>
                      <div className="relative h-48 bg-stone-100 dark:bg-stone-800 overflow-hidden border-b border-stone-200 dark:border-stone-800">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                        />

                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[78%]">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border flex items-center gap-1 ${categoryInfo.color}`}
                          >
                            <CatIcon className="w-3 h-3 shrink-0" />
                            <span>{categoryInfo.label}</span>
                          </span>
                          {item.affiliatePlatform && (
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${platformStyle.badge}`}
                            >
                              {platformStyle.label}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.id)}
                          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 text-stone-700 hover:text-rose-600 flex items-center justify-center shadow-xs cursor-pointer"
                          title={isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                          aria-label={isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>

                        {verifiedDiscount && discountPercent > 0 && (
                          <div className="absolute bottom-2 left-3">
                            <span className="bg-rose-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                              <TrendingDown className="w-3 h-3" />
                              <span>-{discountPercent}%</span>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Corpo do Card */}
                      <div className="p-4 space-y-3">
                        {/* Preço + Data Obrigatória de Consulta */}
                        <div className="space-y-1">
                          {verifiedDiscount && item.originalPriceBrl && (
                            <span className="text-xs text-stone-500 dark:text-stone-400 line-through block">
                              Antes: R$ {item.originalPriceBrl.toFixed(2).replace('.', ',')} (em{' '}
                              {formatIsoDateBr(item.originalPriceCheckedAt)})
                            </span>
                          )}
                          <div className="flex items-baseline flex-wrap gap-x-1.5">
                            <span className="text-xl font-black text-stone-950 dark:text-amber-200 font-serif">
                              R$ {(item.priceBrl || 0).toFixed(2).replace('.', ',')}
                            </span>
                            {item.unit && (
                              <span className="text-xs text-stone-600 dark:text-stone-400 font-medium">
                                / {item.unit}
                              </span>
                            )}
                          </div>
                          {checkedDateBr ? (
                            <p className="text-[11px] text-stone-700 dark:text-stone-300 font-medium flex items-start gap-1 leading-snug">
                              <CalendarClock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                              <span>
                                Preço consultado em <strong>{checkedDateBr}</strong> —{' '}
                                {isRaizerDirect ? 'pode mudar no site da Raízer' : 'pode mudar na plataforma'}
                              </span>
                            </p>
                          ) : (
                            <p className="text-[11px] text-stone-600 dark:text-stone-400 font-medium leading-snug">
                              Preço sujeito a alteração na plataforma de destino.
                            </p>
                          )}
                        </div>

                        {/* Título completo + Nome científico (quando informado) */}
                        <div className="space-y-0.5">
                          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm leading-snug break-words">
                            <HighlightText text={item.title} highlight={searchQuery} />
                          </h3>
                          {item.scientificName && (
                            <p className="text-xs italic text-stone-600 dark:text-stone-400 font-serif">
                              <HighlightText text={item.scientificName} highlight={searchQuery} />
                            </p>
                          )}
                        </div>

                        {/* Informações complementares da Flora / Catálogo (somente leitura) */}
                        {(item.habit || item.floralResourceCatalogText || item.floweringCatalogText) && (
                          <div className="bg-lime-50/70 dark:bg-emerald-950/40 border border-lime-200 dark:border-emerald-800/80 rounded-xl p-2.5 text-[11px] text-stone-800 dark:text-stone-200 space-y-1 leading-snug">
                            {item.habit && (
                              <div>
                                <span className="font-bold text-emerald-950 dark:text-emerald-200">Porte:</span>{' '}
                                {item.habit}
                              </div>
                            )}
                            {item.floralResourceCatalogText && (
                              <div>
                                <span className="font-bold text-emerald-950 dark:text-emerald-200">Recurso floral:</span>{' '}
                                {item.floralResourceCatalogText}
                              </div>
                            )}
                            {item.floweringCatalogText && (
                              <div>
                                <span className="font-bold text-emerald-950 dark:text-emerald-200">Floração:</span>{' '}
                                {item.floweringCatalogText}{' '}
                                <span className="text-stone-500 dark:text-stone-400">(varia por região/clima)</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Alerta ecológico discreto (sem impedir a compra) */}
                        {ecoAlert && (
                          <div className={`border rounded-xl p-2 text-[11px] leading-snug space-y-0.5 ${ecoAlert.style}`}>
                            <div className="font-bold flex items-start gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{ecoAlert.label}</span>
                            </div>
                            {item.ecologicalRiskNote && (
                              <p className="text-[11px] opacity-90">{item.ecologicalRiskNote}</p>
                            )}
                          </div>
                        )}

                        {/* Descrição factual com "Ver mais" em vez de corte abrupto */}
                        <div className="space-y-1">
                          <p
                            className={`text-xs text-stone-700 dark:text-stone-300 leading-relaxed break-words ${
                              !isExpanded && hasLongDesc ? 'line-clamp-3' : ''
                            }`}
                          >
                            {item.description}
                          </p>
                          {hasLongDesc && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCardIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                              }
                              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
                            >
                              {isExpanded ? (
                                <>
                                  <span>Ver menos</span>
                                  <ChevronUp className="w-3 h-3" />
                                </>
                              ) : (
                                <>
                                  <span>Ver mais</span>
                                  <ChevronDown className="w-3 h-3" />
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {/* Ressalva factual se item de apicultura Apis adaptado para ASF */}
                        {item.isApisAdapted && (
                          <div className="bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700 rounded-xl p-2.5 text-[11px] leading-snug space-y-0.5">
                            <div className="font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>Item de apicultura (Apis) adaptado para ASF</span>
                            </div>
                            {item.apisAdaptationNote && <p>{item.apisAdaptationNote}</p>}
                          </div>
                        )}

                        {/* Evidência de curadoria somente se registrada pelo admin */}
                        {item.curationEvidence && (
                          <div className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 border border-emerald-300 dark:border-emerald-800 rounded-xl p-2 text-[11px] leading-snug">
                            <strong>Nota de curadoria:</strong> {item.curationEvidence}
                          </div>
                        )}

                        {/* Cupom verificável (apenas se preenchido) */}
                        {item.discountCoupon && (
                          <div className="bg-stone-100 dark:bg-stone-800 border border-dashed border-stone-400 dark:border-stone-600 p-2 rounded-xl flex items-center justify-between text-xs gap-2">
                            <span className="font-semibold text-stone-900 dark:text-stone-100 text-[11px]">
                              Cupom informado: <strong className="font-mono">{item.discountCoupon}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(item.discountCoupon!, item.id)}
                              className="bg-amber-300 hover:bg-amber-400 text-stone-950 px-2 py-0.5 rounded-md font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              {copiedCouponId === item.id ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copiar</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}

                        {/* Vendedor, Origem Única de Envio e Prazo Estimado (quando conhecido) */}
                        <div className="bg-stone-50 dark:bg-stone-800/70 p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-[11px] space-y-1.5 text-stone-800 dark:text-stone-200">
                          {item.sellerName && (
                            <div className="flex items-start gap-1.5">
                              <Store className="w-3.5 h-3.5 text-stone-500 dark:text-stone-400 shrink-0 mt-0.5" />
                              <span className="break-words">
                                Vendedor/Loja: <strong>{item.sellerName}</strong>
                              </span>
                            </div>
                          )}

                          {item.sellerCityState && (
                            <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
                              <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                              <span>{item.sellerCityState}</span>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.shippingOrigin === 'nacional' && (
                              <span className="inline-flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-100 border border-emerald-300 dark:border-emerald-700 px-2 py-0.5 rounded-md font-bold">
                                <Truck className="w-3 h-3" />
                                <span>Envio Nacional</span>
                              </span>
                            )}
                            {isInternational && (
                              <span className="inline-flex items-center gap-1 bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700 px-2 py-0.5 rounded-md font-bold">
                                <Globe className="w-3 h-3" />
                                <span>Envio Internacional</span>
                              </span>
                            )}
                            {item.estimatedDelivery && (
                              <span className="text-stone-700 dark:text-stone-300 font-medium">
                                Prazo estimado: {item.estimatedDelivery}
                              </span>
                            )}
                          </div>

                          {isRaizerDirect && (
                            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                              Frete, prazo, estoque e pagamento são definidos diretamente no site da Raízer.
                            </p>
                          )}

                          {isInternational && (
                            <p className="text-[11px] text-amber-950 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 rounded-lg px-2 py-1.5 leading-snug">
                              Compra internacional: prazo de entrega mais longo e sujeito a impostos/taxas de importação conforme regras vigentes.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Divulgação transparente visível ANTES do clique + Botões */}
                    <div className="p-4 pt-0 space-y-2.5">
                      <p className="text-[11px] text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 rounded-xl px-2.5 py-2 leading-snug">
                        {disclosureText}
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          className="px-3.5 py-2.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 font-bold rounded-xl text-xs transition-colors cursor-pointer border border-stone-200 dark:border-stone-700"
                        >
                          Detalhes
                        </button>

                        {item.affiliateUrl && (
                          <a
                            href={item.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className={`flex-1 ${platformStyle.btn} font-extrabold py-2.5 px-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 text-center`}
                          >
                            <span>{actionLabel}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Faixa Seja Parceiro — ao fim da vitrine, sem competir com os produtos */}
          <section
            aria-label="Seja Parceiro na vitrine do MelichefApp"
            className="bg-emerald-50 dark:bg-emerald-950/40 rounded-3xl p-5 sm:p-6 border border-emerald-200 dark:border-emerald-800/80 shadow-xs"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-sm sm:text-base font-extrabold text-emerald-950 dark:text-emerald-100 font-serif leading-snug">
                  {PARTNER_SUPPORT_HEADLINE}
                </p>
                <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                  {PARTNER_SUPPORT_DETAILS}
                </p>
              </div>

              <a
                href={PARTNER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={PARTNER_CTA_ARIA_LABEL}
                className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm px-5 py-3 min-h-[44px] rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                <PartnerWhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>{PARTNER_CTA_LABEL}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* Seção Dedicada de Transparência, Links de Parceiros e Curadoria */}
          <section
            id="transparencia-afiliados"
            className="bg-white dark:bg-stone-900 rounded-3xl p-5 sm:p-6 border border-stone-200 dark:border-stone-800 shadow-xs space-y-3"
          >
            <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-extrabold text-sm font-serif">
              <Info className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <h2>Transparência, Links de Parceiros e Curadoria</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
              <div className="bg-emerald-50/70 dark:bg-emerald-950/40 p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800 space-y-1">
                <h3 className="font-bold text-stone-900 dark:text-stone-100">
                  Plantas e Sementes — Raízer Plantas para Abelhas
                </h3>
                <p>
                  Os itens de Plantas e Sementes direcionam para a página do produto no site da <strong>Raízer Plantas para Abelhas</strong> (link de parceiro/afiliado). A compra é concluída diretamente no site do vendedor.
                </p>
              </div>

              <div className="bg-stone-50 dark:bg-stone-800/60 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-1">
                <h3 className="font-bold text-stone-900 dark:text-stone-100">
                  Plataformas externas
                </h3>
                <p>
                  Equipamentos, insumos, livros e acessórios direcionam para plataformas externas (como Shopee, Mercado Livre, Amazon, Temu e AliExpress) por meio de link de parceiro/afiliado. A compra é finalizada diretamente na plataforma de destino.
                </p>
              </div>

              <div className="bg-stone-50 dark:bg-stone-800/60 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-1">
                <h3 className="font-bold text-stone-900 dark:text-stone-100">Preços, estoque, frete, prazos e pagamento</h3>
                <p>
                  Cada produto publicado exibe o preço registrado na data da consulta informada. Como a compra é concluída diretamente no site da Raízer ou na loja externa, o <strong>preço final, estoque, frete, prazo de entrega e condições de pagamento</strong> são sempre definidos pelo vendedor no momento da compra.
                </p>
              </div>

              <div className="bg-stone-50 dark:bg-stone-800/60 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-1">
                <h3 className="font-bold text-stone-900 dark:text-stone-100">Critério de curadoria e categorias suspensas</h3>
                <p>
                  Não exibimos avaliações fictícias, selos de teste sem evidência ou alegações medicinais. Alertas ecológicos (espécies exóticas/invasoras ou risco tóxico) são exibidos de forma informativa. A vitrine não intermedia venda de enxames/matrizes, mel/derivados ou serviços de resgate nesta etapa.
                </p>
              </div>
            </div>

            {/* Chamada discreta para novos parceiros na seção de transparência/curadoria */}
            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed max-w-2xl">
                <span className="font-bold text-stone-900 dark:text-stone-100">
                  Parcerias para a vitrine:{' '}
                </span>
                {PARTNER_SUPPORT_HEADLINE} O contato é pelo WhatsApp (pediremos nome, cidade/UF, produtos e links/loja), sujeito à avaliação da administração.
              </div>
              <a
                href={PARTNER_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={PARTNER_CTA_ARIA_LABEL}
                className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 min-h-[44px] rounded-xl transition-colors shrink-0 cursor-pointer"
              >
                <PartnerWhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>{PARTNER_CTA_LABEL}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" aria-hidden="true" />
              </a>
            </div>
          </section>
        </>
      )}

      {/* Modal de Detalhes do Produto */}
      {viewingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setViewingItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header sem truncar título */}
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 dark:border-stone-800 p-4 sm:p-5 bg-stone-50 dark:bg-stone-900 shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                      CATEGORY_META[viewingItem.category]?.color || 'bg-stone-100 text-stone-900 border-stone-300'
                    }`}
                  >
                    {CATEGORY_META[viewingItem.category]?.label || viewingItem.category}
                  </span>
                  {viewingItem.affiliatePlatform && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                        PLATFORM_STYLES[viewingItem.affiliatePlatform]?.badge || 'bg-stone-100 text-stone-900 border-stone-300'
                      }`}
                    >
                      {PLATFORM_STYLES[viewingItem.affiliatePlatform]?.label || viewingItem.affiliatePlatform}
                    </span>
                  )}
                </div>
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base sm:text-lg font-serif leading-snug break-words">
                  {viewingItem.title}
                </h3>
                {viewingItem.scientificName && (
                  <p className="text-xs italic text-stone-600 dark:text-stone-400 font-serif">
                    {viewingItem.scientificName}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200 dark:hover:bg-stone-800 rounded-xl cursor-pointer shrink-0"
                aria-label="Fechar detalhes"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conteúdo do Modal */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
              <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800">
                <img
                  src={viewingItem.imageUrl}
                  alt={viewingItem.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                />
              </div>

              {/* Preço + Data de consulta + Vendedor */}
              <div className="bg-amber-50 dark:bg-stone-800/80 p-4 rounded-2xl border border-amber-200 dark:border-stone-700 space-y-2">
                {hasVerifiedDiscount(viewingItem) && viewingItem.originalPriceBrl && (
                  <span className="text-xs text-stone-500 dark:text-stone-400 line-through block">
                    Antes: R$ {viewingItem.originalPriceBrl.toFixed(2).replace('.', ',')} (em{' '}
                    {formatIsoDateBr(viewingItem.originalPriceCheckedAt)})
                  </span>
                )}
                <div className="flex items-baseline flex-wrap gap-2">
                  <span className="text-2xl font-black text-stone-950 dark:text-amber-200 font-serif">
                    {typeof viewingItem.priceBrl === 'number' && viewingItem.priceBrl > 0
                      ? `R$ ${viewingItem.priceBrl.toFixed(2).replace('.', ',')}`
                      : 'Preço pendente de consulta'}
                  </span>
                  {viewingItem.unit && (
                    <span className="text-xs text-stone-600 dark:text-stone-400 font-medium">
                      / {viewingItem.unit}
                    </span>
                  )}
                </div>

                {formatIsoDateBr(viewingItem.priceCheckedAt) ? (
                  <p className="text-xs text-stone-800 dark:text-stone-200 font-medium flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    <span>
                      Preço consultado em <strong>{formatIsoDateBr(viewingItem.priceCheckedAt)}</strong> —{' '}
                      {isRaizerDirectItem(viewingItem)
                        ? 'pode mudar no site da Raízer'
                        : 'pode mudar na plataforma'}
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-stone-600 dark:text-stone-400 font-medium">
                    Preço sujeito a alteração na plataforma de destino.
                  </p>
                )}

                <div className="pt-2 border-t border-amber-200/70 dark:border-stone-700 flex flex-wrap gap-x-4 gap-y-1 text-stone-700 dark:text-stone-300">
                  {viewingItem.sellerName && (
                    <span>
                      Vendedor/Loja: <strong className="text-stone-900 dark:text-stone-100">{viewingItem.sellerName}</strong>
                    </span>
                  )}
                  {viewingItem.sellerCityState && <span>Localidade: {viewingItem.sellerCityState}</span>}
                  {viewingItem.shippingOrigin && (
                    <span>
                      Envio:{' '}
                      <strong className="text-stone-900 dark:text-stone-100">
                        {viewingItem.shippingOrigin === 'nacional' ? 'Nacional' : 'Internacional'}
                      </strong>
                    </span>
                  )}
                  {viewingItem.estimatedDelivery && (
                    <span>Prazo estimado: {viewingItem.estimatedDelivery}</span>
                  )}
                </div>

                {isRaizerDirectItem(viewingItem) && (
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 pt-1">
                    Frete, prazo de entrega, disponibilidade em estoque e pagamento são definidos pela Raízer no site de destino.
                  </p>
                )}
              </div>

              {/* Dados complementares da Flora / Catálogo Raízer */}
              {(viewingItem.habit || viewingItem.floralResourceCatalogText || viewingItem.floweringCatalogText) && (
                <div className="bg-lime-50/70 dark:bg-emerald-950/40 border border-lime-200 dark:border-emerald-800 rounded-2xl p-3.5 space-y-1.5 text-stone-800 dark:text-stone-200 leading-relaxed">
                  <h4 className="font-bold text-emerald-950 dark:text-emerald-200 uppercase tracking-wider text-[11px]">
                    Informações Botânicas Complementares (Catálogo Raízer)
                  </h4>
                  {viewingItem.habit && (
                    <p>
                      <strong>Porte / Hábito:</strong> {viewingItem.habit}
                    </p>
                  )}
                  {viewingItem.floralResourceCatalogText && (
                    <p>
                      <strong>Recurso floral para abelhas:</strong> {viewingItem.floralResourceCatalogText}
                    </p>
                  )}
                  {viewingItem.floweringCatalogText && (
                    <p>
                      <strong>Floração informada no catálogo:</strong> {viewingItem.floweringCatalogText}{' '}
                      <span className="text-stone-600 dark:text-stone-400">(sujeita a variações conforme clima e região)</span>
                    </p>
                  )}
                </div>
              )}

              {/* Alerta ecológico discreto no modal (sem impedir a compra) */}
              {(() => {
                const modalEcoAlert = getEcologicalRiskBadgeLabel(viewingItem.ecologicalRiskFlag);
                if (!modalEcoAlert) return null;
                return (
                  <div className={`border rounded-2xl p-3.5 leading-relaxed flex items-start gap-2 ${modalEcoAlert.style}`}>
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="font-bold">{modalEcoAlert.label}</div>
                      {viewingItem.ecologicalRiskNote && <p>{viewingItem.ecologicalRiskNote}</p>}
                    </div>
                  </div>
                );
              })()}

              {/* Aviso de compra internacional */}
              {viewingItem.shippingOrigin === 'internacional' && (
                <div className="bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700 rounded-2xl p-3.5 leading-relaxed flex items-start gap-2">
                  <Globe className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Aviso de envio internacional:</strong> pedidos internacionais costumam ter prazo de entrega mais longo e podem estar sujeitos a impostos ou taxas de importação conforme regras vigentes na plataforma e na alfândega.
                  </div>
                </div>
              )}

              {/* Ressalva Apis adaptado */}
              {viewingItem.isApisAdapted && (
                <div className="bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700 rounded-2xl p-3.5 leading-relaxed flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Equipamento de apicultura (Apis) adaptado para abelhas sem ferrão:</strong>{' '}
                    {viewingItem.apisAdaptationNote ||
                      'Este item foi originalmente projetado para apicultura (Apis mellifera) e exige avaliação/adaptação antes do uso em colônias de abelhas sem ferrão.'}
                  </div>
                </div>
              )}

              {/* Evidência de curadoria registrada pelo admin */}
              {viewingItem.curationEvidence && (
                <div className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 border border-emerald-300 dark:border-emerald-700 rounded-2xl p-3.5 leading-relaxed">
                  <strong>Nota de curadoria registrada:</strong> {viewingItem.curationEvidence}
                </div>
              )}

              {/* Cupom se existir */}
              {viewingItem.discountCoupon && (
                <div className="bg-stone-100 dark:bg-stone-800 border border-dashed border-stone-400 dark:border-stone-600 p-3 rounded-2xl flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-stone-600 dark:text-stone-400 block">
                      Cupom informado (sujeito às regras da plataforma)
                    </span>
                    <span className="text-sm font-black text-stone-950 dark:text-stone-100 font-mono">
                      {viewingItem.discountCoupon}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(viewingItem.discountCoupon!, viewingItem.id)}
                    className="bg-amber-300 hover:bg-amber-400 text-stone-950 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCouponId === viewingItem.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCouponId === viewingItem.id ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              )}

              {/* Descrição completa */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-[11px]">
                  Descrição
                </h4>
                <p className="text-stone-700 dark:text-stone-200 leading-relaxed bg-stone-50 dark:bg-stone-800/70 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 whitespace-pre-line break-words">
                  {viewingItem.description}
                </p>
              </div>
            </div>

            {/* Rodapé do Modal com aviso neutro de link de parceiro/afiliado */}
            <div className="p-4 sm:p-5 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-2.5 shrink-0">
              <p className="text-[11px] text-stone-700 dark:text-stone-300 leading-snug">
                {PUBLIC_PARTNER_LINK_NOTICE}
              </p>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewingItem(null)}
                  className="bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 text-stone-900 dark:text-stone-100 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer"
                >
                  Voltar
                </button>

                {viewingItem.affiliateUrl && (
                  <a
                    href={viewingItem.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className={`flex-1 ${
                      (viewingItem.affiliatePlatform
                        ? PLATFORM_STYLES[viewingItem.affiliatePlatform]?.btn
                        : PLATFORM_STYLES.Outro.btn)
                    } font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 text-center`}
                  >
                    <span>{getPlatformActionLabel(viewingItem.affiliatePlatform)}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Guia de Afiliados (Admin Only) */}
      {isAdmin && (
        <AffiliateGuideModal
          isOpen={isAffiliateGuideOpen}
          onClose={() => setIsAffiliateGuideOpen(false)}
          onSelectTemplateToPublish={handleSelectTemplateToPublish}
          onSelectSavedLinkToPublish={handleSelectSavedLinkToPublish}
        />
      )}

      {/* Modal de Cadastro / Edição de Produto (Admin Only) */}
      {isModalOpen && isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 p-4 sm:p-5 bg-stone-50 dark:bg-stone-900 shrink-0">
              <div className="min-w-0 pr-2">
                <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base font-serif">
                  {editingItem ? 'Revisar / Editar Produto (Admin)' : 'Cadastrar Produto na Vitrine (Admin)'}
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  Apenas produtos com URL válida, preço consultado e data de consulta podem ficar ativos na vitrine pública.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingItem(null);
                }}
                className="p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-xl cursor-pointer"
                aria-label="Fechar formulário"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
              {/* Status e Tipo de Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 dark:bg-stone-800/60 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700">
                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Status de Publicação *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as MarketplaceProductStatus })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold"
                  >
                    <option value="rascunho">Rascunho (não público)</option>
                    <option value="ativo">Ativo (visível na vitrine pública)</option>
                    <option value="oculto">Oculto (arquivado)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Tipo de Link</label>
                  <select
                    value={formData.linkType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        linkType: e.target.value as ProductFormState['linkType'],
                      })
                    }
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold"
                  >
                    <option value="direct_commission">
                      Link Direto ao Vendedor — Comissão por Acordo (ex.: Raízer)
                    </option>
                    <option value="affiliate">Link de Afiliado em Plataforma (ex.: Shopee/Amazon)</option>
                    <option value="partner">Link Externo Parceiro (sem comissão)</option>
                  </select>
                </div>
              </div>

              {/* Plataforma + URL */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Plataforma / Vendedor *</label>
                  <select
                    value={formData.affiliatePlatform}
                    onChange={(e) => {
                      const plat = e.target.value as AffiliatePlatform;
                      setFormData({
                        ...formData,
                        affiliatePlatform: plat,
                        linkType: plat === 'Raizer' ? 'direct_commission' : formData.linkType,
                        shippingOrigin:
                          plat === 'Temu' || plat === 'AliExpress'
                            ? 'internacional'
                            : plat === 'Raizer' || plat === 'Mercado Livre'
                            ? 'nacional'
                            : formData.shippingOrigin,
                      });
                    }}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold"
                  >
                    {(['Shopee', 'Mercado Livre', 'Amazon', 'Temu', 'AliExpress', 'TikTok Shop', 'Raizer', 'Outro'] as AffiliatePlatform[]).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                    URL de Afiliado / Produto (https://...)
                  </label>
                  <input
                    type="text"
                    inputMode="url"
                    placeholder="https://s.shopee.com.br/..."
                    value={formData.affiliateUrl}
                    onChange={(e) => setFormData({ ...formData, affiliateUrl: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-mono"
                  />
                  {formData.affiliateUrl && !isValidProductUrl(formData.affiliateUrl) && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold mt-1">
                      Aviso: URL parece incompleta ou de busca genérica. Você ainda pode salvar normalmente e corrigir manualmente quando quiser.
                    </p>
                  )}
                  {(formData.affiliatePlatform === 'Shopee' || formData.affiliatePlatform === 'Temu') && (
                    <label className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-stone-700 dark:text-stone-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.affiliateLinkManuallyFixed}
                        onChange={(e) =>
                          setFormData({ ...formData, affiliateLinkManuallyFixed: e.target.checked })
                        }
                        className="rounded text-emerald-700"
                      />
                      <span>Link de afiliado já corrigido manualmente (remove o selo de pendência na Manutenção)</span>
                    </label>
                  )}
                </div>
              </div>

              {/* Título e Categoria Única Principal */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Título do Produto *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Nome claro e factual do produto"
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Categoria Principal *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as MarketplaceCategory })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  >
                    {ALL_MARKETPLACE_CATEGORIES.map((catKey) => (
                      <option key={catKey} value={catKey}>
                        {CATEGORY_META[catKey].label}
                        {CATEGORY_META[catKey].suspended ? ' (Suspensa)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preço Consultado + Data de Consulta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-amber-50/70 dark:bg-stone-800/60 p-3.5 rounded-2xl border border-amber-200 dark:border-stone-700">
                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Preço Consultado (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Ex: 49.90"
                    value={formData.priceBrl}
                    onChange={(e) => setFormData({ ...formData, priceBrl: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-stone-800 dark:text-stone-200">Data da Consulta</label>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, priceCheckedAt: getTodayIso() })}
                      className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 underline cursor-pointer"
                    >
                      Hoje
                    </button>
                  </div>
                  <input
                    type="date"
                    value={formData.priceCheckedAt}
                    onChange={(e) => setFormData({ ...formData, priceCheckedAt: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Unidade (opcional)</label>
                  <input
                    type="text"
                    placeholder="Ex: unidade, kit 5 mudas"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                {/* Preço anterior opcional e datado */}
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Preço Anterior Real (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Só se real e datado"
                    value={formData.originalPriceBrl}
                    onChange={(e) => setFormData({ ...formData, originalPriceBrl: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Data do Preço Anterior
                  </label>
                  <input
                    type="date"
                    value={formData.originalPriceCheckedAt}
                    onChange={(e) => setFormData({ ...formData, originalPriceCheckedAt: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Cupom Verificado (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Deixe vazio se não houver"
                    value={formData.discountCoupon}
                    onChange={(e) => setFormData({ ...formData, discountCoupon: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-mono"
                  />
                </div>
              </div>

              {/* Vendedor, Origem de Envio Única (Nacional OU Internacional) e Prazo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">Vendedor / Loja Real</label>
                  <input
                    type="text"
                    placeholder="Nome real da loja na plataforma"
                    value={formData.sellerName}
                    onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                    Cidade / UF do Vendedor (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Blumenau / SC"
                    value={formData.sellerCityState}
                    onChange={(e) => setFormData({ ...formData, sellerCityState: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                    Origem do Envio (escolha única) *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, shippingOrigin: 'nacional' })}
                      className={`py-2 px-3 rounded-xl font-bold border cursor-pointer ${
                        formData.shippingOrigin === 'nacional'
                          ? 'bg-emerald-900 text-amber-200 border-emerald-950'
                          : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-600'
                      }`}
                    >
                      Nacional
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, shippingOrigin: 'internacional' })}
                      className={`py-2 px-3 rounded-xl font-bold border cursor-pointer ${
                        formData.shippingOrigin === 'internacional'
                          ? 'bg-amber-700 text-white border-amber-800'
                          : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-600'
                      }`}
                    >
                      Internacional
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                    Prazo Estimado (opcional, quando conhecido)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 5 a 10 dias úteis (deixe vazio se desconhecido)"
                    value={formData.estimatedDelivery}
                    onChange={(e) => setFormData({ ...formData, estimatedDelivery: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>
              </div>

              {/* Precisão biológica: Apis adaptado para ASF + Critério de curadoria */}
              <div className="bg-stone-50 dark:bg-stone-800/60 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700 space-y-2.5">
                <label className="flex items-start gap-2 cursor-pointer font-bold text-stone-900 dark:text-stone-100">
                  <input
                    type="checkbox"
                    checked={formData.isApisAdapted}
                    onChange={(e) => setFormData({ ...formData, isApisAdapted: e.target.checked })}
                    className="mt-0.5 rounded text-amber-600"
                  />
                  <span>Item originalmente de apicultura (Apis) adaptado para abelhas sem ferrão (ASF)</span>
                </label>

                {formData.isApisAdapted && (
                  <input
                    type="text"
                    placeholder="Ressalva factual de uso em ASF (ex: verificar abertura/pureza/dimensão antes de usar)"
                    value={formData.apisAdaptationNote}
                    onChange={(e) => setFormData({ ...formData, apisAdaptationNote: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                )}

                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Critério / Evidência de Curadoria (opcional — só preencha se realmente avaliado)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Usado em testes de colheita de Jataí no meliponário em 12/2026"
                    value={formData.curationEvidence}
                    onChange={(e) => setFormData({ ...formData, curationEvidence: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-amber-900 dark:text-amber-300 mb-1">
                    Nota Interna de Comissão / Conferência (somente admin — nunca exibida ao público)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Comissão direta acordada com Raízer — conferir repasse mensal"
                    value={formData.adminCommissionNote}
                    onChange={(e) => setFormData({ ...formData, adminCommissionNote: e.target.value })}
                    className="w-full border border-amber-300 dark:border-amber-700 rounded-xl p-2 bg-amber-50/50 dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                </div>
              </div>

              {/* Descrição Factual */}
              <div>
                <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  placeholder="Descrição do produto..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-stone-300 dark:border-stone-600 rounded-xl p-2.5 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                />
              </div>

              {/* Imagem (sem presets de favo hexagonal) */}
              <div className="space-y-2">
                <label className="block font-bold text-stone-800 dark:text-stone-200">Foto do Produto</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="url"
                    placeholder="URL da foto (https://...)"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="flex-1 border border-stone-300 dark:border-stone-600 rounded-xl p-2 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />
                  <label className="bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-800 dark:text-stone-100 font-bold px-3 py-2 rounded-xl cursor-pointer flex items-center gap-1 border border-stone-300 dark:border-stone-600">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_STORE_IMAGES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                      className={`text-[11px] px-2 py-1 rounded-lg border cursor-pointer ${
                        formData.imageUrl === preset.url
                          ? 'bg-amber-100 text-amber-950 border-amber-400 font-bold'
                          : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rodapé do Formulário */}
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-2 sticky bottom-0 bg-white dark:bg-stone-900 py-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingItem(null);
                  }}
                  className="bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-800 dark:text-stone-100 font-bold py-2.5 px-4 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black py-2.5 px-5 rounded-xl cursor-pointer shadow-sm"
                >
                  {editingItem ? 'Salvar Revisão' : 'Salvar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmação de Exclusão Unitária (Admin Only) */}
      {isAdmin && pendingDeleteItem && onDeleteItem && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPendingDeleteItem(null)}
        >
          <div
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 font-serif">
                  Excluir produto?
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                  Deseja remover definitivamente <strong>"{pendingDeleteItem.title}"</strong>? Se preferir manter o registro para revisão futura, use a opção <strong>Ocultar</strong>.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setPendingDeleteItem(null)}
                className="px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-bold text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = pendingDeleteItem.id;
                  const title = pendingDeleteItem.title;
                  setPendingDeleteItem(null);
                  if (viewingItem?.id === id) setViewingItem(null);
                  onDeleteItem(id);
                  setToastMessage(`"${title}" removido.`);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmação de Limpar Catálogo (Admin Only) */}
      {isAdmin && confirmClearAll && onClearItems && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmClearAll(false)}
        >
          <div
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 font-serif">
              Limpar todos os itens da Loja?
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-300">
              Esta ação remove todos os produtos da vitrine. Prefira ocultar itens individualmente se quiser preservar histórico de revisão.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-bold text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmClearAll(false);
                  onClearItems();
                  setToastMessage('Catálogo da Loja limpo.');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
              >
                Confirmar Limpeza
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
