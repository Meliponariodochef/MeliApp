import React, { useState, useEffect, useMemo } from 'react';
import {
  Flower2,
  Calendar,
  BookOpen,
  Search,
  Plus,
  Filter,
  Trash2,
  Edit3,
  Check,
  AlertTriangle,
  MapPin,
  Globe,
  ExternalLink,
  Store,
  ShoppingBag,
  CheckCircle2,
  RotateCcw,
  X,
  ChevronRight,
  ClipboardCheck,
  ShieldAlert,
  Info,
} from 'lucide-react';
import { BiologicalReviewStatus, FloraItem, BeeSpecies } from '../types';
import { FloraSearchGroundingModal } from './FloraSearchGroundingModal';
import { RAIZER_PLANTS_CATALOG, resolvePlantExactImage, getRaizerIconBg } from '../data/raizerFloraData';
import { handleImageError } from '../utils/imageFallback';
import { FloraImage } from './FloraImage';
import { CerumenPotsIcon } from './AsfIcons';
import { FloraBiologicalReviewPanel } from './FloraBiologicalReviewPanel';
import { useAuth } from '../contexts/AuthContext';
import { auditAndDeduplicateFlora, EvaluatedFloraItem } from '../utils/floraAudit';
import { RAIZER_CATALOG_CONSULTED_AT_BR } from '../data/raizerFloraCatalogSources';

interface FloraCatalogViewProps {
  floraList: FloraItem[];
  speciesList: BeeSpecies[];
  onAddFlora?: (plant: Omit<FloraItem, 'id'>) => void;
  onUpdateFlora?: (plant: FloraItem) => void;
  onDeleteFlora?: (id: string) => void;
  onNavigateToMarketplace?: (plant?: { plantName: string; id?: string }) => void;
  onSyncRaizer?: () => void;
}

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTH_SHORTS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const GENERAL_SEASONAL_NOTES: Record<number, { season: string; note: string }> = {
  1: {
    season: 'Verão (Referência geral)',
    note: 'A época exata de floração varia conforme o bioma, latitude e chuvas locais. Monitore reservas de alimento nos potes de cerume.',
  },
  2: {
    season: 'Verão (Referência geral)',
    note: 'Acompanhe o fim das floradas de verão na sua região e observe o armazenamento de pólen (pão-de-abelha) antes do outono.',
  },
  3: {
    season: 'Transição Verão/Outono (Referência geral)',
    note: 'Mudança de fotoperíodo e temperatura varia por região; observe o fluxo de entrada de pólen e resina nas colmeias.',
  },
  4: {
    season: 'Outono (Referência geral)',
    note: 'No Sul/RS as temperaturas começam a cair; acompanhe colônias recém-divididas quanto à reserva alimentar.',
  },
  5: {
    season: 'Outono/Inverno (Referência geral)',
    note: 'Reduza intervenções invasivas em dias frios; priorize plantas nativas regionais de floração outonal/invernal com fonte local.',
  },
  6: {
    season: 'Inverno (Referência geral)',
    note: 'Evite abrir ninhos em dias frios (especialmente no Sul/RS) para proteger os discos de cria contra choque térmico.',
  },
  7: {
    season: 'Inverno (Referência geral)',
    note: 'A oferta floral varia muito entre Sul, Sudeste, Centro-Oeste e Nordeste; acompanhe o peso e reservas das caixas.',
  },
  8: {
    season: 'Fim de Inverno (Referência geral)',
    note: 'Início gradual de aquecimento em várias regiões; prepare o planejamento de plantio de espécies nativas regionais.',
  },
  9: {
    season: 'Primavera (Referência geral)',
    note: 'Retomada de floração em grande parte do Sul e Sudeste, variando por espécie e microclima.',
  },
  10: {
    season: 'Primavera (Referência geral)',
    note: 'Acompanhe o fortalecimento natural das colônias e a disponibilidade local de néctar, pólen e resina.',
  },
  11: {
    season: 'Primavera (Referência geral)',
    note: 'Monitore o espaço interno em caixas racionais (melgueiras) conforme o ritmo real da florada local.',
  },
  12: {
    season: 'Primavera/Verão (Referência geral)',
    note: 'Colha mel apenas de potes completamente operculados e dentro de boas práticas de higiene (sempre observando a reserva da colônia).',
  },
};

export const FloraCatalogView: React.FC<FloraCatalogViewProps> = ({
  floraList,
  onAddFlora,
  onUpdateFlora,
  onDeleteFlora,
  onNavigateToMarketplace,
  onSyncRaizer,
}) => {
  const { isAdmin } = useAuth();
  const canAddFlora = isAdmin && Boolean(onAddFlora);
  const canUpdateFlora = isAdmin && Boolean(onUpdateFlora);
  const canDeleteFlora = isAdmin && Boolean(onDeleteFlora);
  const canSyncRaizer = isAdmin && Boolean(onSyncRaizer);

  const [activeTab, setActiveTab] = useState<'catalogo' | 'calendario' | 'matriz' | 'raizer' | 'revisao'>('catalogo');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('todos');
  const [filterEcological, setFilterEcological] = useState<string>('todas');
  const [raizerFilterCategory, setRaizerFilterCategory] = useState<string>('todos');
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  // Image Lightbox Modal State
  const [selectedImageModal, setSelectedImageModal] = useState<{
    url: string;
    title: string;
    desc: string;
    raizerUrl?: string;
  } | null>(null);
  const [importedRaizerId, setImportedRaizerId] = useState<string | null>(null);

  // Grounding Modal State
  const [isGroundingModalOpen, setIsGroundingModalOpen] = useState(false);
  const [groundingSearchQuery, setGroundingSearchQuery] = useState('');
  const [groundingSearchType, setGroundingSearchType] = useState<'all' | 'care' | 'photos' | 'pasto'>('all');

  // Admin Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlant, setEditingPlant] = useState<FloraItem | null>(null);

  // Audit & non-destructively deduplicate the active flora catalog
  const floraAudit = useMemo(() => auditAndDeduplicateFlora(floraList), [floraList]);

  // Also audit & deduplicate RAIZER_PLANTS_CATALOG for Tab 4 so no unsourced CBD/medicinal/permanent claims leak
  const auditedRaizerCatalog = useMemo(() => {
    const asFloraItems: FloraItem[] = RAIZER_PLANTS_CATALOG.map((p) => ({
      id: p.id,
      plantName: p.plantName,
      scientificName: p.scientificName,
      bloomingMonths: p.bloomingMonths,
      valueType: p.valueType,
      attractiveForSpecies: p.attractiveForSpecies,
      region: p.region,
      description: p.description,
      iconBg: p.iconBg || getRaizerIconBg(p.valueType),
      imageUrl: p.imageUrl,
      raizerUrl: p.raizerUrl,
      approxPrice: p.approxPrice,
      plantCategory: p.category,
      verifiedInRaizer: p.verifiedInRaizer,
    }));
    return auditAndDeduplicateFlora(asFloraItems);
  }, []);

  // Visible unique plants for non-admin vs admin
  const visibleFlora = useMemo(() => {
    if (isAdmin) return floraAudit.deduplicatedItems;
    return floraAudit.deduplicatedItems.filter((f) => f.reviewStatus !== 'oculto_ate_verificar');
  }, [floraAudit.deduplicatedItems, isAdmin]);

  // Global ESC key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedImageModal) setSelectedImageModal(null);
        if (isGroundingModalOpen) setIsGroundingModalOpen(false);
        if (isModalOpen) {
          setIsModalOpen(false);
          setEditingPlant(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageModal, isGroundingModalOpen, isModalOpen]);

  // Ensure non-admin cannot stay on 'revisao' tab if role changes
  useEffect(() => {
    if (!isAdmin && activeTab === 'revisao') {
      setActiveTab('catalogo');
    }
  }, [isAdmin, activeTab]);

  const handleOpenGroundingSearch = (initialTerm?: string, searchType: 'all' | 'care' | 'photos' | 'pasto' = 'all') => {
    setGroundingSearchQuery(initialTerm || '');
    setGroundingSearchType(searchType);
    setIsGroundingModalOpen(true);
  };

  const [formData, setFormData] = useState<Omit<FloraItem, 'id'>>({
    plantName: '',
    scientificName: '',
    bloomingMonths: [],
    valueType: 'Néctar & Pólen',
    attractiveForSpecies: ['Jataí', 'Mandaçaia'],
    region: 'Distribuição a verificar',
    description: '',
    iconBg: 'bg-amber-100 text-amber-800',
    imageUrl: '',
    raizerUrl: '',
    approxPrice: '',
    plantCategory: 'arbusto',
    verifiedInRaizer: false,
    reviewStatus: 'a_verificar',
    phenologyStatus: 'a_verificar',
    phenologySource: '',
    phenologyReferenceRegion: '',
    distributionStatus: 'a_verificar',
    distributionSource: '',
    suitableForRS: 'a_verificar',
    taxonomyStatus: 'a_verificar',
    taxonomySource: '',
    originStatus: 'a_verificar',
    ecologicalRiskFlag: null,
    ecologicalRiskNote: '',
  });

  // Shared search/resource/ecological filter
  const matchesFilters = (f: EvaluatedFloraItem) => {
    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      f.cleanPlantName.toLowerCase().includes(q) ||
      f.cleanScientificName.toLowerCase().includes(q) ||
      f.cleanDescription.toLowerCase().includes(q) ||
      f.attractiveForSpecies.some((s) => s.toLowerCase().includes(q));

    const matchType = filterType === 'todos' || f.valueType === filterType;

    let matchEco = true;
    if (filterEcological === 'fenologia_verificada') {
      matchEco = f.phenologyStatus === 'verificado';
    } else if (filterEcological === 'fenologia_pendente') {
      matchEco = f.phenologyStatus !== 'verificado';
    } else if (filterEcological === 'alerta_ecologico') {
      matchEco = Boolean(f.ecologicalRiskFlag);
    } else if (filterEcological === 'exotica_invasora_toxica') {
      matchEco = f.ecologicalRiskFlag === 'exotica_invasora' || f.ecologicalRiskFlag === 'toxica_verificar';
    } else if (filterEcological === 'rs_verificado') {
      matchEco = f.suitableForRS === 'sim';
    }

    return matchQuery && matchType && matchEco;
  };

  // Filtered unique plants for Catalog & Matrix
  const filteredFloraAll = useMemo(() => {
    return visibleFlora.filter(matchesFilters).sort((a, b) => a.cleanPlantName.localeCompare(b.cleanPlantName));
  }, [visibleFlora, searchQuery, filterType, filterEcological]);

  // Filtered plants with VERIFIED phenology for Selected Month (never defaults unsourced plants to December)
  const filteredFloraForMonth = useMemo(() => {
    return visibleFlora
      .filter((f) => f.verifiedBloomingMonths.includes(selectedMonth) && matchesFilters(f))
      .sort((a, b) => a.cleanPlantName.localeCompare(b.cleanPlantName));
  }, [visibleFlora, selectedMonth, searchQuery, filterType, filterEcological]);

  const handleOpenAdd = () => {
    if (!canAddFlora) return;
    setEditingPlant(null);
    setFormData({
      plantName: '',
      scientificName: '',
      bloomingMonths: [],
      valueType: 'Néctar & Pólen',
      attractiveForSpecies: ['Jataí', 'Mandaçaia'],
      region: 'Distribuição a verificar',
      description: '',
      iconBg: 'bg-amber-100 text-amber-800',
      imageUrl: '',
      raizerUrl: '',
      approxPrice: '',
      plantCategory: 'arbusto',
      verifiedInRaizer: false,
      reviewStatus: 'a_verificar',
      phenologyStatus: 'a_verificar',
      phenologySource: '',
      phenologyReferenceRegion: '',
      distributionStatus: 'a_verificar',
      distributionSource: '',
      suitableForRS: 'a_verificar',
      taxonomyStatus: 'a_verificar',
      taxonomySource: '',
      originStatus: 'a_verificar',
      ecologicalRiskFlag: null,
      ecologicalRiskNote: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (plant: FloraItem) => {
    if (!canUpdateFlora) return;
    const rawOriginal = floraList.find((f) => f.id === plant.id) || plant;
    const evaluated = floraAudit.deduplicatedItems.find((f) => f.id === plant.id);
    setEditingPlant(rawOriginal);
    setFormData({
      plantName: evaluated?.cleanPlantName || plant.plantName,
      scientificName: evaluated?.cleanScientificName || plant.scientificName,
      bloomingMonths:
        evaluated?.phenologyStatus === 'verificado'
          ? evaluated.verifiedBloomingMonths
          : rawOriginal.phenologyStatus === 'verificado'
          ? rawOriginal.bloomingMonths
          : [],
      valueType: evaluated?.valueType || rawOriginal.valueType,
      attractiveForSpecies: rawOriginal.attractiveForSpecies,
      region:
        evaluated?.distributionStatus === 'verificado'
          ? evaluated.displayRegion
          : rawOriginal.distributionStatus === 'verificado'
          ? rawOriginal.region
          : 'Distribuição: a verificar',
      description: evaluated?.cleanDescription || plant.description,
      iconBg: rawOriginal.iconBg,
      imageUrl: rawOriginal.imageUrl || '',
      raizerUrl: evaluated?.raizerUrl || rawOriginal.raizerUrl || '',
      approxPrice: rawOriginal.approxPrice || '',
      plantCategory: rawOriginal.plantCategory || 'arbusto',
      verifiedInRaizer: rawOriginal.verifiedInRaizer || false,
      reviewStatus: evaluated?.reviewStatus || rawOriginal.reviewStatus || 'a_verificar',
      phenologyStatus: evaluated?.phenologyStatus || rawOriginal.phenologyStatus || 'a_verificar',
      phenologySource: evaluated?.phenologySource || rawOriginal.phenologySource || '',
      phenologyReferenceRegion: evaluated?.phenologyReferenceRegion || rawOriginal.phenologyReferenceRegion || '',
      distributionStatus: evaluated?.distributionStatus || rawOriginal.distributionStatus || 'a_verificar',
      distributionSource: evaluated?.distributionSource || rawOriginal.distributionSource || '',
      suitableForRS: evaluated?.suitableForRS || rawOriginal.suitableForRS || 'a_verificar',
      taxonomyStatus: evaluated?.taxonomyStatus || rawOriginal.taxonomyStatus || 'a_verificar',
      taxonomySource: evaluated?.taxonomySource || rawOriginal.taxonomySource || '',
      originStatus: evaluated?.originStatus || rawOriginal.originStatus || 'a_verificar',
      ecologicalRiskFlag: evaluated?.ecologicalRiskFlag ?? rawOriginal.ecologicalRiskFlag ?? null,
      ecologicalRiskNote: evaluated?.ecologicalRiskNote || rawOriginal.ecologicalRiskNote || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !formData.plantName) return;

    // Enforce source integrity: phenologyStatus can only be 'verificado' if source, reference region, and months exist
    const validPhenology =
      formData.phenologyStatus === 'verificado' &&
      Boolean(formData.phenologySource?.trim()) &&
      Boolean(formData.phenologyReferenceRegion?.trim()) &&
      formData.bloomingMonths.length > 0;

    const validDistribution =
      formData.distributionStatus === 'verificado' &&
      Boolean(formData.distributionSource?.trim()) &&
      Boolean(formData.region.trim()) &&
      !/todo o brasil/i.test(formData.region);

    const payload: Omit<FloraItem, 'id'> = {
      ...formData,
      phenologyStatus: validPhenology ? 'verificado' : formData.phenologyStatus === 'oculto_ate_verificar' ? 'oculto_ate_verificar' : 'a_verificar',
      distributionStatus: validDistribution ? 'verificado' : 'a_verificar',
      region: validDistribution ? formData.region.trim() : 'Distribuição a verificar',
    };

    if (editingPlant && canUpdateFlora && onUpdateFlora) {
      onUpdateFlora({
        ...editingPlant,
        ...payload,
      });
    } else if (canAddFlora && onAddFlora) {
      onAddFlora(payload);
    }
    setIsModalOpen(false);
    setEditingPlant(null);
  };

  const toggleMonthInForm = (mNum: number) => {
    if (formData.bloomingMonths.includes(mNum)) {
      setFormData({
        ...formData,
        bloomingMonths: formData.bloomingMonths.filter((m) => m !== mNum),
      });
    } else {
      setFormData({
        ...formData,
        bloomingMonths: [...formData.bloomingMonths, mNum].sort((a, b) => a - b),
      });
    }
  };

  const renderFloraCard = (flora: EvaluatedFloraItem) => {
    const isOutdatedUnsplash = Boolean(flora.imageUrl && flora.imageUrl.includes('images.unsplash.com'));
    const exactMatch =
      !flora.imageUrl || isOutdatedUnsplash
        ? resolvePlantExactImage(flora.cleanPlantName, flora.cleanScientificName)
        : null;
    const displayImage =
      !isOutdatedUnsplash && flora.imageUrl ? flora.imageUrl : exactMatch?.imageUrl || flora.imageUrl;
    const fallbackImg =
      exactMatch?.imageUrl && exactMatch.imageUrl !== displayImage ? exactMatch.imageUrl : undefined;
    const raizerBuyUrl = flora.raizerUrl || exactMatch?.raizerUrl || 'https://www.raizerplantasparaabelhas.com.br';

    return (
      <div
        key={flora.id}
        className={`bg-white dark:bg-stone-900 rounded-3xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group ${
          flora.ecologicalRiskFlag === 'toxica_verificar' || flora.ecologicalRiskFlag === 'exotica_invasora'
            ? 'border-rose-300 dark:border-rose-800'
            : 'border-stone-200 dark:border-stone-800 hover:border-amber-400'
        }`}
      >
        <FloraImage
          src={displayImage}
          fallbackSrc={fallbackImg}
          alt={flora.cleanPlantName}
          plantName={flora.cleanPlantName}
          scientificName={flora.cleanScientificName}
          category={flora.plantCategory}
          valueType={flora.valueType}
          iconBg={flora.iconBg}
          aspectRatioClass="aspect-16/9"
          onClick={() => {
            if (displayImage) {
              setSelectedImageModal({
                url: displayImage,
                title: flora.cleanPlantName,
                desc: flora.cleanDescription,
                raizerUrl: raizerBuyUrl,
              });
            }
          }}
        />

        <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
          <div className="space-y-2.5">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif leading-tight">
                  {flora.cleanPlantName}
                </h3>
                <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                  <p className="text-xs text-stone-500 dark:text-stone-400 italic font-mono">
                    {flora.cleanScientificName}
                  </p>
                  {flora.taxonomyStatus !== 'verificado' && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                      Taxonomia a verificar
                    </span>
                  )}
                </div>
              </div>
              {!displayImage && (
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 ${flora.iconBg}`}>
                  {flora.valueType}
                </span>
              )}
            </div>

            {/* Ecological Risk / Exotic Alert */}
            {flora.ecologicalRiskFlag && (
              <div
                className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${
                  flora.ecologicalRiskFlag === 'toxica_verificar' || flora.ecologicalRiskFlag === 'exotica_invasora'
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-200'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
                }`}
              >
                {flora.ecologicalRiskFlag === 'toxica_verificar' || flora.ecologicalRiskFlag === 'exotica_invasora' ? (
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                )}
                <span className="leading-snug font-medium">
                  {flora.ecologicalRiskFlag === 'toxica_verificar'
                    ? 'Risco tóxico a verificar: '
                    : flora.ecologicalRiskFlag === 'exotica_invasora'
                    ? 'Exótica / potencial invasor (verificar I3N): '
                    : 'Espécie exótica: '}
                  {flora.ecologicalRiskNote}
                </span>
              </div>
            )}

            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed line-clamp-3">
              {flora.cleanDescription}
            </p>

            {/* Distribution, Habit, Cultivation & Floral Resource */}
            <div className="bg-stone-50 dark:bg-stone-800/70 p-3 rounded-xl border border-stone-200 dark:border-stone-700/80 text-xs space-y-2">
              {flora.habit && (
                <div className="flex items-start justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-stone-500 dark:text-stone-400 shrink-0">Porte / Hábito:</span>
                  <span className="text-right font-semibold text-stone-800 dark:text-stone-200">
                    {flora.habit}
                    {flora.originStatus === 'nativa' && (
                      <span className="ml-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        • Nativa
                      </span>
                    )}
                    {flora.originStatus === 'exotica' && (
                      <span className="ml-1.5 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                        • Exótica
                      </span>
                    )}
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-2 text-stone-600 dark:text-stone-300">
                <span className="flex items-center space-x-1 font-semibold text-stone-500 dark:text-stone-400 shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  <span>{flora.distributionStatus === 'verificado' ? 'Ocorrência:' : 'Distribuição:'}</span>
                </span>
                <strong
                  className={`text-right ${
                    flora.distributionStatus === 'verificado'
                      ? 'text-stone-900 dark:text-stone-100'
                      : 'text-amber-900 dark:text-amber-300 font-medium italic'
                  }`}
                >
                  {flora.displayRegion}
                </strong>
              </div>

              {flora.cultivationIndication && (
                <div className="text-[11px] text-stone-600 dark:text-stone-300 bg-white/70 dark:bg-stone-900/50 rounded-lg px-2 py-1.5 border border-stone-200/80 dark:border-stone-700/70 leading-snug">
                  <span className="font-semibold text-stone-500 dark:text-stone-400">Indicação do catálogo: </span>
                  <span>{flora.cultivationIndication}</span>
                </div>
              )}

              <div className="flex items-start justify-between gap-2 text-[11px]">
                <span className="font-semibold text-stone-500 dark:text-stone-400 shrink-0">Recurso floral:</span>
                <span className="text-right text-stone-700 dark:text-stone-300">
                  <strong>{flora.floralResourceCatalogText || flora.valueType}</strong>
                  {!flora.resourceSource && (
                    <span className="text-stone-500 italic"> (a verificar)</span>
                  )}
                </span>
              </div>

              {flora.beeVisitorsCatalog ? (
                <div className="text-[11px] text-stone-600 dark:text-stone-300 leading-snug">
                  <span className="font-semibold text-stone-500 dark:text-stone-400">Visitantes: </span>
                  <span>{flora.beeVisitorsCatalog}</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-stone-500 dark:text-stone-400 text-[11px] font-semibold block">
                    Espécies visitantes (referência geral — a verificar):
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {flora.attractiveForSpecies.map((sp) => (
                      <span
                        key={sp}
                        className="bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200 font-semibold text-[10px] px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800 inline-flex items-center gap-1"
                      >
                        <CerumenPotsIcon className="w-2.5 h-2.5 text-amber-700 dark:text-amber-400" />
                        <span>{sp}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Honest Phenology Block */}
            <div className="pt-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Floração:
                </span>
                {flora.floweringCatalogText && flora.phenologyStatus === 'verificado' && (
                  <span className="text-[11px] font-bold text-amber-900 dark:text-amber-300 text-right">
                    {flora.floweringCatalogText}
                  </span>
                )}
              </div>

              {flora.phenologyStatus === 'verificado' && flora.verifiedBloomingMonths.length > 0 ? (
                <div className="space-y-1">
                  <div className="flex flex-wrap gap-1">
                    {MONTH_SHORTS.map((mShort, idx) => {
                      const mNum = idx + 1;
                      const isBlooming = flora.verifiedBloomingMonths.includes(mNum);
                      return (
                        <span
                          key={mShort}
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                            isBlooming
                              ? 'bg-amber-600 text-white font-extrabold'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                          }`}
                        >
                          {mShort}
                        </span>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-snug">
                    {flora.floweringIsConditional
                      ? 'Período condicional informado no catálogo — varia conforme clima, solo, altitude e cultivo.'
                      : 'Meses de referência (Hemisfério Sul) — a floração varia conforme região, clima e ano.'}
                  </p>
                </div>
              ) : (
                <div className="text-[11px] bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 border border-amber-200 dark:border-amber-800 rounded-xl px-2.5 py-1.5 flex items-start gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                  <span>
                    <strong>Floração: a verificar</strong>
                    {flora.floweringCatalogText
                      ? ` (catálogo informa "${flora.floweringCatalogText}", sem meses específicos — fora do filtro mensal)`
                      : ' (não informada no catálogo — fora do filtro mensal)'}
                  </span>
                </div>
              )}

              {/* Discreet Source Attribution */}
              {flora.sourceName && (
                <div className="flex items-center justify-between gap-2 pt-1 text-[10px] text-stone-500 dark:text-stone-400">
                  {flora.raizerUrl ? (
                    <a
                      href={flora.raizerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${flora.sourceName} — consulta em ${RAIZER_CATALOG_CONSULTED_AT_BR}`}
                      className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:underline"
                    >
                      <span>Fonte: Catálogo Raízer</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ) : (
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      Fonte: {flora.sourceName}
                    </span>
                  )}
                  <span className="text-stone-400 dark:text-stone-500">
                    Consulta: {RAIZER_CATALOG_CONSULTED_AT_BR}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Actions footer */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={() => {
                if (onNavigateToMarketplace) {
                  onNavigateToMarketplace({ plantName: flora.cleanPlantName, id: flora.id });
                }
              }}
              className="text-xs font-bold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 border border-emerald-300 dark:border-emerald-800 px-3 py-1.5 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
              title={`Consultar disponibilidade de ${flora.cleanPlantName} na Loja`}
            >
              <Store className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Ver na Loja</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {(canUpdateFlora || canDeleteFlora) && (
              <div className="flex items-center space-x-1 ml-auto">
                {canUpdateFlora && (
                  <button
                    onClick={() => handleOpenEdit(flora)}
                    className="p-1.5 text-stone-400 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-lg transition-colors cursor-pointer"
                    title="Editar Planta e Fontes (Admin)"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
                {canDeleteFlora && onDeleteFlora && (
                  <button
                    onClick={() => onDeleteFlora(flora.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                    title="Excluir Planta (Admin)"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="flora-catalog-root">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 dark:text-stone-100 flex items-center gap-2 flex-wrap">
            <Flower2 className="w-6 h-6 text-amber-600 shrink-0" />
            <span>Flora Meliponófila & Pasto Floral</span>
            <span className="text-xs font-sans font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
              {visibleFlora.length} espécies únicas
            </span>
          </h1>
          <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
            Catálogo botânico deduplicado para planejamento de pasto de abelhas sem ferrão, com separação rigorosa entre dados com fonte primária e itens marcados como <strong>a verificar</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSyncRaizer && onSyncRaizer && (
            <button
              onClick={() => {
                onSyncRaizer();
                setSyncFeedback('Catálogo de referência Raízer sincronizado (auditoria e deduplicação aplicadas automaticamente).');
                setTimeout(() => setSyncFeedback(null), 5000);
              }}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-1.5 shadow-2xs transition-all whitespace-nowrap cursor-pointer"
              title="Restaurar registros base do catálogo Raízer (Admin)"
            >
              <RotateCcw className="w-4 h-4 text-emerald-700" />
              <span>Sincronizar Base Raízer</span>
            </button>
          )}

          <button
            onClick={() => handleOpenGroundingSearch()}
            className="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-500/50 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            <Globe className="w-4 h-4 text-emerald-300" />
            <span>Pesquisa Grounded Google</span>
          </button>

          {canAddFlora && (
            <button
              onClick={handleOpenAdd}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-sm transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Planta (Admin)</span>
            </button>
          )}
        </div>
      </div>

      {/* Scientific Honesty & Trusted Source Banner */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-2xl p-4 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">
            Fonte Botânica Registrada: Catálogo Raízer — Plantas para Abelhas (consulta em {RAIZER_CATALOG_CONSULTED_AT_BR})
          </p>
          <p className="leading-relaxed">
            <strong>{floraAudit.stats.phenologyVerifiedCount} de {floraAudit.stats.totalUnique} espécies únicas</strong> entram no Calendário por Mês com época de floração informada pelo <strong>Catálogo Raízer</strong> (lembrando que a floração varia conforme região, clima e ano). As demais {floraAudit.stats.phenologyPendingCount} permanecem fora do filtro mensal como <strong>"Floração: a verificar"</strong>. Ocorrência natural só é exibida quando informada pelo catálogo ({floraAudit.stats.distributionVerifiedCount} espécies); nos demais casos, orientações de plantio aparecem separadas como <strong>"Indicação do catálogo"</strong> e a distribuição natural segue como <strong>"a verificar"</strong>. Duplicidades foram consolidadas ({floraAudit.stats.duplicatesMergedCount} registros repetidos unidos), alertas ecológicos foram mantidos e menções medicinais/CBD não são exibidas como fato de saúde.
          </p>
        </div>
      </div>

      {syncFeedback && (
        <div className="bg-emerald-700 text-white px-5 py-3 rounded-2xl shadow-md flex items-center justify-between text-sm font-medium">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-200" />
            <span>{syncFeedback}</span>
          </div>
          <button onClick={() => setSyncFeedback(null)} className="text-white/80 hover:text-white p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 dark:border-stone-800 pb-2">
        <button
          id="tab-flora-catalogo"
          onClick={() => setActiveTab('catalogo')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'catalogo'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Catálogo Botânico ({filteredFloraAll.length})</span>
        </button>

        <button
          id="tab-flora-calendario"
          onClick={() => setActiveTab('calendario')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'calendario'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Calendário por Mês ({floraAudit.stats.phenologyVerifiedCount} c/ fonte)</span>
        </button>

        <button
          id="tab-flora-matriz"
          onClick={() => setActiveTab('matriz')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'matriz'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800'
          }`}
        >
          <Flower2 className="w-4 h-4" />
          <span>Matriz Anual ({filteredFloraAll.length})</span>
        </button>

        <button
          id="tab-flora-raizer"
          onClick={() => setActiveTab('raizer')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'raizer'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/80 border border-emerald-300 dark:border-emerald-800'
          }`}
        >
          <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Referência Viveiro Raízer ({auditedRaizerCatalog.stats.totalUnique})</span>
        </button>

        {isAdmin && (
          <button
            id="tab-flora-revisao-admin"
            onClick={() => setActiveTab('revisao')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeTab === 'revisao'
                ? 'bg-rose-700 text-white shadow-sm'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 hover:bg-rose-100 border border-rose-300 dark:border-rose-800'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Revisão Biológica (Admin)</span>
          </button>
        )}
      </div>

      {/* Global Search and Filters (hidden on Admin review tab which has its own queue filters) */}
      {activeTab !== 'revisao' && (
        <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Buscar planta, nome científico ou abelha..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 py-2.5 px-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-stone-400 shrink-0" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 focus:ring-2 focus:ring-amber-500 font-bold"
              >
                <option value="todos">Todos os Recursos (Néctar, Pólen, Resina)</option>
                <option value="Néctar">Apenas Néctar</option>
                <option value="Pólen">Apenas Pólen</option>
                <option value="Néctar & Pólen">Néctar & Pólen</option>
                <option value="Resina">Apenas Resina</option>
              </select>
            </div>

            <div>
              <select
                value={filterEcological}
                onChange={(e) => setFilterEcological(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 focus:ring-2 focus:ring-amber-500 font-medium"
              >
                <option value="todas">Status Biológico: Todas as Plantas</option>
                <option value="fenologia_verificada">
                  Fenologia com Fonte ({floraAudit.stats.phenologyVerifiedCount})
                </option>
                <option value="fenologia_pendente">
                  Floração a Verificar ({floraAudit.stats.phenologyPendingCount})
                </option>
                <option value="alerta_ecologico">
                  Exóticas / Alertas Ecológicos ({floraAudit.stats.ecologicalAlertCount})
                </option>
                <option value="exotica_invasora_toxica">Potencial Invasor ou Risco Tóxico</option>
                <option value="rs_verificado">Adequadas ao RS (Verificadas)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1 (DEFAULT): CATÁLOGO BOTÂNICO GERAL (DEDUPLICADO) */}
      {activeTab === 'catalogo' && (
        <div className="space-y-4">
          {filteredFloraAll.length === 0 ? (
            <div className="bg-white dark:bg-stone-900 p-12 rounded-2xl border border-stone-200 dark:border-stone-800 text-center space-y-3">
              <Flower2 className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="text-base font-bold text-stone-700 dark:text-stone-300">
                Nenhuma planta encontrada para os filtros selecionados
              </h3>
              <p className="text-stone-500 text-xs max-w-md mx-auto">
                Limpe a busca ou ajuste o filtro de status biológico para visualizar as {visibleFlora.length} espécies únicas do catálogo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredFloraAll.map((flora) => renderFloraCard(flora))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CALENDÁRIO POR MÊS (SOMENTE FENOLOGIA VERIFICADA COM FONTE) */}
      {activeTab === 'calendario' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Selecione o mês (contagem real das espécies com floração informada pelo Catálogo Raízer):
              </span>
              <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-lg">
                Fonte: Catálogo Raízer ({RAIZER_CATALOG_CONSULTED_AT_BR})
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2">
              {MONTHS.map((m, idx) => {
                const monthNum = idx + 1;
                const isSelected = selectedMonth === monthNum;
                const countForM = visibleFlora.filter((f) => f.verifiedBloomingMonths.includes(monthNum)).length;

                return (
                  <button
                    key={m}
                    onClick={() => setSelectedMonth(monthNum)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center space-y-0.5 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-400'
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-amber-50 hover:text-amber-900 border border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    <span>{m}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                        isSelected
                          ? 'bg-amber-950 text-amber-200'
                          : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      {countForM}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* General Seasonal Reference Note */}
          <div className="bg-stone-50 dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 text-xs space-y-1.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <strong className="text-stone-900 dark:text-stone-100 font-serif text-sm">
                {MONTHS[selectedMonth - 1]} — {GENERAL_SEASONAL_NOTES[selectedMonth].season} ({filteredFloraForMonth.length} espécies no filtro)
              </strong>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
                Floração varia conforme região, clima e ano
              </span>
            </div>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
              {GENERAL_SEASONAL_NOTES[selectedMonth].note} As estações informadas pelo <strong>Catálogo Raízer — Plantas para Abelhas</strong> são mapeadas para os meses de referência do Hemisfério Sul; {floraAudit.stats.phenologyPendingCount} espécie(s) sem época/meses especificados no catálogo permanecem fora deste filtro como <strong>"Floração: a verificar"</strong>.
            </p>
          </div>

          {/* Month Cards Grid or Honest Empty State */}
          {filteredFloraForMonth.length === 0 ? (
            <div className="bg-white dark:bg-stone-900 p-10 rounded-2xl border border-stone-200 dark:border-stone-800 text-center space-y-3">
              <Calendar className="w-10 h-10 text-amber-500 mx-auto" />
              <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">
                Nenhuma planta encontrada para {MONTHS[selectedMonth - 1]} com os filtros atuais
              </h3>
              <p className="text-stone-600 dark:text-stone-400 text-xs max-w-xl mx-auto leading-relaxed">
                Ajuste a busca ou filtros acima, ou consulte todas as {visibleFlora.length} espécies únicas na aba <strong>Catálogo Botânico</strong>.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('catalogo')}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
              >
                Ver Todas as {visibleFlora.length} Plantas no Catálogo Botânico
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredFloraForMonth.map((flora) => renderFloraCard(flora))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MATRIZ ANUAL 12 MESES */}
      {activeTab === 'matriz' && (
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-4">
            <div>
              <h2 className="text-lg font-bold font-serif text-stone-900 dark:text-stone-100">
                Matriz Anual de Fenologia (12 Meses)
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Apenas espécies com fenologia verificada exibem marcação mensal; as demais aparecem honestamente como <strong>"Floração a verificar"</strong>.
              </p>
            </div>
            <span className="bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 font-bold px-3 py-1 rounded-xl text-xs border border-amber-300 dark:border-amber-700">
              {filteredFloraAll.length} Espécies Únicas
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-bold uppercase tracking-wider border-b border-stone-200 dark:border-stone-700">
                  <th className="py-3 px-4">Espécie / Nome Científico</th>
                  <th className="py-3 px-2">Recurso</th>
                  <th className="py-3 px-2">Ocorrência</th>
                  {MONTH_SHORTS.map((mShort) => (
                    <th key={mShort} className="py-3 px-1.5 text-center w-8">
                      {mShort}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-medium">
                {filteredFloraAll.map((plant) => (
                  <tr key={plant.id} className="hover:bg-stone-50/80 dark:hover:bg-stone-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-900 dark:text-stone-100">{plant.cleanPlantName}</div>
                      <div className="text-[11px] text-stone-500 italic font-mono">{plant.cleanScientificName}</div>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${plant.iconBg}`}>
                        {plant.valueType}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-stone-600 dark:text-stone-300 whitespace-nowrap text-[11px]">
                      {plant.displayRegion}
                    </td>
                    {plant.phenologyStatus === 'verificado' && plant.verifiedBloomingMonths.length > 0 ? (
                      MONTH_SHORTS.map((_, idx) => {
                        const mNum = idx + 1;
                        const isBlooming = plant.verifiedBloomingMonths.includes(mNum);
                        return (
                          <td key={mNum} className="py-3 px-1.5 text-center">
                            {isBlooming ? (
                              <span
                                className="inline-block w-4 h-4 rounded-full bg-amber-500 ring-2 ring-amber-200 shadow-2xs"
                                title={`Florada verificada em ${MONTHS[idx]} (${plant.phenologyReferenceRegion})`}
                              />
                            ) : (
                              <span className="inline-block w-2 h-2 rounded-full bg-stone-200 dark:bg-stone-700" />
                            )}
                          </td>
                        );
                      })
                    ) : (
                      <td colSpan={12} className="py-3 px-3 text-center text-[11px] text-amber-800 dark:text-amber-300 italic">
                        Floração a verificar (sem fonte botânica registrada)
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: REFERÊNCIA VIVEIRO RAÍZER (SANITIZADA E DEDUPLICADA) */}
      {activeTab === 'raizer' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 rounded-3xl p-6 text-white shadow-md border border-emerald-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center space-x-2 flex-wrap">
                <span className="bg-amber-400 text-stone-950 font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Referência de Viveiro (Auditada)
                </span>
                <span className="text-xs text-emerald-300 font-mono">raizerplantasparaabelhas.com.br</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-200">
                Catálogo Raízer — Plantas para Abelhas ({auditedRaizerCatalog.stats.totalUnique} espécies únicas)
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                Fonte registrada e consultada em <strong>{RAIZER_CATALOG_CONSULTED_AT_BR}</strong>. Registros deduplicados por espécie com floração, recurso floral, porte/hábito e ocorrência extraídos diretamente do catálogo; campos não informados seguem como <strong>a verificar</strong> e menções medicinais/CBD permanecem omitidas da exibição pública.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href="https://www.raizerplantasparaabelhas.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-sm transition-all whitespace-nowrap"
              >
                <Store className="w-4 h-4" />
                <span>Acessar Site Raízer</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {onNavigateToMarketplace && (
                <button
                  onClick={() => onNavigateToMarketplace()}
                  className="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 border border-emerald-600 transition-all cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  <span>Ir para a Loja</span>
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills (accurate counts, no fake winter filter) */}
          <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-stone-900 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-2xs">
            <span className="text-xs font-bold text-stone-500 mr-1 flex items-center space-x-1">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <span>Filtrar:</span>
            </span>

            {[
              { id: 'todos', label: `Todas (${auditedRaizerCatalog.stats.totalUnique})` },
              { id: 'arvore', label: 'Árvores' },
              { id: 'arbusto', label: 'Arbustos & Flores' },
              { id: 'trepadeira', label: 'Trepadeiras & Cipós' },
              { id: 'erva', label: 'Ervas & Rasteiras' },
              { id: 'alerta', label: `Com Alerta Ecológico (${auditedRaizerCatalog.stats.ecologicalAlertCount})` },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setRaizerFilterCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  raizerFilterCategory === cat.id
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-700 dark:text-stone-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {(() => {
            const filteredRaizer = auditedRaizerCatalog.deduplicatedItems.filter((p) => {
              const catText = (p.plantCategory || '').toLowerCase();
              if (raizerFilterCategory === 'alerta') {
                if (!p.ecologicalRiskFlag) return false;
              } else if (raizerFilterCategory === 'arvore') {
                if (!catText.includes('árvore') && !catText.includes('arvore') && !catText.includes('frutífera')) return false;
              } else if (raizerFilterCategory === 'arbusto') {
                if (!catText.includes('arbusto')) return false;
              } else if (raizerFilterCategory === 'trepadeira') {
                if (!catText.includes('trepadeira') && !catText.includes('cipó')) return false;
              } else if (raizerFilterCategory === 'erva') {
                if (!catText.includes('erva') && !catText.includes('herb')) return false;
              }

              if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchName = p.cleanPlantName.toLowerCase().includes(q);
                const matchSci = p.cleanScientificName.toLowerCase().includes(q);
                const matchDesc = p.cleanDescription.toLowerCase().includes(q);
                const matchSp = p.attractiveForSpecies.some((s) => s.toLowerCase().includes(q));
                if (!matchName && !matchSci && !matchDesc && !matchSp) return false;
              }

              return true;
            });

            if (filteredRaizer.length === 0) {
              return (
                <div className="bg-white dark:bg-stone-900 p-12 rounded-3xl border border-stone-200 dark:border-stone-800 text-center space-y-3">
                  <Flower2 className="w-10 h-10 text-stone-300 mx-auto" />
                  <h3 className="text-base font-bold text-stone-700 dark:text-stone-300">
                    Nenhuma planta encontrada no filtro selecionado
                  </h3>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredRaizer.map((plant) => {
                  const isImported = importedRaizerId === plant.id;
                  return (
                    <div
                      key={plant.id}
                      className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group"
                    >
                      <FloraImage
                        src={plant.imageUrl}
                        alt={plant.cleanPlantName}
                        plantName={plant.cleanPlantName}
                        scientificName={plant.cleanScientificName}
                        category={plant.plantCategory}
                        valueType={plant.valueType}
                        iconBg={plant.iconBg}
                        aspectRatioClass="aspect-16/10"
                        onClick={() => {
                          if (plant.imageUrl) {
                            setSelectedImageModal({
                              url: plant.imageUrl,
                              title: plant.cleanPlantName,
                              desc: plant.cleanDescription,
                              raizerUrl: plant.raizerUrl,
                            });
                          }
                        }}
                      />

                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div>
                            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif leading-tight">
                              {plant.cleanPlantName}
                            </h3>
                            <p className="text-xs text-stone-500 italic font-mono mt-0.5">
                              {plant.cleanScientificName}
                            </p>
                          </div>

                          {plant.ecologicalRiskFlag && (
                            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-[11px] text-amber-950 dark:text-amber-200">
                              <strong>Alerta ecológico:</strong> {plant.ecologicalRiskNote}
                            </div>
                          )}

                          <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed line-clamp-3">
                            {plant.cleanDescription}
                          </p>

                          <div className="text-[11px] text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-800/70 p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 space-y-1">
                            {plant.habit && (
                              <div>
                                <strong>Porte / Hábito:</strong> {plant.habit}
                              </div>
                            )}
                            <div>
                              <strong>{plant.distributionStatus === 'verificado' ? 'Ocorrência:' : 'Distribuição:'}</strong>{' '}
                              {plant.displayRegion}
                            </div>
                            {plant.cultivationIndication && plant.distributionStatus !== 'verificado' && (
                              <div className="text-[10px] text-stone-500 dark:text-stone-400">
                                <strong>Indicação do catálogo:</strong> {plant.cultivationIndication}
                              </div>
                            )}
                            <div>
                              <strong>Floração:</strong>{' '}
                              {plant.phenologyStatus === 'verificado' && plant.floweringCatalogText ? (
                                <span className="font-semibold text-amber-900 dark:text-amber-300">
                                  {plant.floweringCatalogText}
                                </span>
                              ) : (
                                <span className="italic text-amber-800 dark:text-amber-300">
                                  Floração: a verificar
                                </span>
                              )}
                            </div>
                            {plant.raizerUrl && (
                              <div className="pt-0.5 flex items-center justify-between text-[10px] text-stone-500">
                                <a
                                  href={plant.raizerUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:underline"
                                >
                                  <span>Fonte: Catálogo Raízer</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                                <span>{RAIZER_CATALOG_CONSULTED_AT_BR}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className={`grid ${canAddFlora ? 'grid-cols-2' : 'grid-cols-1'} gap-2 pt-3 border-t border-stone-100 dark:border-stone-800`}>
                          <button
                            type="button"
                            onClick={() => {
                              if (onNavigateToMarketplace) {
                                onNavigateToMarketplace({ plantName: plant.cleanPlantName, id: plant.id });
                              }
                            }}
                            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                          >
                            <Store className="w-3.5 h-3.5 text-emerald-200" />
                            <span>Ver na Loja</span>
                          </button>

                          {canAddFlora && onAddFlora && (
                            <button
                              onClick={() => {
                                onAddFlora({
                                  plantName: plant.cleanPlantName,
                                  scientificName: plant.cleanScientificName,
                                  bloomingMonths: [],
                                  valueType: plant.valueType,
                                  attractiveForSpecies: plant.attractiveForSpecies,
                                  region: 'Distribuição a verificar',
                                  description: plant.cleanDescription,
                                  iconBg: plant.iconBg,
                                  imageUrl: plant.imageUrl,
                                  raizerUrl: plant.raizerUrl,
                                  approxPrice: plant.approxPrice,
                                  plantCategory: plant.plantCategory,
                                  verifiedInRaizer: true,
                                  reviewStatus: 'a_verificar',
                                  phenologyStatus: 'a_verificar',
                                  distributionStatus: 'a_verificar',
                                  taxonomyStatus: 'a_verificar',
                                });
                                setImportedRaizerId(plant.id);
                                setTimeout(() => setImportedRaizerId(null), 3000);
                              }}
                              disabled={isImported}
                              className={`font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors cursor-pointer ${
                                isImported
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300'
                              }`}
                            >
                              {isImported ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Adicionado</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Importar</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 5: REVISÃO BIOLÓGICA (SOMENTE ADMIN) */}
      {activeTab === 'revisao' && isAdmin && (
        <FloraBiologicalReviewPanel
          auditResult={floraAudit}
          onEditPlant={canUpdateFlora ? handleOpenEdit : undefined}
        />
      )}

      {/* MODAL: ADD / EDIT FLORA (ADMIN ONLY) */}
      {isModalOpen && isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => {
            setIsModalOpen(false);
            setEditingPlant(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 dark:border-stone-700 overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 p-4 sm:p-5 bg-stone-50/90 dark:bg-stone-950/80 shrink-0">
              <div className="flex items-center space-x-2 min-w-0 pr-2">
                <span className="p-2 rounded-xl bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                  <Flower2 className="w-5 h-5 text-amber-600" />
                </span>
                <h2 className="text-base sm:text-lg font-bold font-serif text-stone-900 dark:text-stone-100 truncate">
                  {editingPlant ? 'Revisar / Editar Planta & Fontes (Admin)' : 'Cadastrar Planta Meliponófila (Admin)'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingPlant(null);
                }}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-xl cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Nome Popular da Planta *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.plantName}
                    onChange={(e) => setFormData({ ...formData, plantName: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2.5 text-stone-800 dark:text-stone-100 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Nome Científico
                  </label>
                  <input
                    type="text"
                    value={formData.scientificName}
                    onChange={(e) => setFormData({ ...formData, scientificName: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2.5 text-stone-800 dark:text-stone-100 italic font-mono"
                  />
                </div>
              </div>

              {/* Scientific Status & Sources */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-3">
                <span className="font-bold text-amber-950 dark:text-amber-200 uppercase text-[10px] tracking-wider block">
                  Auditoria Botânica & Fontes (obrigatório citar fonte para marcar como Verificado)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">Status Geral</label>
                    <select
                      value={formData.reviewStatus || 'a_verificar'}
                      onChange={(e) =>
                        setFormData({ ...formData, reviewStatus: e.target.value as BiologicalReviewStatus })
                      }
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    >
                      <option value="a_verificar">A verificar</option>
                      <option value="verificado">Verificado</option>
                      <option value="oculto_ate_verificar">Oculto até verificar</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">Status Taxonomia</label>
                    <select
                      value={formData.taxonomyStatus || 'a_verificar'}
                      onChange={(e) =>
                        setFormData({ ...formData, taxonomyStatus: e.target.value as BiologicalReviewStatus })
                      }
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    >
                      <option value="a_verificar">A verificar</option>
                      <option value="verificado">Verificado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">Fonte Taxonômica</label>
                    <input
                      type="text"
                      placeholder="Ex: Flora e Funga do Brasil"
                      value={formData.taxonomySource || ''}
                      onChange={(e) => setFormData({ ...formData, taxonomySource: e.target.value })}
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    />
                  </div>
                </div>

                {/* Phenology verification */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">Status Fenologia</label>
                    <select
                      value={formData.phenologyStatus || 'a_verificar'}
                      onChange={(e) =>
                        setFormData({ ...formData, phenologyStatus: e.target.value as BiologicalReviewStatus })
                      }
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    >
                      <option value="a_verificar">A verificar (fora do filtro mensal)</option>
                      <option value="verificado">Verificado (entra no filtro mensal)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Fonte da Fenologia
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Lorenzi (2008); Flora RS"
                      value={formData.phenologySource || ''}
                      onChange={(e) => setFormData({ ...formData, phenologySource: e.target.value })}
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Região/Bioma de Ref.
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: RS / Mata Atlântica"
                      value={formData.phenologyReferenceRegion || ''}
                      onChange={(e) => setFormData({ ...formData, phenologyReferenceRegion: e.target.value })}
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    />
                  </div>
                </div>

                {/* Months selector */}
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Meses de Florada Verificados (só exibidos se Fenologia = Verificado + Fonte + Região)
                  </label>
                  <div className="grid grid-cols-6 gap-1.5 bg-white dark:bg-stone-900 p-2 rounded-xl border border-stone-200 dark:border-stone-700">
                    {MONTHS.map((mName, idx) => {
                      const mNum = idx + 1;
                      const isChecked = formData.bloomingMonths.includes(mNum);
                      return (
                        <button
                          type="button"
                          key={mName}
                          onClick={() => toggleMonthInForm(mNum)}
                          className={`py-1.5 px-1 rounded-lg font-bold text-[10px] cursor-pointer ${
                            isChecked
                              ? 'bg-amber-600 text-white'
                              : 'bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
                          }`}
                        >
                          {MONTH_SHORTS[idx]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Distribution verification */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Status Distribuição
                    </label>
                    <select
                      value={formData.distributionStatus || 'a_verificar'}
                      onChange={(e) =>
                        setFormData({ ...formData, distributionStatus: e.target.value as BiologicalReviewStatus })
                      }
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    >
                      <option value="a_verificar">A verificar</option>
                      <option value="verificado">Verificado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Fonte Distribuição
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Flora e Funga do Brasil"
                      value={formData.distributionSource || ''}
                      onChange={(e) => setFormData({ ...formData, distributionSource: e.target.value })}
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Adequada ao RS?
                    </label>
                    <select
                      value={formData.suitableForRS || 'a_verificar'}
                      onChange={(e) =>
                        setFormData({ ...formData, suitableForRS: e.target.value as 'sim' | 'a_verificar' | 'nao' })
                      }
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    >
                      <option value="a_verificar">A verificar</option>
                      <option value="sim">Sim (com fonte)</option>
                      <option value="nao">Não recomendada no RS</option>
                    </select>
                  </div>
                </div>

                {/* Ecological risk */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Alerta Ecológico / Origem
                    </label>
                    <select
                      value={formData.ecologicalRiskFlag || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          ecologicalRiskFlag: (e.target.value || null) as FloraItem['ecologicalRiskFlag'],
                        })
                      }
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    >
                      <option value="">Sem alerta específico</option>
                      <option value="exotica_nao_invasora">Espécie Exótica</option>
                      <option value="exotica_invasora">Exótica / Potencial Invasor (I3N)</option>
                      <option value="toxica_verificar">Risco Tóxico a Verificar</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Nota Ecológica (Opcional)
                    </label>
                    <input
                      type="text"
                      value={formData.ecologicalRiskNote || ''}
                      onChange={(e) => setFormData({ ...formData, ecologicalRiskNote: e.target.value })}
                      className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Região / Biomas de Ocorrência
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Sul (RS, SC, PR) — Mata Atlântica e Pampa"
                    value={formData.region}
                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Tipo de Recurso *
                  </label>
                  <select
                    value={formData.valueType}
                    onChange={(e) => setFormData({ ...formData, valueType: e.target.value as FloraItem['valueType'] })}
                    className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Néctar & Pólen">Néctar & Pólen</option>
                    <option value="Néctar">Apenas Néctar</option>
                    <option value="Pólen">Apenas Pólen</option>
                    <option value="Resina">Apenas Resina</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Descrição Botânica (sem alegações medicinais ou promessas sem fonte)
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl p-2.5"
                />
              </div>

              <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex justify-end space-x-2 sticky bottom-0 bg-white/95 dark:bg-stone-900/95 py-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingPlant(null);
                  }}
                  className="px-4 py-2 rounded-xl text-stone-600 dark:text-stone-300 font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Salvar Espécie
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LIGHTBOX IMAGE VIEWER */}
      {selectedImageModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedImageModal(null)}
        >
          <div
            className="bg-stone-900 border border-stone-700 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-4/3 w-full bg-black flex items-center justify-center">
              <img
                src={selectedImageModal.url}
                alt={selectedImageModal.title}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
                onError={handleImageError}
              />
              <button
                onClick={() => setSelectedImageModal(null)}
                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold font-serif text-amber-300">{selectedImageModal.title}</h3>
                {selectedImageModal.raizerUrl && (
                  <a
                    href={selectedImageModal.raizerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm shrink-0"
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Ver no Viveiro Raízer</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">{selectedImageModal.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: GOOGLE SEARCH GROUNDING */}
      <FloraSearchGroundingModal
        isOpen={isGroundingModalOpen}
        onClose={() => setIsGroundingModalOpen(false)}
        initialQuery={groundingSearchQuery}
        initialSearchType={groundingSearchType}
        onAddFlora={canAddFlora ? onAddFlora : undefined}
        onNavigateToMarketplace={onNavigateToMarketplace}
      />
    </div>
  );
};
