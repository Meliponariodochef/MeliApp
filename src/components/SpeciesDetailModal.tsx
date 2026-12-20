import React, { useMemo, useState } from 'react';
import {
  X,
  Camera,
  Box,
  Droplets,
  ShieldCheck,
  ShieldAlert,
  Layers,
  Compass,
  Wind,
  Calendar,
  Globe,
  HeartHandshake,
  Info,
  Plus,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { BeeSpecies } from '../types';
import { SpeciesImage } from './SpeciesImage';
import { BrazilDistributionMap } from './BrazilDistributionMap';
import { CerumenPotsIcon, NestEntranceIcon } from './AsfIcons';
import { HiveRegistrationSafetyModal } from './HiveRegistrationSafetyModal';
import {
  evaluateBeeSpecies,
  getPublicBodySizeDisplay,
  getPublicBoxModelDisplay,
  getPublicDistributionDisplay,
  getPublicFlightRangeDisplay,
  getPublicHoneyYieldDisplay,
  isSpeciesBlockedForCommonHive,
  loadSpeciesBiologicalOverrides,
  MANAGEMENT_SAFETY_META,
  requiresHiveSafetyConfirmation,
} from '../utils/biologicalAudit';

interface SpeciesDetailModalProps {
  species: BeeSpecies | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenGroundingSearch: (query: string, mode: 'pasto' | 'care' | 'photos' | 'all') => void;
  onSelectForHive?: (speciesId: string) => void;
}

export const SpeciesDetailModal: React.FC<SpeciesDetailModalProps> = ({
  species,
  isOpen,
  onClose,
  onOpenGroundingSearch,
  onSelectForHive,
}) => {
  const [activePhotoTab, setActivePhotoTab] = useState<'worker' | 'entry' | 'nest' | 'diagram'>('worker');
  const [showSafetyConfirm, setShowSafetyConfirm] = useState(false);

  const evaluated = useMemo(() => {
    if (!species) return null;
    const overrides = loadSpeciesBiologicalOverrides();
    return evaluateBeeSpecies(species, overrides[species.id]);
  }, [species]);

  if (!isOpen || !species || !evaluated) return null;

  const safetyMeta = MANAGEMENT_SAFETY_META[evaluated.managementSafety];
  const boxDisplay = getPublicBoxModelDisplay(evaluated);
  const bodySizeDisplay = getPublicBodySizeDisplay(evaluated);
  const honeyDisplay = getPublicHoneyYieldDisplay(evaluated);
  const flightDisplay = getPublicFlightRangeDisplay(evaluated);
  const distDisplay = getPublicDistributionDisplay(evaluated);
  const isBlockedForCommonHive = isSpeciesBlockedForCommonHive(evaluated);
  const needsConfirmation = requiresHiveSafetyConfirmation(evaluated);

  const handleRequestAddHive = () => {
    if (!onSelectForHive || isBlockedForCommonHive) return;
    if (needsConfirmation) {
      setShowSafetyConfirm(true);
      return;
    }
    onSelectForHive(species.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="flex items-center justify-between p-5 border-b border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/50">
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs shrink-0 ${species.avatarBg}`}
              title="Potes de cerume — Meliponini (Abelha Sem Ferrão)"
            >
              <CerumenPotsIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold font-serif text-stone-900 dark:text-stone-100">
                  {species.popularName}
                </h2>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${safetyMeta.badgeClass}`}>
                  {safetyMeta.shortLabel}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                  Gênero {evaluated.genus}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                <p className="text-xs text-amber-800 dark:text-amber-400 font-mono italic">
                  {species.scientificName}
                </p>
                {evaluated.taxonomyStatus !== 'verificado' && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                    Taxonomia: a verificar
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Fechar ficha da espécie"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Management Safety Banner (for Cleptoparasita / Não Recomendada / Defensiva) */}
          {evaluated.managementSafety !== 'comum_docil' && (
            <div className={`p-4 rounded-2xl border flex items-start gap-3 ${safetyMeta.bannerClass}`}>
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  {safetyMeta.label}
                </h4>
                <p className="text-xs leading-relaxed opacity-95">
                  {evaluated.managementSafetyReason}
                </p>
              </div>
            </div>
          )}

          {/* National Distribution & Legal Natural Occurrence Notice (CONAMA 496/2020) */}
          <div
            className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
              distDisplay.isVerified
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
            }`}
          >
            <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              {distDisplay.isVerified ? (
                <>
                  <p>
                    <strong>Distribuição registrada no Brasil:</strong> {distDisplay.fullText}.
                  </p>
                  <p className="text-[11px] opacity-90">
                    Fonte: {distDisplay.source}. Antes de criar ou transportar colmeias, confirme a ocorrência natural no seu estado/município e as normas ambientais vigentes (Resolução CONAMA 496/2020).
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Distribuição: a verificar.</strong> Ainda não há delimitação estadual fonteada registrada para esta espécie no catálogo.
                  </p>
                  <p className="text-[11px] opacity-90">
                    Antes de criar ou transportar colmeias, verifique a ocorrência natural no seu estado/região em fontes oficiais (ex.: Catálogo Moure) e a legislação ambiental vigente (Resolução CONAMA 496/2020).
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Main Photo Viewer & Selector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Main Photo Frame with SpeciesImage */}
            <div className="md:col-span-7 flex flex-col space-y-2">
              <div className="rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-800 shadow-inner">
                <SpeciesImage
                  species={species}
                  viewMode={activePhotoTab}
                  onViewModeChange={setActivePhotoTab}
                  aspectRatioClass="aspect-4/3"
                  onOpenGroundingPhotos={() =>
                    onOpenGroundingSearch(`Fotos e identificação de ${species.popularName} (${species.scientificName})`, 'photos')
                  }
                />
              </div>

              {/* Photo Selector Tabs */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <button
                  onClick={() => setActivePhotoTab('worker')}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activePhotoTab === 'worker'
                      ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-amber-400'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Operária</span>
                </button>

                <button
                  onClick={() => setActivePhotoTab('entry')}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activePhotoTab === 'entry'
                      ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-amber-400'
                  }`}
                >
                  <NestEntranceIcon className="w-3.5 h-3.5" />
                  <span>Entrada</span>
                </button>

                <button
                  onClick={() => setActivePhotoTab('nest')}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activePhotoTab === 'nest'
                      ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-amber-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Ninho</span>
                </button>

                <button
                  onClick={() => setActivePhotoTab('diagram')}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                    activePhotoTab === 'diagram'
                      ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-amber-400'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Anatomia</span>
                </button>
              </div>
            </div>

            {/* Quick Specs & Morphological Highlights */}
            <div className="md:col-span-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Ficha Técnica & Rigor Biológico
                </h4>

                <div className="bg-stone-50 dark:bg-stone-800/80 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700/80 text-xs space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                      <Box className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Caixa / Manejo:
                    </span>
                    <div className="text-right">
                      <strong className="text-stone-900 dark:text-stone-100 font-mono font-bold block">
                        {boxDisplay.text}
                      </strong>
                      {!boxDisplay.isNonCultivated && (
                        <span
                          className={`text-[10px] block mt-0.5 ${
                            boxDisplay.isSourced
                              ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                              : 'text-stone-500 dark:text-stone-400 italic'
                          }`}
                        >
                          {boxDisplay.note}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                      <Droplets className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Produção de Mel:
                    </span>
                    <strong
                      className={`text-right text-[11px] ${
                        honeyDisplay.isNonProducer
                          ? 'text-rose-800 dark:text-rose-300'
                          : honeyDisplay.isSourced
                          ? 'text-amber-800 dark:text-amber-400'
                          : 'text-stone-600 dark:text-stone-400 italic font-medium'
                      }`}
                    >
                      {honeyDisplay.text}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Temperamento:
                    </span>
                    <strong className="text-stone-900 dark:text-stone-100 font-bold text-right">
                      {species.aggressiveness} ({species.difficulty})
                    </strong>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                      <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Umidade do Mel:
                    </span>
                    <strong className="text-stone-700 dark:text-stone-300 text-right text-[11px] font-medium">
                      {honeyDisplay.isNonProducer
                        ? 'Não aplicável'
                        : evaluated.quantitativeVerified
                        ? species.honeyMoistureRange
                        : 'Sem fonte primária (a verificar)'}
                    </strong>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                      <Wind className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Raio de Voo:
                    </span>
                    <strong
                      className={`text-right text-[11px] ${
                        flightDisplay.isSourced
                          ? 'text-stone-900 dark:text-stone-100 font-mono'
                          : 'text-stone-600 dark:text-stone-400 italic font-medium'
                      }`}
                    >
                      {flightDisplay.text}
                    </strong>
                  </div>

                  {evaluated.quantitativeVerified && evaluated.quantitativeSource && (
                    <div className="text-[10px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      <strong>Fonte quantitativa:</strong> {evaluated.quantitativeSource}
                    </div>
                  )}

                  {!evaluated.quantitativeVerified && !honeyDisplay.isNonProducer && (
                    <div className="text-[10px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800">
                      Produção, umidade e raio de voo variam fortemente com região, florada, caixa e manejo; valores soltos permanecem ocultos até registro de fonte primária.
                    </div>
                  )}

                  {bodySizeDisplay && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                        <Eye className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        Tamanho da Operária:
                      </span>
                      <div className="text-right">
                        <strong className="text-stone-900 dark:text-stone-100 font-mono block">
                          {bodySizeDisplay.text}
                        </strong>
                        <span
                          className={`text-[10px] block ${
                            bodySizeDisplay.isSourced
                              ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                              : 'text-stone-500 dark:text-stone-400 italic'
                          }`}
                        >
                          {bodySizeDisplay.isSourced ? `Fonte: ${bodySizeDisplay.source}` : bodySizeDisplay.source}
                        </span>
                      </div>
                    </div>
                  )}

                  {species.swarmingPeriod && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        Enxameação:
                      </span>
                      <span className="text-stone-700 dark:text-stone-300 font-medium text-right text-[11px]">
                        {species.swarmingPeriod} (varia por região)
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-stone-200 dark:border-stone-700/60 flex items-start justify-between gap-2">
                    <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5 shrink-0">
                      <Compass className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Distribuição:
                    </span>
                    <div className="text-right">
                      <span
                        className={`text-[11px] font-medium block ${
                          distDisplay.isVerified
                            ? 'text-stone-800 dark:text-stone-200'
                            : 'text-amber-900 dark:text-amber-300 italic'
                        }`}
                      >
                        {distDisplay.fullText}
                      </span>
                      {distDisplay.isVerified && distDisplay.source && (
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block">
                          Fonte: {distDisplay.source}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                {onSelectForHive &&
                  (isBlockedForCommonHive ? (
                    <div className="w-full p-3 rounded-xl border bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-200 text-[11px] font-semibold flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
                      <span>
                        Cadastro de colmeia indisponível no Guia: {safetyMeta.label.toLowerCase()}. Ficha mantida para identificação e conservação.
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={handleRequestAddHive}
                      className={`w-full py-2.5 px-4 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        needsConfirmation
                          ? 'bg-amber-100 dark:bg-amber-950/80 hover:bg-amber-200 text-amber-950 dark:text-amber-100 border border-amber-400 dark:border-amber-700'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                      }`}
                    >
                      {needsConfirmation ? <ShieldAlert className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      <span>
                        {needsConfirmation
                          ? `Cadastrar Colmeia (Requer Confirmação)`
                          : `Cadastrar Colmeia de ${species.popularName}`}
                      </span>
                    </button>
                  ))}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      onOpenGroundingSearch(`Pasto floral plantas meliponófilas flores para ${species.popularName} (${species.scientificName})`, 'pasto')
                    }
                    className="py-2 px-3 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Pasto Floral</span>
                  </button>

                  <button
                    onClick={() =>
                      onOpenGroundingSearch(`Manejo divisão de enxame alimentação racional ${species.popularName} (${species.scientificName})`, 'care')
                    }
                    className="py-2 px-3 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <HeartHandshake className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    <span>Manejo & Divisão</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Field Rescue & Safety Alert Callout */}
          {species.fieldAlert && (
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3 ${
                species.fieldAlert.type === 'caustic'
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
              }`}
            >
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  species.fieldAlert.type === 'caustic'
                    ? 'bg-rose-200/80 dark:bg-rose-900/70 text-rose-800 dark:text-rose-200'
                    : 'bg-amber-200/80 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  {species.fieldAlert.title}
                </h4>
                <p className="text-xs leading-relaxed opacity-90">
                  {species.fieldAlert.message}
                </p>
              </div>
            </div>
          )}

          {/* Taxonomy Audit Note if present */}
          {evaluated.taxonomyNotes && (
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 text-xs text-stone-700 dark:text-stone-300">
              <strong className="text-stone-900 dark:text-stone-100">Nota taxonômica registrada:</strong>{' '}
              {evaluated.taxonomyNotes}
            </div>
          )}

          {/* Morphological and Nest Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-stone-50 dark:bg-stone-800/60 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-2">
              <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Características Morfológicas (Diagnóstico)</span>
              </h4>
              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                {species.morphologyNotes || species.description}
              </p>
            </div>

            <div className="bg-stone-50 dark:bg-stone-800/60 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-2">
              <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center gap-1.5">
                <NestEntranceIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Arquitetura do Ninho & Entrada</span>
              </h4>
              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                {species.nestEntranceNotes || `Nidificação característica em ${species.nestingType || 'ocos naturais de árvores'}.`}
              </p>
            </div>
          </div>

          {/* Visual Brazil Natural Distribution Map (shown only when distribution has registered source) */}
          {distDisplay.isVerified ? (
            <BrazilDistributionMap
              mode="species"
              highlightedStates={distDisplay.states}
              speciesName={species.popularName}
              distributionSource={distDisplay.source}
            />
          ) : (
            <div className="bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-300 dark:border-amber-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5 text-amber-950 dark:text-amber-200">
                <Compass className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                <div className="space-y-0.5">
                  <p className="font-bold">Distribuição: a verificar</p>
                  <p className="text-[11px] opacity-90 leading-relaxed">
                    O mapa por estado só é exibido quando há distribuição estadual fonteada no catálogo. Consulte a ocorrência natural do seu estado antes de criar ou transportar colmeias (CONAMA 496/2020).
                  </p>
                </div>
              </div>
              <a
                href="https://moure.cria.org.br/catalogue"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-900 hover:bg-amber-100 dark:hover:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700 font-bold text-[11px] shrink-0 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Consultar Catálogo Moure</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Similar Species Differentiation */}
          {species.similarSpeciesDiff && (
            <div className="bg-amber-50/70 dark:bg-amber-950/30 p-5 rounded-2xl border border-amber-300 dark:border-amber-800/60 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Diferenciando de: {species.similarSpeciesDiff.compareWith}</span>
                </h4>
                <span className="text-[10px] font-mono font-bold bg-amber-200/80 dark:bg-amber-900 text-amber-950 dark:text-amber-200 px-2 py-0.5 rounded-md">
                  {species.sourceCredit || 'Referência bibliográfica registrada'}
                </span>
              </div>

              <p className="text-xs text-stone-700 dark:text-stone-300">
                {species.similarSpeciesDiff.description}
              </p>

              <ul className="space-y-1.5 pt-1">
                {species.similarSpeciesDiff.keyPoints.map((point, index) => (
                  <li key={index} className="text-xs text-stone-800 dark:text-stone-200 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Institutional Photographic Sources & Scientific Citations */}
          <div className="bg-stone-50 dark:bg-stone-900/90 p-4 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-3 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center gap-2 text-[11px]">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Fontes Científicas & Créditos do Acervo Fotográfico</span>
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-md">
                {evaluated.taxonomySource}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1 bg-white dark:bg-stone-800/60 p-2.5 rounded-xl border border-stone-200 dark:border-stone-700/60">
                <span className="text-stone-400 text-[10px] font-bold uppercase block">Foto da Operária</span>
                <p className="text-stone-800 dark:text-stone-200 text-xs font-medium">
                  {species.photoCredit || 'Acervo fotográfico a verificar'}
                </p>
              </div>

              <div className="space-y-1 bg-white dark:bg-stone-800/60 p-2.5 rounded-xl border border-stone-200 dark:border-stone-700/60">
                <span className="text-stone-400 text-[10px] font-bold uppercase block">Foto do Pito / Entrada</span>
                <p className="text-stone-800 dark:text-stone-200 text-xs font-medium">
                  {species.entryPhotoCredit || 'Arquitetura de entrada a verificar'}
                </p>
              </div>
            </div>

            {species.literatureReference && (
              <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                <span className="text-stone-400 text-[10px] font-bold uppercase block">Referência Bibliográfica & Autores:</span>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] font-mono mt-0.5">
                  {species.literatureReference}
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between flex-wrap gap-2">
              <span className="text-stone-500 dark:text-stone-400 text-[11px]">
                Consultar Catálogo de Abelhas Moure (CRIA / UFPR):
              </span>
              <a
                href="https://moure.cria.org.br/catalogue"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 font-bold text-[11px] transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>moure.cria.org.br</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation modal for defensive species */}
      <HiveRegistrationSafetyModal
        species={evaluated}
        isOpen={showSafetyConfirm}
        onClose={() => setShowSafetyConfirm(false)}
        onConfirmProceed={(speciesId) => {
          onSelectForHive?.(speciesId);
          onClose();
        }}
      />
    </div>
  );
};

