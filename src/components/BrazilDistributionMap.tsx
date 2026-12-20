import React, { useState, useMemo, useId } from 'react';
import { MapPin, X, ShieldCheck, Compass } from 'lucide-react';
import {
  BRAZIL_STATES,
  BrazilStateInfo,
  MACRO_REGIONS,
  MacroRegion,
  UFCode,
  getStateByCode,
  getStatesByMacroRegion,
} from '../data/brazilDistributionData';

interface BrazilDistributionMapProps {
  mode: 'filter' | 'species';
  /** For mode='species': UFs where the species naturally occurs */
  highlightedStates?: UFCode[];
  /** Species display name for contextual readout in mode='species' */
  speciesName?: string;
  /** Registered source for species distribution in mode='species' */
  distributionSource?: string;
  /** For mode='filter': currently selected UF filter ('todos' = all Brazil) */
  selectedState?: UFCode | 'todos';
  /** For mode='filter': callback when user clicks a state on the map or list */
  onSelectState?: (uf: UFCode | 'todos') => void;
  /** For mode='filter': count of cataloged species occurring in each UF */
  stateCounts?: Record<UFCode, number>;
  /** Total species in catalog */
  totalSpeciesCount?: number;
  /** Number of species currently marked as "Distribuição: a verificar" */
  unverifiedCount?: number;
}

export const BrazilDistributionMap: React.FC<BrazilDistributionMapProps> = ({
  mode,
  highlightedStates = [],
  speciesName,
  distributionSource,
  selectedState = 'todos',
  onSelectState,
  stateCounts,
  totalSpeciesCount = 24,
  unverifiedCount = 0,
}) => {
  const uid = useId().replace(/:/g, '');
  const [hoveredUf, setHoveredUf] = useState<UFCode | null>(null);
  const [activeRegionFilter, setActiveRegionFilter] = useState<MacroRegion | 'todas'>('todas');

  const highlightedSet = useMemo(() => new Set<UFCode>(highlightedStates), [highlightedStates]);

  const maxCount = useMemo(() => {
    if (!stateCounts) return totalSpeciesCount || 1;
    const values = Object.values(stateCounts) as number[];
    return Math.max(1, ...values);
  }, [stateCounts, totalSpeciesCount]);

  const inspectedUf: UFCode | null =
    hoveredUf || (mode === 'filter' && selectedState !== 'todos' ? selectedState : null);
  const inspectedState: BrazilStateInfo | undefined = inspectedUf
    ? getStateByCode(inspectedUf)
    : undefined;

  const regionGroups = useMemo(() => {
    const groups: Record<MacroRegion, UFCode[]> = {
      Norte: [],
      Nordeste: [],
      'Centro-Oeste': [],
      Sudeste: [],
      Sul: [],
    };
    highlightedStates.forEach((uf) => {
      const info = getStateByCode(uf);
      if (info) groups[info.region].push(uf);
    });
    return groups;
  }, [highlightedStates]);

  const sortedStatesForPanel = useMemo(() => {
    const base =
      activeRegionFilter === 'todas'
        ? BRAZIL_STATES
        : BRAZIL_STATES.filter((s) => s.region === activeRegionFilter);
    return [...base].sort((a, b) => a.uf.localeCompare(b.uf));
  }, [activeRegionFilter]);

  const getStateFill = (st: BrazilStateInfo): string => {
    const isHovered = hoveredUf === st.uf;

    if (mode === 'species') {
      const occurs = highlightedSet.has(st.uf);
      if (occurs) {
        return isHovered ? `url(#grad-amber-${uid})` : `url(#grad-emerald-deep-${uid})`;
      }
      return isHovered ? '#cbd5e1' : '#e5e7eb';
    }

    // Filter mode (choropleth by species richness + selected UF highlight)
    const isSelected = selectedState === st.uf;
    if (isSelected) return `url(#grad-amber-${uid})`;

    const count = stateCounts?.[st.uf] ?? 0;
    const inRegion =
      activeRegionFilter === 'todas' || st.region === activeRegionFilter;

    if (!inRegion) {
      return isHovered ? '#cbd5e1' : '#e5e7eb';
    }

    if (isHovered) return `url(#grad-amber-soft-${uid})`;

    const ratio = count / maxCount;
    if (ratio >= 0.78) return `url(#grad-emerald-rich-${uid})`;
    if (ratio >= 0.55) return `url(#grad-emerald-deep-${uid})`;
    if (ratio >= 0.32) return `url(#grad-emerald-mid-${uid})`;
    if (count > 0) return `url(#grad-emerald-light-${uid})`;
    return '#e5e7eb';
  };

  const getLabelColor = (st: BrazilStateInfo): string => {
    if (st.calloutX !== undefined) {
      const isSelected = mode === 'filter' && selectedState === st.uf;
      const isHovered = hoveredUf === st.uf;
      if (isSelected || isHovered) return '#b45309';
      if (mode === 'species') {
        return highlightedSet.has(st.uf) ? '#047857' : '#64748b';
      }
      return '#1e293b';
    }

    if (mode === 'species') {
      return highlightedSet.has(st.uf) ? '#ffffff' : '#475569';
    }
    if (selectedState === st.uf || hoveredUf === st.uf) return '#1c1917';
    const inRegion =
      activeRegionFilter === 'todas' || st.region === activeRegionFilter;
    if (!inRegion) return '#64748b';
    const ratio = (stateCounts?.[st.uf] ?? 0) / maxCount;
    return ratio >= 0.32 ? '#ffffff' : '#064e3b';
  };

  const handleStateClick = (uf: UFCode) => {
    if (mode === 'filter' && onSelectState) {
      onSelectState(selectedState === uf ? 'todos' : uf);
    } else if (mode === 'species') {
      setHoveredUf((prev) => (prev === uf ? null : uf));
    }
  };

  const calloutStates = useMemo(
    () => BRAZIL_STATES.filter((s) => s.calloutX !== undefined && s.calloutY !== undefined),
    []
  );

  return (
    <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-4 sm:p-5 space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div className="space-y-0.5">
          <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {mode === 'species'
                ? 'Mapa de Distribuição Natural no Brasil (por UF)'
                : 'Mapa Cartográfico Interativo do Brasil (por UF)'}
            </span>
          </h4>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {mode === 'species'
              ? 'Toque ou passe o cursor sobre qualquer estado para verificar o registro natural da espécie.'
              : 'Clique em um estado no mapa ou na grade ao lado para filtrar as espécies nativas da sua UF.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {mode === 'species' ? (
            <div className="text-right">
              <span className="font-mono tabular-nums text-lg font-bold text-emerald-700 dark:text-emerald-400">
                {highlightedStates.length}
              </span>
              <span className="font-mono tabular-nums text-xs text-stone-500 dark:text-stone-400 ml-1">
                / 27 UFs
              </span>
            </div>
          ) : (
            selectedState !== 'todos' &&
            onSelectState && (
              <button
                type="button"
                onClick={() => onSelectState('todos')}
                className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpar UF ({selectedState})</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Main Split: Authentic Cartographic Brazil SVG Map + Readout & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Cartographic Brazil SVG Map */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-[440px] mx-auto rounded-2xl bg-gradient-to-br from-sky-50/70 via-slate-50 to-emerald-50/40 dark:from-stone-950 dark:via-slate-950/80 dark:to-emerald-950/30 border border-stone-200/90 dark:border-stone-800 p-3 sm:p-4 relative">
            {/* Subtle cartographic title & compass marker */}
            <div className="flex items-center justify-between text-[10px] font-mono text-stone-400 dark:text-stone-500 px-1 mb-1">
              <span>MALHA ESTADUAL · IBGE</span>
              <span>OCEANO ATLÂNTICO</span>
            </div>

            <svg
              viewBox="-10 -12 678 664"
              role="img"
              aria-label={
                mode === 'species'
                  ? `Mapa cartográfico de distribuição de ${speciesName || 'espécie'} no Brasil`
                  : 'Mapa cartográfico interativo dos 27 estados do Brasil'
              }
              className="w-full h-auto select-none"
            >
              <defs>
                {/* Soft cartographic elevation shadow for the Brazilian landmass */}
                <filter id={`land-shadow-${uid}`} x="-6%" y="-6%" width="114%" height="114%">
                  <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.16" />
                </filter>

                {/* Botanical Emerald & Calibrated Amber Gradients */}
                <linearGradient id={`grad-emerald-rich-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#065f46" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>
                <linearGradient id={`grad-emerald-deep-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>
                <linearGradient id={`grad-emerald-mid-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
                <linearGradient id={`grad-emerald-light-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a7f3d0" />
                  <stop offset="100%" stopColor="#6ee7b7" />
                </linearGradient>
                <linearGradient id={`grad-amber-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
                <linearGradient id={`grad-amber-soft-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>

              {/* Delicate latitude / longitude graticule */}
              <g className="stroke-sky-200/70 dark:stroke-stone-800/80" strokeWidth="0.9" strokeDasharray="4 6">
                <line x1="-10" y1="84" x2="660" y2="84" />
                <line x1="-10" y1="242" x2="660" y2="242" />
                <line x1="-10" y1="400" x2="660" y2="400" />
                <line x1="-10" y1="558" x2="660" y2="558" />
                <line x1="148" y1="-10" x2="148" y2="648" />
                <line x1="336" y1="-10" x2="336" y2="648" />
                <line x1="524" y1="-10" x2="524" y2="648" />
              </g>

              {/* Subtle Equator & Tropic of Capricorn annotations */}
              <text x="6" y="78" fontSize="9.5" className="fill-sky-600/60 dark:fill-stone-600 font-mono">
                0° Equador
              </text>
              <text x="6" y="470" fontSize="9.5" className="fill-sky-600/60 dark:fill-stone-600 font-mono">
                23°27&apos; S
              </text>

              {/* Minimal Cartographic North Arrow (bottom-left ocean) */}
              <g transform="translate(52, 562)" className="text-stone-400 dark:text-stone-600">
                <circle cx="0" cy="0" r="22" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 3" />
                <path d="M0,-16 L5,4 L0,0 L-5,4 Z" fill="currentColor" />
                <text x="0" y="-20" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor" className="font-mono">
                  N
                </text>
              </g>

              {/* Landmass Group with Elevation Shadow */}
              <g filter={`url(#land-shadow-${uid})`}>
                {BRAZIL_STATES.map((st) => {
                  const isSelected = mode === 'filter' && selectedState === st.uf;
                  const isHovered = hoveredUf === st.uf;
                  const occurs = highlightedSet.has(st.uf);
                  const count = stateCounts?.[st.uf] ?? 0;

                  return (
                    <path
                      key={st.uf}
                      d={st.path}
                      fill={getStateFill(st)}
                      stroke={isSelected ? '#78350f' : isHovered ? '#1c1917' : '#ffffff'}
                      strokeWidth={isSelected ? 2.4 : isHovered ? 2 : 1.15}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      onMouseEnter={() => setHoveredUf(st.uf)}
                      onMouseLeave={() => setHoveredUf(null)}
                      onClick={() => handleStateClick(st.uf)}
                      className="cursor-pointer transition-colors duration-150"
                      role="button"
                      tabIndex={0}
                      aria-label={
                        mode === 'species'
                          ? `${st.name} (${st.uf}): ${occurs ? 'ocorrência natural' : 'sem registro'}`
                          : `${st.name} (${st.uf}): ${count} espécies catalogadas`
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleStateClick(st.uf);
                        }
                      }}
                    />
                  );
                })}
              </g>

              {/* Interior State UF Labels (only states without external ocean callouts) */}
              <g className="pointer-events-none">
                {BRAZIL_STATES.filter((st) => st.calloutX === undefined).map((st) => {
                  const isSelected = mode === 'filter' && selectedState === st.uf;
                  const isHovered = hoveredUf === st.uf;
                  const isDf = st.uf === 'DF';

                  return (
                    <g key={`label-${st.uf}`}>
                      {isDf && (
                        <circle
                          cx={st.labelX}
                          cy={st.labelY}
                          r={3.5}
                          fill={isSelected || isHovered ? '#b45309' : '#0f172a'}
                          stroke="#ffffff"
                          strokeWidth="1"
                        />
                      )}
                      <text
                        x={isDf ? st.labelX + 15 : st.labelX}
                        y={isDf ? st.labelY - 9 : st.labelY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={isDf ? '#0f172a' : getLabelColor(st)}
                        fontSize={isDf ? 9.5 : 12}
                        fontWeight={isSelected || isHovered ? 800 : 700}
                        className="font-mono"
                        style={
                          isDf
                            ? { paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: 3 }
                            : undefined
                        }
                      >
                        {st.uf}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Crisp Cartographic Ocean Leader Callouts for Compact Coastal States */}
              <g>
                {calloutStates.map((st) => {
                  const isSelected = mode === 'filter' && selectedState === st.uf;
                  const isHovered = hoveredUf === st.uf;
                  const occurs = highlightedSet.has(st.uf);
                  const active = isSelected || isHovered;
                  const cx = st.calloutX!;
                  const cy = st.calloutY!;

                  return (
                    <g
                      key={`callout-${st.uf}`}
                      onMouseEnter={() => setHoveredUf(st.uf)}
                      onMouseLeave={() => setHoveredUf(null)}
                      onClick={() => handleStateClick(st.uf)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={st.labelX}
                        y1={st.labelY}
                        x2={cx - 15}
                        y2={cy}
                        stroke={
                          active
                            ? '#d97706'
                            : mode === 'species' && occurs
                            ? '#059669'
                            : '#94a3b8'
                        }
                        strokeWidth={active ? 1.6 : 1}
                        strokeDasharray={active ? undefined : '2 2'}
                      />
                      <circle
                        cx={st.labelX}
                        cy={st.labelY}
                        r={active ? 3.2 : 2.2}
                        fill={
                          active
                            ? '#d97706'
                            : mode === 'species' && occurs
                            ? '#ffffff'
                            : '#64748b'
                        }
                        stroke={mode === 'species' && occurs && !active ? '#047857' : '#ffffff'}
                        strokeWidth="1"
                      />
                      <rect
                        x={cx - 14}
                        y={cy - 9}
                        width={28}
                        height={18}
                        rx={4}
                        fill={
                          isSelected
                            ? '#f59e0b'
                            : isHovered
                            ? '#fef3c7'
                            : mode === 'species' && occurs
                            ? '#059669'
                            : '#ffffff'
                        }
                        stroke={
                          isSelected || isHovered
                            ? '#b45309'
                            : mode === 'species' && occurs
                            ? '#047857'
                            : '#cbd5e1'
                        }
                        strokeWidth="1"
                      />
                      <text
                        x={cx}
                        y={cy}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={
                          isSelected
                            ? '#1c1917'
                            : isHovered
                            ? '#92400e'
                            : mode === 'species' && occurs
                            ? '#ffffff'
                            : '#334155'
                        }
                        fontSize="10.5"
                        fontWeight="800"
                        className="font-mono"
                      >
                        {st.uf}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Map Legend (text-first, explicit semantic meaning) */}
            <div className="mt-2 pt-2 border-t border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-stone-600 dark:text-stone-400">
              {mode === 'species' ? (
                <>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" />
                    <span>Ocorrência natural</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-stone-200 dark:bg-stone-700 border border-stone-300 dark:border-stone-600 inline-block" />
                    <span>Fora da área natural</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-amber-500 inline-block" />
                    <span>UF selecionada</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-emerald-700 inline-block" />
                    <span>Alta riqueza</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-xs bg-emerald-300 inline-block" />
                    <span>Menor riqueza</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Readout & Controls */}
        <div className="lg:col-span-6 space-y-4">
          {/* Active / Hovered State Telemetry Readout */}
          <div className="bg-stone-50 dark:bg-stone-800/70 rounded-xl border border-stone-200 dark:border-stone-700/80 p-3.5 space-y-1.5">
            {inspectedState ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="font-bold text-sm text-stone-900 dark:text-stone-100 truncate">
                      {inspectedState.name}
                    </span>
                    <span className="font-mono text-xs font-bold text-stone-500 dark:text-stone-400">
                      ({inspectedState.uf})
                    </span>
                  </div>
                  <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0">
                    Região {inspectedState.region}
                  </span>
                </div>

                {mode === 'species' ? (
                  <p
                    className={`text-xs font-semibold ${
                      highlightedSet.has(inspectedState.uf)
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {highlightedSet.has(inspectedState.uf)
                      ? `● Ocorrência natural confirmada para ${speciesName || 'esta espécie'}`
                      : `○ Sem registro natural principal em ${inspectedState.uf}`}
                  </p>
                ) : (
                  <p className="text-xs text-stone-700 dark:text-stone-300">
                    <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {stateCounts?.[inspectedState.uf] ?? 0}
                    </strong>{' '}
                    espécies nativas catalogadas neste estado{' '}
                    <span className="text-stone-400">·</span>{' '}
                    <span className="text-stone-500 dark:text-stone-400">
                      {selectedState === inspectedState.uf
                        ? 'Filtro ativo (clique novamente para limpar)'
                        : 'Clique para filtrar'}
                    </span>
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-stone-600 dark:text-stone-300">
                  {mode === 'species' ? (
                    <span>
                      Presente em{' '}
                      <strong className="font-mono tabular-nums text-stone-900 dark:text-stone-100">
                        {highlightedStates.length}
                      </strong>{' '}
                      {highlightedStates.length === 1 ? 'estado brasileiro' : 'estados brasileiros'}
                      {highlightedStates.length === 27 ? ' (ocorrência nacional)' : ''}.
                    </span>
                  ) : (
                    <span>
                      Exibindo todo o Brasil (
                      <strong className="font-mono tabular-nums text-stone-900 dark:text-stone-100">
                        {totalSpeciesCount}
                      </strong>{' '}
                      espécies no catálogo). Selecione uma UF para filtrar por distribuição fonteada
                      {unverifiedCount > 0
                        ? ` (${unverifiedCount} espécie(s) com distribuição a verificar não entram nas contagens por UF).`
                        : '.'}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mode-Specific Details */}
          {mode === 'species' ? (
            <div className="space-y-3">
              {/* Unboxed regional breakdown */}
              <div className="space-y-2 text-xs">
                {MACRO_REGIONS.map((region) => {
                  const ufs = regionGroups[region];
                  if (ufs.length === 0) return null;
                  return (
                    <div
                      key={region}
                      className="flex items-baseline justify-between gap-3 py-1.5 border-b border-stone-100 dark:border-stone-800 last:border-b-0"
                    >
                      <span className="text-stone-500 dark:text-stone-400 font-semibold shrink-0">
                        {region}
                      </span>
                      <span className="font-mono text-stone-800 dark:text-stone-200 font-semibold text-right">
                        {[...ufs].sort().join(' · ')}
                      </span>
                    </div>
                  );
                })}
              </div>

              {distributionSource && (
                <div className="text-[11px] text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/70 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700/80">
                  <strong className="text-stone-800 dark:text-stone-200">Fonte registrada:</strong>{' '}
                  {distributionSource}
                </div>
              )}

              {/* Conservation / CONAMA guidance */}
              <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-start gap-2 text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-stone-800 dark:text-stone-200">Boas práticas (CONAMA 496/2020):</strong>{' '}
                  Verifique a legislação vigente e priorize espécies com ocorrência natural no seu estado/região para preservar a genética local e evitar competição ecológica.
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Macro-region quick selector */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveRegionFilter('todas')}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeRegionFilter === 'todas'
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  Brasil (27)
                </button>
                {MACRO_REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setActiveRegionFilter(region)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      activeRegionFilter === region
                        ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    {region} ({getStatesByMacroRegion(region).length})
                  </button>
                ))}
              </div>

              {/* Interactive UF Grid Selector */}
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {sortedStatesForPanel.map((st) => {
                  const count = stateCounts?.[st.uf] ?? 0;
                  const isSelected = selectedState === st.uf;
                  return (
                    <button
                      key={st.uf}
                      type="button"
                      onClick={() => handleStateClick(st.uf)}
                      onMouseEnter={() => setHoveredUf(st.uf)}
                      onMouseLeave={() => setHoveredUf(null)}
                      title={`${st.name} (${st.uf}) — ${count} espécies`}
                      className={`py-2 px-1.5 rounded-lg border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                        isSelected
                          ? 'bg-amber-500 text-stone-950 border-amber-600 font-bold shadow-2xs'
                          : 'bg-stone-50 dark:bg-stone-800/70 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-stone-700 hover:border-amber-400'
                      }`}
                    >
                      <span className="font-mono text-xs font-bold leading-none">{st.uf}</span>
                      <span
                        className={`font-mono tabular-nums text-[10px] mt-1 leading-none ${
                          isSelected ? 'text-stone-900' : 'text-stone-500 dark:text-stone-400'
                        }`}
                      >
                        {count} esp.
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
