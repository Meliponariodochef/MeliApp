import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Globe,
  HeartHandshake,
  Droplets,
  Box,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Plus,
  CheckCircle2,
  Wind,
  ArrowRightLeft,
  Eye,
  AlertTriangle,
  LayoutGrid,
  List,
  Image as ImageIcon,
  SlidersHorizontal,
  MapPin,
  Tag,
  ExternalLink,
  ClipboardCheck,
} from 'lucide-react';
import { BeeSpecies, Hive, ManagementSafetyClass } from '../types';
import { FloraSearchGroundingModal, GroundingSearchMode } from './FloraSearchGroundingModal';
import { SpeciesDetailModal } from './SpeciesDetailModal';
import { SimilarSpeciesComparisonModal } from './SimilarSpeciesComparisonModal';
import { SpeciesImage } from './SpeciesImage';
import { BrazilDistributionMap } from './BrazilDistributionMap';
import { CerumenPotsIcon } from './AsfIcons';
import { HiveRegistrationSafetyModal } from './HiveRegistrationSafetyModal';
import { SpeciesBiologicalReviewPanel } from './SpeciesBiologicalReviewPanel';
import { useAuth } from '../contexts/AuthContext';
import {
  BRAZIL_STATES,
  UFCode,
  getSpeciesCountByState,
  getSpeciesStates,
  getStateByCode,
  speciesOccursInState,
} from '../data/brazilDistributionData';
import {
  EvaluatedBeeSpecies,
  MANAGEMENT_SAFETY_META,
  SpeciesBiologicalOverride,
  evaluateBeeSpecies,
  getPublicBoxModelDisplay,
  getPublicDistributionDisplay,
  getPublicFlightRangeDisplay,
  getPublicHoneyYieldDisplay,
  isSpeciesBlockedForCommonHive,
  loadSpeciesBiologicalOverrides,
  requiresHiveSafetyConfirmation,
  saveSpeciesBiologicalOverrides,
} from '../utils/biologicalAudit';

interface SpeciesGuideViewProps {
  speciesList: BeeSpecies[];
  hives?: Hive[];
  onSelectSpeciesForNewHive?: (speciesId: string) => void;
  onOpenAiAdvisor?: (queryText: string) => void;
}

type ViewLayout = 'grid' | 'gallery' | 'compact';
type SortOption = 'name-asc' | 'name-desc' | 'genus' | 'difficulty' | 'safety';

export const SpeciesGuideView: React.FC<SpeciesGuideViewProps> = ({
  speciesList,
  hives = [],
  onSelectSpeciesForNewHive,
  onOpenAiAdvisor,
}) => {
  const { isAdmin } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('todos');
  const [selectedGenus, setSelectedGenus] = useState<string>('todos');
  const [selectedSafety, setSelectedSafety] = useState<ManagementSafetyClass | 'todos'>('todos');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('todos');
  const [selectedState, setSelectedState] = useState<UFCode | 'todos'>('todos');
  const [showBrazilMap, setShowBrazilMap] = useState<boolean>(false);
  const [selectedQuickTag, setSelectedQuickTag] = useState<string>('todos');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [viewLayout, setViewLayout] = useState<ViewLayout>('grid');

  // Admin biological review overrides & panel toggle
  const [bioOverrides, setBioOverrides] = useState<Record<string, SpeciesBiologicalOverride>>(() =>
    loadSpeciesBiologicalOverrides()
  );
  const [showAdminReviewPanel, setShowAdminReviewPanel] = useState<boolean>(false);

  // Safety & legality confirmation modal before hive registration
  const [safetyConfirmSpecies, setSafetyConfirmSpecies] = useState<EvaluatedBeeSpecies | null>(null);

  // Grounding Search Modal
  const [isGroundingModalOpen, setIsGroundingModalOpen] = useState(false);
  const [groundingSearchQuery, setGroundingSearchQuery] = useState('');
  const [groundingSearchType, setGroundingSearchType] = useState<GroundingSearchMode>('all');

  // Detail & Comparison Modals
  const [selectedSpeciesForDetail, setSelectedSpeciesForDetail] = useState<BeeSpecies | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [selectedComparisonId, setSelectedComparisonId] = useState<string>('guaraipo-guarupu');
  const [comparisonModalTab, setComparisonModalTab] = useState<'curated' | 'custom'>('curated');
  const [customSpeciesAId, setCustomSpeciesAId] = useState<string>('guaraipo');
  const [customSpeciesBId, setCustomSpeciesBId] = useState<string>('guarupu');
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  // Evaluate all species with biological rigor & admin overrides
  const evaluatedSpeciesList = useMemo<EvaluatedBeeSpecies[]>(() => {
    return speciesList.map((sp) => evaluateBeeSpecies(sp, bioOverrides[sp.id]));
  }, [speciesList, bioOverrides]);

  // Visible species for regular users (hide `oculto_ate_verificar` unless admin)
  const visibleSpeciesList = useMemo(() => {
    if (isAdmin) return evaluatedSpeciesList;
    return evaluatedSpeciesList.filter((sp) => sp.reviewStatus !== 'oculto_ate_verificar');
  }, [evaluatedSpeciesList, isAdmin]);

  const handleSaveBioOverride = (speciesId: string, override: SpeciesBiologicalOverride) => {
    if (!isAdmin) return;
    const next = { ...bioOverrides, [speciesId]: override };
    setBioOverrides(next);
    saveSpeciesBiologicalOverrides(next);
  };

  const handleResetAllBioOverrides = () => {
    if (!isAdmin) return;
    setBioOverrides({});
    saveSpeciesBiologicalOverrides({});
  };

  const handleRequestNewHive = (sp: EvaluatedBeeSpecies) => {
    if (!onSelectSpeciesForNewHive) return;
    if (isSpeciesBlockedForCommonHive(sp)) {
      return;
    }
    if (requiresHiveSafetyConfirmation(sp)) {
      setSafetyConfirmSpecies(sp);
      return;
    }
    onSelectSpeciesForNewHive(sp.id);
  };

  const handleOpenComparison = (speciesId?: string) => {
    if (speciesId) {
      const mapping: Record<string, string> = {
        guaraipo: 'guaraipo-guarupu',
        guarupu: 'guaraipo-guarupu',
        mandacaia_mqq: 'mandacaia-mqq-mqa',
        'mandaçaia': 'mandacaia-mqq-mqa',
        mandacaia: 'mandacaia-mqq-mqa',
        jatai: 'jatai-angustula-fiebrigi',
        jatai_fiebrigi: 'jatai-angustula-fiebrigi',
        mirim_emerina: 'emerina-droryana',
        mirim_droriana: 'emerina-droryana',
        tubuna: 'scaptotrigona-irapua',
        canudo: 'canudo-mandaguari',
        irapua: 'scaptotrigona-irapua',
        iratim: 'scaptotrigona-iratim',
        irai: 'irai-mirim',
        urucu_nordestina: 'urucu-mandacaia',
      };
      if (mapping[speciesId]) {
        setSelectedComparisonId(mapping[speciesId]);
        setComparisonModalTab('curated');
      } else {
        setCustomSpeciesAId(speciesId);
        const otherSpecies = speciesList.find((s) => s.id !== speciesId)?.id || 'jatai';
        setCustomSpeciesBId(otherSpecies);
        setComparisonModalTab('custom');
      }
    } else {
      setComparisonModalTab('curated');
    }
    setIsComparisonModalOpen(true);
  };

  const handleOpenCustomComparison = (speciesAId?: string, speciesBId?: string) => {
    if (speciesAId) setCustomSpeciesAId(speciesAId);
    if (speciesBId) setCustomSpeciesBId(speciesBId);
    setComparisonModalTab('custom');
    setIsComparisonModalOpen(true);
  };

  const handleToggleSelectForCompare = (speciesId: string) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(speciesId)) {
        return prev.filter((id) => id !== speciesId);
      }
      if (prev.length >= 2) {
        return [prev[1], speciesId];
      }
      return [...prev, speciesId];
    });
  };

  const handleClearCompare = () => {
    setSelectedForCompare([]);
  };

  const handleLaunchCompareFromDock = () => {
    if (selectedForCompare.length === 2) {
      handleOpenCustomComparison(selectedForCompare[0], selectedForCompare[1]);
    } else if (selectedForCompare.length === 1) {
      const fallbackOther = speciesList.find((s) => s.id !== selectedForCompare[0])?.id || 'jatai';
      handleOpenCustomComparison(selectedForCompare[0], fallbackOther);
    } else {
      handleOpenCustomComparison();
    }
  };

  const handleOpenGroundingSearch = (query: string, mode: GroundingSearchMode = 'all') => {
    setGroundingSearchQuery(query);
    setGroundingSearchType(mode);
    setIsGroundingModalOpen(true);
  };

  const handleOpenSpeciesDetail = (species: BeeSpecies) => {
    setSelectedSpeciesForDetail(species);
    setIsDetailModalOpen(true);
  };

  // Real taxonomic genera list with counts
  const genusOptions = useMemo(() => {
    const counts = new Map<string, number>();
    visibleSpeciesList.forEach((sp) => {
      counts.set(sp.genus, (counts.get(sp.genus) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [visibleSpeciesList]);

  // Quick factual preset tags (national scope, no RS-centered filters)
  const quickTags = [
    { id: 'todos', label: 'Todas as Espécies' },
    { id: 'comum_docil', label: 'Comum / Dócil' },
    { id: 'alerta_seguranca', label: 'Alertas de Segurança / Manejo' },
    { id: 'oco_arvore', label: 'Ocos de Árvores' },
    { id: 'ninho_externo', label: 'Ninho Externo' },
    { id: 'cupinzeiro', label: 'Cupinzeiros Arbóreos' },
    { id: 'subterranea', label: 'Ninho Subterrâneo' },
    { id: 'amazonia', label: 'Amazônia (Guia ITV)' },
  ];

  // Count by state ONLY for species with verified/sourced national distribution
  const stateSpeciesCounts = useMemo(
    () => getSpeciesCountByState(visibleSpeciesList.filter((sp) => sp.distributionVerified)),
    [visibleSpeciesList]
  );

  const unverifiedDistributionCount = useMemo(
    () => visibleSpeciesList.filter((sp) => !sp.distributionVerified).length,
    [visibleSpeciesList]
  );

  const sortedUfList = useMemo(
    () => [...BRAZIL_STATES].sort((a, b) => a.uf.localeCompare(b.uf)),
    []
  );

  // Filter & sort species
  const filteredSpecies = useMemo(() => {
    return visibleSpeciesList
      .filter((sp) => {
        const q = searchQuery.toLowerCase().trim();
        const spStates = sp.distributionVerified ? getSpeciesStates(sp) : [];
        const nestingText = (sp.nestingType || '').toLowerCase();
        const matchesSearch =
          !q ||
          sp.popularName.toLowerCase().includes(q) ||
          sp.scientificName.toLowerCase().includes(q) ||
          sp.genus.toLowerCase().includes(q) ||
          sp.recommendedBoxModel.toLowerCase().includes(q) ||
          (sp.distributionVerified && sp.region && sp.region.toLowerCase().includes(q)) ||
          (sp.distributionVerified && sp.biome && sp.biome.toLowerCase().includes(q)) ||
          (sp.morphologyNotes && sp.morphologyNotes.toLowerCase().includes(q)) ||
          (sp.nestEntranceNotes && sp.nestEntranceNotes.toLowerCase().includes(q)) ||
          nestingText.includes(q) ||
          spStates.some((uf) => {
            const stInfo = getStateByCode(uf);
            return uf.toLowerCase() === q || (stInfo && stInfo.name.toLowerCase().includes(q));
          });

        const matchesGroup = selectedGroup === 'todos' || sp.group === selectedGroup;
        const matchesGenus = selectedGenus === 'todos' || sp.genus === selectedGenus;
        const matchesSafety = selectedSafety === 'todos' || sp.managementSafety === selectedSafety;
        const matchesDifficulty = selectedDifficulty === 'todos' || sp.difficulty === selectedDifficulty;
        const matchesState =
          selectedState === 'todos' ||
          (sp.distributionVerified && speciesOccursInState(sp, selectedState));

        let matchesTag = true;
        if (selectedQuickTag === 'comum_docil') {
          matchesTag = sp.managementSafety === 'comum_docil';
        } else if (selectedQuickTag === 'alerta_seguranca') {
          matchesTag = sp.managementSafety !== 'comum_docil' || Boolean(sp.fieldAlert);
        } else if (selectedQuickTag === 'oco_arvore') {
          matchesTag =
            sp.nestingCategory === 'oco_arvore' ||
            (!sp.nestingCategory && (nestingText.includes('oco') || nestingText.includes('tronco') || nestingText.includes('cavidade')));
        } else if (selectedQuickTag === 'ninho_externo') {
          matchesTag =
            sp.nestingCategory === 'ninho_externo' || nestingText.includes('externo') || nestingText.includes('aéreo');
        } else if (selectedQuickTag === 'cupinzeiro') {
          matchesTag = sp.nestingCategory === 'cupinzeiro' || nestingText.includes('cupinzeiro');
        } else if (selectedQuickTag === 'subterranea') {
          matchesTag =
            sp.nestingCategory === 'subterraneo' ||
            nestingText.includes('subterrâneo') ||
            nestingText.includes('solo') ||
            sp.popularName.toLowerCase().includes('chão') ||
            sp.popularName.toLowerCase().includes('terra');
        } else if (selectedQuickTag === 'amazonia') {
          matchesTag = Boolean(sp.distributionVerified && sp.biome && sp.biome.toLowerCase().includes('amazônia'));
        }

        return matchesSearch && matchesGroup && matchesGenus && matchesSafety && matchesDifficulty && matchesState && matchesTag;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return a.popularName.localeCompare(b.popularName);
        if (sortBy === 'name-desc') return b.popularName.localeCompare(a.popularName);
        if (sortBy === 'genus') {
          const g = a.genus.localeCompare(b.genus);
          return g !== 0 ? g : a.scientificName.localeCompare(b.scientificName);
        }
        if (sortBy === 'difficulty') {
          const rank: Record<string, number> = { Fácil: 1, Média: 2, Avançada: 3 };
          return (rank[a.difficulty] || 2) - (rank[b.difficulty] || 2);
        }
        if (sortBy === 'safety') {
          if (a.riskPriority !== b.riskPriority) return a.riskPriority - b.riskPriority;
          return a.popularName.localeCompare(b.popularName);
        }
        return 0;
      });
  }, [
    visibleSpeciesList,
    searchQuery,
    selectedGroup,
    selectedGenus,
    selectedSafety,
    selectedDifficulty,
    selectedState,
    selectedQuickTag,
    sortBy,
  ]);

  // Exact group counts summing to visibleSpeciesList.length
  const meliponaCount = visibleSpeciesList.filter((s) => s.group === 'melipona').length;
  const trigonaCount = visibleSpeciesList.filter((s) => s.group === 'trigona').length;
  const plebeiaCount = visibleSpeciesList.filter((s) => s.group === 'plebeia').length;
  const safetyAlertsCount = visibleSpeciesList.filter((s) => s.managementSafety !== 'comum_docil').length;

  const hasActiveFilters =
    selectedState !== 'todos' ||
    selectedGroup !== 'todos' ||
    selectedGenus !== 'todos' ||
    selectedSafety !== 'todos' ||
    selectedDifficulty !== 'todos' ||
    selectedQuickTag !== 'todos' ||
    Boolean(searchQuery);

  return (
    <div className="space-y-6" id="species-guide-root">
      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs transition-colors">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <div
              className="p-2.5 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 rounded-xl border border-amber-300 dark:border-amber-800/60 shrink-0"
              title="Potes de cerume — Abelhas Sem Ferrão (Meliponini)"
            >
              <CerumenPotsIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-serif text-stone-900 dark:text-stone-100 flex items-center gap-2 flex-wrap">
                <span>Guia Fotográfico & Catálogo de Espécies (ASF)</span>
                <span className="text-xs bg-amber-500 text-stone-950 font-bold px-2.5 py-0.5 rounded-full font-sans">
                  {visibleSpeciesList.length} Espécies • {genusOptions.length} Gêneros
                </span>
              </h1>
              <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
                Diagnóstico morfológico, arquitetura de entrada, classificação de segurança de manejo e distribuição natural no Brasil (Catálogo Moure, Embrapa, Guia ITV e literatura científica registrada).
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <button
              id="btn-toggle-admin-bio-review"
              type="button"
              onClick={() => setShowAdminReviewPanel((prev) => !prev)}
              className={`font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-1.5 shadow-xs transition-all whitespace-nowrap cursor-pointer border ${
                showAdminReviewPanel
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-700'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Revisão Biológica ({safetyAlertsCount} alertas)</span>
            </button>
          )}

          <button
            id="btn-quick-compare-custom"
            onClick={() => handleOpenCustomComparison()}
            className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-xs transition-all whitespace-nowrap cursor-pointer"
            title="Selecione 2 espécies quaisquer para comparar fotos, entradas e morfologia lado a lado"
          >
            <ArrowRightLeft className="w-4 h-4 text-stone-950" />
            <span>Comparação Rápida</span>
          </button>

          <button
            id="btn-compare-similar-species"
            onClick={() => handleOpenComparison()}
            className="bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-xs transition-all whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Pares Semelhantes</span>
          </button>

          <button
            id="btn-grounding-search-google"
            onClick={() =>
              handleOpenGroundingSearch('Identificação e catálogo das espécies de abelhas sem ferrão do Brasil Meliponini', 'all')
            }
            className="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-500/50 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-xs transition-all whitespace-nowrap cursor-pointer"
          >
            <Globe className="w-4 h-4 text-emerald-300" />
            <span>Pesquisa Grounded</span>
          </button>

          {onOpenAiAdvisor && (
            <button
              id="btn-open-melibot-advisor"
              onClick={() =>
                onOpenAiAdvisor('Quais são as espécies de abelhas sem ferrão nativas da minha região e quais cuidados legais e de segurança são essenciais?')
              }
              className="bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700 font-bold px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-xs transition-all whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>MeliBot IA</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin-only Biological Review Queue */}
      {isAdmin && showAdminReviewPanel && (
        <SpeciesBiologicalReviewPanel
          evaluatedSpecies={evaluatedSpeciesList}
          hives={hives}
          overrides={bioOverrides}
          onSaveOverride={handleSaveBioOverride}
          onResetAllOverrides={handleResetAllBioOverrides}
          onClose={() => setShowAdminReviewPanel(false)}
        />
      )}

      {/* Scientific Rigor & Legal Natural Occurrence Banner */}
      <div className="bg-gradient-to-r from-emerald-950/90 via-stone-900 to-amber-950/90 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/40 shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-stone-100 text-xs sm:text-sm">
                Rigor Taxonômico, Segurança de Manejo e Ocorrência Natural (CONAMA 496/2020)
              </span>
            </div>
            <p className="text-stone-300 text-[11px] mt-0.5 leading-relaxed">
              Referências taxonômicas e de distribuição conferidas no <strong>Catálogo Moure (Camargo & Pedro, 2013)</strong>, <strong>Embrapa</strong>, <strong>Guia ITV (Costa, 2019)</strong> e demais fontes registradas em cada ficha. Dados sem fonte primária registrada ficam marcados como <strong>a verificar</strong>. Verifique a legislação vigente (CONAMA 496/2020) e a ocorrência natural da espécie no seu estado/região antes de criar ou transportar colmeias.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
          <a
            href="https://moure.cria.org.br/catalogue"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/50 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            title="Consultar Catálogo de Abelhas Moure (CRIA / UFPR)"
          >
            <Globe className="w-3 h-3 text-amber-400" />
            <span>Catálogo Moure</span>
            <ExternalLink className="w-3 h-3 text-amber-300" />
          </a>
        </div>
      </div>

      {/* Honest Group Summary Cards (strictly distinguishing taxonomic Melipona vs didactic groupings, summing to total) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          id="tab-group-todos"
          onClick={() => {
            setSelectedGroup('todos');
            setSelectedGenus('todos');
            setSelectedQuickTag('todos');
          }}
          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
            selectedGroup === 'todos' && selectedGenus === 'todos' && selectedQuickTag === 'todos'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-600 shadow-xs'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-amber-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
            Catálogo Completo
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {visibleSpeciesList.length}
            </span>
            <span className="text-[11px] text-amber-800 dark:text-amber-400 font-semibold">
              {genusOptions.length} gêneros reais
            </span>
          </div>
        </div>

        <div
          id="tab-group-melipona"
          onClick={() => {
            setSelectedGroup('melipona');
            setSelectedGenus('todos');
          }}
          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
            selectedGroup === 'melipona'
              ? 'bg-yellow-50 dark:bg-yellow-950/40 border-yellow-400 dark:border-yellow-600 shadow-xs'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-yellow-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-800 dark:text-yellow-400 block">
            Gênero Melipona
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {meliponaCount}
            </span>
            <span className="text-[10px] text-yellow-800 dark:text-yellow-400 font-medium">
              Grupo taxonômico real
            </span>
          </div>
        </div>

        <div
          id="tab-group-trigona"
          onClick={() => {
            setSelectedGroup('trigona');
            setSelectedGenus('todos');
          }}
          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
            selectedGroup === 'trigona'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 dark:border-amber-600 shadow-xs'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-amber-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block">
            Demais Trigonini
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {trigonaCount}
            </span>
            <span className="text-[10px] text-amber-800 dark:text-amber-400 font-medium">
              Agrupamento didático
            </span>
          </div>
        </div>

        <div
          id="tab-group-plebeia"
          onClick={() => {
            setSelectedGroup('plebeia');
            setSelectedGenus('todos');
          }}
          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
            selectedGroup === 'plebeia'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 shadow-xs'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-emerald-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
            Pequeno Porte / Mirins
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-serif text-stone-900 dark:text-stone-100">
              {plebeiaCount}
            </span>
            <span className="text-[10px] text-emerald-800 dark:text-emerald-400 font-medium">
              Agrupamento didático
            </span>
          </div>
        </div>
      </div>

      {/* Quick Tag Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <Tag className="w-4 h-4 text-stone-400 shrink-0 ml-1" />
        {quickTags.map((tag) => (
          <button
            key={tag.id}
            id={`quick-tag-${tag.id}`}
            onClick={() => setSelectedQuickTag(tag.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
              selectedQuickTag === tag.id
                ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-amber-400'
            }`}
          >
            {tag.label}
          </button>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
            <input
              id="input-search-species"
              type="text"
              placeholder="Buscar por nome popular, científico, gênero, ninho, UF..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 py-2.5 px-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 font-medium"
            />
            {searchQuery && (
              <button
                id="btn-clear-species-search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-xs font-bold"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Controls: Real Genus, Safety, State, Difficulty, Sort & Layout */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Real Taxonomic Genus Filter */}
            <select
              id="select-filter-genus"
              aria-label="Filtrar por Gênero Científico"
              value={selectedGenus}
              onChange={(e) => {
                setSelectedGenus(e.target.value);
                if (e.target.value !== 'todos') setSelectedGroup('todos');
              }}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold focus:ring-2 focus:ring-amber-500 cursor-pointer ${
                selectedGenus !== 'todos'
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200'
                  : 'border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100'
              }`}
            >
              <option value="todos">Gênero Científico: Todos ({genusOptions.length})</option>
              {genusOptions.map(([genus, count]) => (
                <option key={genus} value={genus}>
                  {genus} ({count})
                </option>
              ))}
            </select>

            {/* Management Safety Class Filter */}
            <select
              id="select-filter-safety"
              aria-label="Filtrar por Segurança de Manejo"
              value={selectedSafety}
              onChange={(e) => setSelectedSafety(e.target.value as ManagementSafetyClass | 'todos')}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold focus:ring-2 focus:ring-amber-500 cursor-pointer ${
                selectedSafety !== 'todos'
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200'
                  : 'border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100'
              }`}
            >
              <option value="todos">Segurança / Manejo: Todos</option>
              <option value="comum_docil">Comum / Dócil</option>
              <option value="defensiva_experiente">Defensiva (Experiente)</option>
              <option value="nao_recomendada">Não Recomendada</option>
              <option value="cleptoparasita">Cleptoparasita</option>
            </select>

            {/* State (UF) Filter */}
            <select
              id="select-filter-uf"
              aria-label="Filtrar por Estado (UF)"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value as UFCode | 'todos')}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold focus:ring-2 focus:ring-amber-500 cursor-pointer ${
                selectedState !== 'todos'
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200'
                  : 'border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100'
              }`}
            >
              <option value="todos">Estado (UF): Todos</option>
              {sortedUfList.map((st) => (
                <option key={st.uf} value={st.uf}>
                  {st.uf} — {st.name} ({stateSpeciesCounts[st.uf] || 0})
                </option>
              ))}
            </select>

            {/* Interactive Brazil Map Toggle Button */}
            <button
              type="button"
              id="btn-toggle-brazil-map"
              onClick={() => setShowBrazilMap((prev) => !prev)}
              className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                showBrazilMap || selectedState !== 'todos'
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700'
                  : 'bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 border-stone-300 dark:border-stone-700'
              }`}
              title="Abrir ou ocultar mapa interativo de distribuição por Estado (UF)"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{showBrazilMap ? 'Ocultar Mapa' : 'Mapa do Brasil'}</span>
            </button>

            {/* Difficulty Filter */}
            <select
              id="select-filter-difficulty"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="py-2 px-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-bold focus:ring-2 focus:ring-amber-500"
            >
              <option value="todos">Dificuldade</option>
              <option value="Fácil">Fácil</option>
              <option value="Média">Média</option>
              <option value="Avançada">Avançada</option>
            </select>

            {/* Sort Dropdown */}
            <select
              id="select-sort-species"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="py-2 px-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-bold focus:ring-2 focus:ring-amber-500"
            >
              <option value="name-asc">Nome (A - Z)</option>
              <option value="name-desc">Nome (Z - A)</option>
              <option value="genus">Gênero Científico (A - Z)</option>
              <option value="safety">Alertas de Segurança Primeiro</option>
              <option value="difficulty">Dificuldade de Manejo</option>
            </select>

            {/* Layout Toggle Buttons */}
            <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-0.5 rounded-xl border border-stone-200 dark:border-stone-700">
              <button
                id="btn-layout-grid"
                onClick={() => setViewLayout('grid')}
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  viewLayout === 'grid'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Visualização em Cards Detalhados"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              <button
                id="btn-layout-gallery"
                onClick={() => setViewLayout('gallery')}
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  viewLayout === 'gallery'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Visualização em Galeria Fotográfica"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                id="btn-layout-compact"
                onClick={() => setViewLayout('compact')}
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  viewLayout === 'compact'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title="Visualização em Lista Compacta"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Summary */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800 text-xs">
            <div className="flex items-center gap-2 flex-wrap text-stone-600 dark:text-stone-300">
              <span className="text-stone-400 font-medium">Filtros ativos:</span>
              {selectedGenus !== 'todos' && (
                <span className="font-semibold text-amber-800 dark:text-amber-300 font-mono italic">
                  Gênero: {selectedGenus}
                </span>
              )}
              {selectedSafety !== 'todos' && (
                <span className="font-semibold text-rose-800 dark:text-rose-300">
                  · Segurança: {MANAGEMENT_SAFETY_META[selectedSafety].shortLabel}
                </span>
              )}
              {selectedState !== 'todos' && (
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  · UF: {selectedState} ({getStateByCode(selectedState)?.name})
                </span>
              )}
              {selectedGroup !== 'todos' && (
                <span className="font-semibold text-amber-800 dark:text-amber-300">
                  · Agrupamento: {selectedGroup === 'melipona' ? 'Gênero Melipona' : selectedGroup === 'trigona' ? 'Demais Trigonini' : 'Pequeno porte / Mirins'}
                </span>
              )}
              {selectedDifficulty !== 'todos' && (
                <span className="font-semibold text-amber-800 dark:text-amber-300">
                  · Dificuldade: {selectedDifficulty}
                </span>
              )}
              {selectedQuickTag !== 'todos' && (
                <span className="font-semibold text-amber-800 dark:text-amber-300">
                  · {quickTags.find((t) => t.id === selectedQuickTag)?.label}
                </span>
              )}
              {searchQuery && (
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  · Busca: "{searchQuery}"
                </span>
              )}
            </div>

            <button
              id="btn-reset-all-filters"
              onClick={() => {
                setSelectedState('todos');
                setSelectedGroup('todos');
                setSelectedGenus('todos');
                setSelectedSafety('todos');
                setSelectedDifficulty('todos');
                setSelectedQuickTag('todos');
                setSearchQuery('');
              }}
              className="text-amber-700 dark:text-amber-400 hover:underline font-bold shrink-0 cursor-pointer"
            >
              Resetar ({filteredSpecies.length} resultados)
            </button>
          </div>
        )}
      </div>

      {/* Expandable Interactive Brazil UF Distribution Map */}
      {showBrazilMap && (
        <BrazilDistributionMap
          mode="filter"
          selectedState={selectedState}
          onSelectState={(uf) => setSelectedState(uf)}
          stateCounts={stateSpeciesCounts}
          totalSpeciesCount={visibleSpeciesList.length}
          unverifiedCount={unverifiedDistributionCount}
        />
      )}

      {/* No Results State */}
      {filteredSpecies.length === 0 ? (
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-12 text-center border border-stone-200 dark:border-stone-800 space-y-3">
          <BookOpen className="w-12 h-12 text-stone-300 dark:text-stone-700 mx-auto" />
          <h3 className="text-lg font-bold text-stone-700 dark:text-stone-300">Nenhuma espécie encontrada</h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto">
            Tente alterar o termo de busca ou resetar os filtros selecionados para exibir todas as {visibleSpeciesList.length} espécies catalogadas.
          </p>
        </div>
      ) : viewLayout === 'grid' ? (
        /* 1. DETAILED RESPONSIVE CARD GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="species-grid-view">
          {filteredSpecies.map((species, idx) => {
            const speciesHives = hives.filter((h) => h.speciesId === species.id);
            const isSelectedForCompare = selectedForCompare.includes(species.id);
            const safetyMeta = MANAGEMENT_SAFETY_META[species.managementSafety];
            const boxDisplay = getPublicBoxModelDisplay(species);
            const honeyDisplay = getPublicHoneyYieldDisplay(species);
            const flightDisplay = getPublicFlightRangeDisplay(species);
            const distDisplay = getPublicDistributionDisplay(species);
            const isBlocked = isSpeciesBlockedForCommonHive(species);
            const needsConfirm = requiresHiveSafetyConfirmation(species);

            return (
              <div
                key={species.id}
                id={`species-card-${species.id}`}
                className={`bg-white dark:bg-stone-900 rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group ${
                  isSelectedForCompare
                    ? 'border-amber-500 ring-2 ring-amber-500/30'
                    : isBlocked
                    ? 'border-rose-300 dark:border-rose-800/80'
                    : 'border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-500'
                }`}
              >
                {/* Visual Header with Photography */}
                <div className="relative border-b border-stone-200 dark:border-stone-800">
                  <SpeciesImage
                    species={species}
                    aspectRatioClass="aspect-16/10"
                    priority={idx < 4}
                    onOpenGroundingPhotos={() =>
                      handleOpenGroundingSearch(
                        `Fotos e identificação de abelha ${species.popularName} (${species.scientificName})`,
                        'photos'
                      )
                    }
                    onClick={() => handleOpenSpeciesDetail(species)}
                  />

                  {/* Safety Classification Badge */}
                  <div className="absolute top-2.5 left-2.5 z-20 pointer-events-none flex flex-wrap gap-1">
                    <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border shadow-sm ${safetyMeta.badgeClass}`}>
                      {safetyMeta.shortLabel}
                    </span>
                  </div>

                  {/* Plantel Badge if User has Hives */}
                  {speciesHives.length > 0 && (
                    <div className="absolute top-2.5 right-2.5 z-20 pointer-events-none">
                      <span className="bg-amber-500 text-stone-950 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{speciesHives.length} no plantel</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Content Area */}
                <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                  <div>
                    {/* Header: Name & Scientific */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="cursor-pointer flex-1" onClick={() => handleOpenSpeciesDetail(species)}>
                        <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 font-serif leading-tight group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                          {species.popularName}
                        </h3>
                        <p className="text-xs text-amber-800 dark:text-amber-400 font-mono italic mt-0.5">
                          {species.scientificName}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          id={`btn-toggle-compare-${species.id}`}
                          onClick={() => handleToggleSelectForCompare(species.id)}
                          className={`text-[10px] font-bold px-2 py-1 rounded-lg border flex items-center gap-1 transition-colors cursor-pointer ${
                            isSelectedForCompare
                              ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                              : 'bg-stone-100 dark:bg-stone-800 hover:bg-amber-100 dark:hover:bg-amber-950/80 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-700'
                          }`}
                          title={isSelectedForCompare ? 'Remover da comparação' : 'Adicionar à comparação lado a lado'}
                        >
                          <ArrowRightLeft className="w-3 h-3" />
                          <span>{isSelectedForCompare ? 'Selecionada' : 'Comparar'}</span>
                        </button>

                        {species.similarSpeciesDiff && (
                          <button
                            id={`btn-diff-${species.id}`}
                            onClick={() => handleOpenComparison(species.id)}
                            className="bg-amber-100 dark:bg-amber-950/80 hover:bg-amber-200 text-amber-900 dark:text-amber-200 text-[10px] font-bold px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-700/80 flex items-center gap-1 transition-colors cursor-pointer"
                            title={`Diferenciar de ${species.similarSpeciesDiff.compareWith}`}
                          >
                            <SlidersHorizontal className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                            <span>Par</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* National Distribution & Taxonomy Status Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                          distDisplay.isVerified
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                        }`}
                        title={
                          distDisplay.isVerified
                            ? `${distDisplay.fullText} · Fonte: ${distDisplay.source}`
                            : 'Distribuição estadual sem fonte delimitada no catálogo'
                        }
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{distDisplay.compactLabel}</span>
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                        {species.genus}
                      </span>
                      {species.taxonomyStatus !== 'verificado' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                          Taxonomia a verificar
                        </span>
                      )}
                    </div>

                    {/* Short Description */}
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed mt-2.5 line-clamp-3">
                      {species.description}
                    </p>

                    {/* Management Safety or Field Rescue Callout */}
                    {(species.managementSafety !== 'comum_docil' || species.fieldAlert) && (
                      <div className={`mt-2.5 p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${safetyMeta.bannerClass}`}>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="font-semibold leading-snug">
                          {species.fieldAlert ? species.fieldAlert.title : safetyMeta.label}
                        </span>
                      </div>
                    )}

                    {/* Technical Specifications Grid */}
                    <div className="bg-stone-50 dark:bg-stone-800/80 p-3 rounded-xl border border-stone-200 dark:border-stone-700/80 text-xs space-y-2 mt-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1 text-[11px] shrink-0">
                          <Box className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Caixa / Manejo:
                        </span>
                        <div className="text-right">
                          <strong className="text-stone-900 dark:text-stone-100 font-mono font-bold text-[11px] block">
                            {boxDisplay.text}
                          </strong>
                          {!boxDisplay.isNonCultivated && (
                            <span
                              className={`text-[10px] block ${
                                boxDisplay.isSourced
                                  ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                  : 'text-stone-500 dark:text-stone-400 italic'
                              }`}
                            >
                              {boxDisplay.shortNote}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1 text-[11px] shrink-0">
                          <Droplets className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Mel:
                        </span>
                        <strong
                          className={`text-[11px] text-right ${
                            honeyDisplay.isNonProducer
                              ? 'text-rose-800 dark:text-rose-300'
                              : honeyDisplay.isSourced
                              ? 'text-amber-800 dark:text-amber-400'
                              : 'text-stone-500 dark:text-stone-400 italic font-medium'
                          }`}
                        >
                          {honeyDisplay.text}
                        </strong>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1 text-[11px] shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Temperamento:
                        </span>
                        <strong className="text-stone-900 dark:text-stone-100 font-bold text-[11px]">
                          {species.aggressiveness} ({species.difficulty})
                        </strong>
                      </div>

                      <div className="flex items-start justify-between gap-2 text-[11px]">
                        <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1 shrink-0">
                          <Wind className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Raio de Voo:
                        </span>
                        <span
                          className={`text-right ${
                            flightDisplay.isSourced
                              ? 'text-stone-700 dark:text-stone-300 font-bold font-mono'
                              : 'text-stone-500 dark:text-stone-400 italic'
                          }`}
                        >
                          {flightDisplay.text}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Buttons */}
                  <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        id={`btn-pasto-${species.id}`}
                        onClick={() =>
                          handleOpenGroundingSearch(
                            `Principais plantas flores arvores e pasto floral meliponófilo preferido para abelha ${species.popularName} (${species.scientificName})`,
                            'pasto'
                          )
                        }
                        className="bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px] py-1.5 px-1.5 rounded-xl flex items-center justify-center space-x-1 transition-colors cursor-pointer"
                        title="Principais plantas e pasto floral preferido desta espécie"
                      >
                        <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">Pasto Floral</span>
                      </button>

                      <button
                        id={`btn-care-${species.id}`}
                        onClick={() =>
                          handleOpenGroundingSearch(
                            `Dicas de manejo multiplicação divisão de enxame e alimentação para abelha ${species.popularName} (${species.scientificName})`,
                            'care'
                          )
                        }
                        className="bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800 font-bold text-[11px] py-1.5 px-1.5 rounded-xl flex items-center justify-center space-x-1 transition-colors cursor-pointer"
                        title="Manejo, multiplicação e cuidados de campo"
                      >
                        <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="truncate">Manejo</span>
                      </button>

                      <button
                        id={`btn-detail-${species.id}`}
                        onClick={() => handleOpenSpeciesDetail(species)}
                        className="bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 font-bold text-[11px] py-1.5 px-1.5 rounded-xl flex items-center justify-center space-x-1 transition-colors cursor-pointer"
                        title="Ver fotos detalhadas e ficha morfológica"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="truncate">Morfologia</span>
                      </button>
                    </div>

                    {/* Hive Registration Action OR Strong Safety Block */}
                    {onSelectSpeciesForNewHive &&
                      (isBlocked ? (
                        <div className="w-full py-2 px-3 rounded-xl border bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-200 font-bold text-[11px] flex items-center justify-center gap-1.5 text-center">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-rose-700 dark:text-rose-400" />
                          <span>
                            {species.managementSafety === 'cleptoparasita'
                              ? 'Cleptoparasita — não cadastrar para produção'
                              : 'Não recomendada para criação comum'}
                          </span>
                        </div>
                      ) : (
                        <button
                          id={`btn-add-hive-${species.id}`}
                          onClick={() => handleRequestNewHive(species)}
                          className={`w-full py-2 px-3 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                            needsConfirm
                              ? 'bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-200/80 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-700'
                              : 'bg-stone-100 dark:bg-stone-800 hover:bg-amber-500 hover:text-stone-950 dark:hover:bg-amber-500 dark:hover:text-stone-950 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 group-hover:border-amber-400'
                          }`}
                        >
                          {needsConfirm ? <ShieldAlert className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>
                            {speciesHives.length > 0
                              ? `Cadastrar +1 Colmeia (${speciesHives.length} no plantel)`
                              : needsConfirm
                              ? 'Cadastrar Colmeia (c/ Confirmação)'
                              : `Cadastrar Colmeia de ${species.popularName}`}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : viewLayout === 'gallery' ? (
        /* 2. VISUAL PHOTO GALLERY VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="species-gallery-view">
          {filteredSpecies.map((species, idx) => {
            const isSelectedForCompare = selectedForCompare.includes(species.id);
            const safetyMeta = MANAGEMENT_SAFETY_META[species.managementSafety];
            const honeyDisplay = getPublicHoneyYieldDisplay(species);
            const distDisplay = getPublicDistributionDisplay(species);

            return (
              <div
                key={species.id}
                id={`gallery-card-${species.id}`}
                className={`bg-white dark:bg-stone-900 rounded-2xl border overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group ${
                  isSelectedForCompare
                    ? 'border-amber-500 ring-2 ring-amber-500/30'
                    : 'border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-500'
                }`}
              >
                <div className="relative">
                  <SpeciesImage
                    species={species}
                    aspectRatioClass="aspect-4/3"
                    priority={idx < 8}
                    onOpenGroundingPhotos={() => handleOpenGroundingSearch(`Fotos de ${species.popularName}`, 'photos')}
                    onClick={() => handleOpenSpeciesDetail(species)}
                  />

                  <div className="absolute top-2 left-2 z-20 pointer-events-none">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-xs ${safetyMeta.badgeClass}`}>
                      {safetyMeta.shortLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleSelectForCompare(species.id);
                    }}
                    className={`absolute top-2 right-2 z-20 p-1.5 rounded-lg border text-[10px] font-bold shadow-sm backdrop-blur-md transition-colors cursor-pointer ${
                      isSelectedForCompare
                        ? 'bg-amber-500 text-stone-950 border-amber-600'
                        : 'bg-black/70 hover:bg-black/90 text-stone-200 border-white/20'
                    }`}
                    title={isSelectedForCompare ? 'Remover da comparação' : 'Comparar'}
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div
                  className="p-3.5 flex flex-col justify-between flex-1 space-y-2 cursor-pointer"
                  onClick={() => handleOpenSpeciesDetail(species)}
                >
                  <div>
                    <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100 font-serif group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                      {species.popularName}
                    </h3>
                    <p className="text-[11px] text-amber-800 dark:text-amber-400 font-mono italic">
                      {species.scientificName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] text-stone-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800">
                    <span className="truncate" title={distDisplay.fullText}>{distDisplay.compactLabel}</span>
                    <span className="truncate font-semibold text-right shrink-0">{honeyDisplay.isNonProducer ? 'Não melífera' : 'Ver ficha'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 3. COMPACT LIST VIEW */
        <div
          className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs divide-y divide-stone-100 dark:divide-stone-800"
          id="species-compact-view"
        >
          {filteredSpecies.map((species, idx) => {
            const speciesHives = hives.filter((h) => h.speciesId === species.id);
            const isSelectedForCompare = selectedForCompare.includes(species.id);
            const safetyMeta = MANAGEMENT_SAFETY_META[species.managementSafety];
            const boxDisplay = getPublicBoxModelDisplay(species);
            const distDisplay = getPublicDistributionDisplay(species);
            const isBlocked = isSpeciesBlockedForCommonHive(species);
            const needsConfirm = requiresHiveSafetyConfirmation(species);

            return (
              <div
                key={species.id}
                id={`compact-row-${species.id}`}
                className={`p-3.5 sm:p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isSelectedForCompare ? 'bg-amber-500/10' : 'hover:bg-amber-50/40 dark:hover:bg-amber-950/20'
                }`}
              >
                <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-stone-200 dark:border-stone-700">
                    <SpeciesImage
                      species={species}
                      aspectRatioClass="aspect-square"
                      priority={idx < 6}
                      showControls={false}
                      onClick={() => handleOpenSpeciesDetail(species)}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3
                        onClick={() => handleOpenSpeciesDetail(species)}
                        className="font-bold text-base text-stone-900 dark:text-stone-100 font-serif hover:text-amber-800 dark:hover:text-amber-400 transition-colors cursor-pointer"
                      >
                        {species.popularName}
                      </h3>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${safetyMeta.badgeClass}`}>
                        {safetyMeta.shortLabel}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          distDisplay.isVerified
                            ? 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                        }`}
                        title={distDisplay.fullText}
                      >
                        {distDisplay.compactLabel}
                      </span>
                    </div>

                    <p className="text-xs text-amber-800 dark:text-amber-400 font-mono italic">
                      {species.scientificName}
                    </p>

                    <div className="flex items-center gap-3 mt-1.5 text-xs text-stone-500 dark:text-stone-400 flex-wrap">
                      <span className="flex items-center gap-1 font-mono">
                        <Box className="w-3 h-3 text-amber-600" />
                        {boxDisplay.text}
                        {!boxDisplay.isNonCultivated && !boxDisplay.isSourced && (
                          <span className="font-sans italic text-[10px] text-stone-400"> ({boxDisplay.shortNote})</span>
                        )}
                      </span>
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-stone-400" />
                        {species.aggressiveness}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleSelectForCompare(species.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border flex items-center gap-1 ${
                      isSelectedForCompare
                        ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                        : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>{isSelectedForCompare ? 'Selecionada' : 'Comparar'}</span>
                  </button>

                  <button
                    id={`btn-compact-view-${species.id}`}
                    onClick={() => handleOpenSpeciesDetail(species)}
                    className="bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-stone-200 dark:border-stone-700"
                  >
                    Ver Ficha
                  </button>

                  {onSelectSpeciesForNewHive && !isBlocked && (
                    <button
                      id={`btn-compact-add-${species.id}`}
                      onClick={() => handleRequestNewHive(species)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-xs ${
                        needsConfirm
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                      }`}
                    >
                      {needsConfirm ? <ShieldAlert className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{speciesHives.length > 0 ? `+1 (${speciesHives.length})` : needsConfirm ? 'Cadastrar*' : 'Cadastrar'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Comparison Dock */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 inset-x-4 max-w-2xl mx-auto z-40 bg-stone-950/90 dark:bg-stone-900/95 text-stone-100 p-3 sm:p-4 rounded-2xl border border-amber-500/50 shadow-2xl backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl shrink-0">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-1 flex-1">
              {selectedForCompare.map((id, index) => {
                const sp = speciesList.find((s) => s.id === id);
                return (
                  <div key={id} className="flex items-center gap-2">
                    {index > 0 && <span className="text-amber-400 font-bold text-xs uppercase">vs</span>}
                    <span className="bg-stone-800 text-stone-200 text-xs font-bold px-2.5 py-1 rounded-lg border border-stone-700 whitespace-nowrap">
                      {sp?.popularName || id}
                    </span>
                  </div>
                );
              })}
              {selectedForCompare.length === 1 && (
                <span className="text-[11px] text-stone-400 italic">(Selecione +1 espécie para comparar)</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleClearCompare}
              className="px-3 py-2 text-stone-400 hover:text-stone-200 text-xs font-semibold cursor-pointer"
            >
              Limpar
            </button>
            <button
              type="button"
              id="btn-launch-compare-dock"
              onClick={handleLaunchCompareFromDock}
              className="flex-1 sm:flex-none px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Comparar Lado a Lado</span>
            </button>
          </div>
        </div>
      )}

      {/* Safety & Legality Confirmation Modal */}
      <HiveRegistrationSafetyModal
        species={safetyConfirmSpecies}
        isOpen={Boolean(safetyConfirmSpecies)}
        onClose={() => setSafetyConfirmSpecies(null)}
        onConfirmProceed={(speciesId) => {
          onSelectSpeciesForNewHive?.(speciesId);
        }}
      />

      {/* Species Detail & Photo Gallery Modal */}
      <SpeciesDetailModal
        species={selectedSpeciesForDetail}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onOpenGroundingSearch={handleOpenGroundingSearch}
        onSelectForHive={onSelectSpeciesForNewHive}
      />

      {/* Similar Species Comparison Modal */}
      <SimilarSpeciesComparisonModal
        isOpen={isComparisonModalOpen}
        onClose={() => setIsComparisonModalOpen(false)}
        initialComparisonId={selectedComparisonId}
        initialTab={comparisonModalTab}
        initialSpeciesAId={customSpeciesAId}
        initialSpeciesBId={customSpeciesBId}
        onSelectSpeciesForNewHive={onSelectSpeciesForNewHive}
        onOpenSpeciesDetail={handleOpenSpeciesDetail}
      />

      {/* Flora & Grounding Search Modal */}
      <FloraSearchGroundingModal
        isOpen={isGroundingModalOpen}
        onClose={() => setIsGroundingModalOpen(false)}
        initialQuery={groundingSearchQuery}
        initialSearchType={groundingSearchType}
      />
    </div>
  );
};
