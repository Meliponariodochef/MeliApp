import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Filter,
  RotateCcw,
  Save,
  ShieldAlert,
  X,
} from 'lucide-react';
import { BiologicalReviewStatus, Hive, ManagementSafetyClass } from '../types';
import {
  EvaluatedBeeSpecies,
  MANAGEMENT_SAFETY_META,
  SpeciesBiologicalOverride,
  auditSpeciesCatalogConsistency,
  isSpeciesBlockedForCommonHive,
} from '../utils/biologicalAudit';

interface SpeciesBiologicalReviewPanelProps {
  evaluatedSpecies: EvaluatedBeeSpecies[];
  hives?: Hive[];
  overrides: Record<string, SpeciesBiologicalOverride>;
  onSaveOverride: (speciesId: string, override: SpeciesBiologicalOverride) => void;
  onResetAllOverrides: () => void;
  onClose?: () => void;
}

type QueueFilter = 'todos' | 'seguranca' | 'taxonomia' | 'quantitativo' | 'distribuicao' | 'verificado';

export const SpeciesBiologicalReviewPanel: React.FC<SpeciesBiologicalReviewPanelProps> = ({
  evaluatedSpecies,
  hives = [],
  overrides,
  onSaveOverride,
  onResetAllOverrides,
  onClose,
}) => {
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('todos');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SpeciesBiologicalOverride>({});
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const total = evaluatedSpecies.length;
    const verified = evaluatedSpecies.filter((s) => s.reviewStatus === 'verificado').length;
    const pending = evaluatedSpecies.filter((s) => s.reviewStatus !== 'verificado').length;
    const safetyAlerts = evaluatedSpecies.filter((s) => s.managementSafety !== 'comum_docil').length;
    const taxPending = evaluatedSpecies.filter((s) => s.taxonomyStatus !== 'verificado').length;
    const quantPending = evaluatedSpecies.filter((s) => !s.quantitativeVerified).length;
    const distPending = evaluatedSpecies.filter((s) => !s.distributionVerified).length;
    return { total, verified, pending, safetyAlerts, taxPending, quantPending, distPending };
  }, [evaluatedSpecies]);

  const sortedQueue = useMemo(() => {
    return [...evaluatedSpecies]
      .filter((s) => {
        if (queueFilter === 'seguranca') return s.managementSafety !== 'comum_docil';
        if (queueFilter === 'taxonomia') return s.taxonomyStatus !== 'verificado';
        if (queueFilter === 'quantitativo') return !s.quantitativeVerified;
        if (queueFilter === 'distribuicao') return !s.distributionVerified;
        if (queueFilter === 'verificado') return s.reviewStatus === 'verificado';
        return true;
      })
      .sort((a, b) => {
        if (a.riskPriority !== b.riskPriority) return a.riskPriority - b.riskPriority;
        return a.popularName.localeCompare(b.popularName);
      });
  }, [evaluatedSpecies, queueFilter]);

  const consistencyAudit = useMemo(
    () => auditSpeciesCatalogConsistency(evaluatedSpecies),
    [evaluatedSpecies]
  );

  const legacyBlockedHives = useMemo(() => {
    const blockedById = new Map(
      evaluatedSpecies
        .filter((sp) => isSpeciesBlockedForCommonHive(sp))
        .map((sp) => [sp.id, sp])
    );
    return hives
      .map((hive) => {
        const sp = blockedById.get(hive.speciesId);
        return sp ? { hive, species: sp } : null;
      })
      .filter((item): item is { hive: Hive; species: EvaluatedBeeSpecies } => Boolean(item));
  }, [evaluatedSpecies, hives]);

  const startEditing = (sp: EvaluatedBeeSpecies) => {
    setEditingId(sp.id);
    const existing = overrides[sp.id] || {};
    setDraft({
      reviewStatus: existing.reviewStatus ?? sp.reviewStatus,
      taxonomyStatus: existing.taxonomyStatus ?? sp.taxonomyStatus,
      taxonomySource: existing.taxonomySource ?? sp.taxonomySource,
      taxonomyNotes: existing.taxonomyNotes ?? sp.taxonomyNotes ?? '',
      quantitativeSource: existing.quantitativeSource ?? sp.quantitativeSource ?? '',
      boxModelSource: existing.boxModelSource ?? sp.boxModelSource ?? '',
      distributionSource: existing.distributionSource ?? sp.distributionSource ?? '',
      managementSafety: existing.managementSafety ?? sp.managementSafety,
      managementSafetyReason: existing.managementSafetyReason ?? sp.managementSafetyReason,
    });
  };

  const handleSave = (speciesId: string, popularName: string) => {
    onSaveOverride(speciesId, draft);
    setEditingId(null);
    setSavedToast(`Revisão biológica salva para ${popularName}.`);
    setTimeout(() => setSavedToast(null), 3500);
  };

  return (
    <div
      id="admin-species-bio-review-panel"
      className="bg-white dark:bg-stone-900 rounded-2xl border-2 border-amber-400/70 dark:border-amber-700/70 shadow-sm p-5 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300 rounded-xl border border-amber-300 dark:border-amber-700 shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold font-serif text-stone-900 dark:text-stone-100">
                Fila de Revisão Biológica — Espécies ASF (Somente Admin)
              </h2>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                Ordenada por Risco
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              Prioridade: 1) Cleptoparasitas e espécies não recomendadas/cáusticas/necrófagas • 2) Defensivas • 3) Taxonomia • 4) Dados quantitativos e distribuição sem fonte primária.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {Object.keys(overrides).length > 0 && (
            <button
              type="button"
              onClick={onResetAllOverrides}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700 flex items-center gap-1.5 cursor-pointer"
              title="Restaurar classificações padrão de auditoria"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Padrões ({Object.keys(overrides).length})</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              title="Fechar fila de revisão"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {savedToast && (
        <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
          <span className="text-[10px] font-bold uppercase text-stone-500 block">Total</span>
          <strong className="text-lg font-serif text-stone-900 dark:text-stone-100">{metrics.total}</strong>
        </div>
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
          <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 block">Alertas Manejo</span>
          <strong className="text-lg font-serif text-rose-900 dark:text-rose-100">{metrics.safetyAlerts}</strong>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
          <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 block">A Verificar</span>
          <strong className="text-lg font-serif text-amber-950 dark:text-amber-100">{metrics.pending}</strong>
        </div>
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
          <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">Verificadas</span>
          <strong className="text-lg font-serif text-emerald-950 dark:text-emerald-100">{metrics.verified}</strong>
        </div>
        <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
          <span className="text-[10px] font-bold uppercase text-stone-500 block">Sem Fonte Quant.</span>
          <strong className="text-lg font-serif text-stone-900 dark:text-stone-100">{metrics.quantPending}</strong>
        </div>
        <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
          <span className="text-[10px] font-bold uppercase text-stone-500 block">Distrib. a Verificar</span>
          <strong className="text-lg font-serif text-stone-900 dark:text-stone-100">{metrics.distPending}</strong>
        </div>
      </div>

      {/* Taxonomic Consistency & Duplicate Audit (Admin Only) */}
      <div className="rounded-2xl border border-amber-300/80 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/25 p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Auditoria de Consistência Taxonômica & Duplicidades</span>
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
            <span className="px-2 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300">
              IDs duplicados: {consistencyAudit.duplicateIds.length}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200">
              Mesmo nome popular / táxons distintos: {consistencyAudit.sharedPopularNames.length}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300">
              Subespécies no mesmo binômio: {consistencyAudit.duplicateBinomials.length}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200">
              Taxonomia a verificar: {consistencyAudit.pendingTaxonomy.length}
            </span>
          </div>
        </div>

        {consistencyAudit.sharedPopularNames.length > 0 && (
          <div className="space-y-1.5">
            <p className="font-bold text-stone-800 dark:text-stone-200 text-[11px]">
              Nomes populares compartilhados entre espécies distintas (verificar desambiguação na tela):
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {consistencyAudit.sharedPopularNames.map((group) => (
                <div
                  key={group.popularNameBase}
                  className="p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1"
                >
                  <span className="font-bold text-amber-900 dark:text-amber-300 capitalize block">
                    "{group.popularNameBase}"
                  </span>
                  <ul className="space-y-0.5 text-[11px] text-stone-700 dark:text-stone-300">
                    {group.species.map((s) => (
                      <li key={s.id}>
                        <strong>{s.popularName}</strong> — <span className="font-mono italic">{s.scientificName}</span>{' '}
                        <span className="text-stone-400">({s.id})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {consistencyAudit.duplicateBinomials.length > 0 && (
          <div className="text-[11px] text-stone-700 dark:text-stone-300">
            <strong>Subespécies no mesmo binômio (fichas distintas legítimas):</strong>{' '}
            {consistencyAudit.duplicateBinomials
              .map((b) => `${b.binomial} (${b.species.map((s) => s.popularName).join(' / ')})`)
              .join(' • ')}
          </div>
        )}

        {consistencyAudit.pendingTaxonomy.length > 0 && (
          <div className="text-[11px] text-rose-900 dark:text-rose-200">
            <strong>Fichas marcadas como "a verificar" na taxonomia:</strong>{' '}
            {consistencyAudit.pendingTaxonomy
              .map((s) => `${s.popularName} (${s.scientificName})`)
              .join(' • ')}
          </div>
        )}

        {legacyBlockedHives.length > 0 && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-[11px] text-rose-950 dark:text-rose-200 space-y-1">
            <strong className="flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0" />
              <span>Colmeias pré-existentes com espécie hoje bloqueada ({legacyBlockedHives.length} — mantidas sem exclusão):</span>
            </strong>
            <p>
              {legacyBlockedHives
                .map(({ hive, species }) => `${hive.code} — ${species.popularName} (${species.scientificName})`)
                .join(' • ')}
            </p>
          </div>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-stone-500 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" />
          Filtrar fila:
        </span>
        {(
          [
            { id: 'todos', label: `Todas (${metrics.total})` },
            { id: 'seguranca', label: `Alertas de Segurança (${metrics.safetyAlerts})` },
            { id: 'taxonomia', label: `Taxonomia Pendente (${metrics.taxPending})` },
            { id: 'quantitativo', label: `Sem Fonte Quantitativa (${metrics.quantPending})` },
            { id: 'distribuicao', label: `Distribuição a Verificar (${metrics.distPending})` },
            { id: 'verificado', label: `Verificadas (${metrics.verified})` },
          ] as { id: QueueFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setQueueFilter(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              queueFilter === tab.id
                ? 'bg-amber-600 text-white border-amber-700'
                : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-amber-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Queue Items */}
      <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
        {sortedQueue.map((sp) => {
          const safetyMeta = MANAGEMENT_SAFETY_META[sp.managementSafety];
          const isEditing = editingId === sp.id;
          const priorityLabel =
            sp.riskPriority === 1
              ? 'P1 — Risco Crítico'
              : sp.riskPriority === 2
              ? 'P2 — Defensiva'
              : sp.riskPriority === 3
              ? 'P3 — Taxonomia'
              : sp.riskPriority === 4
              ? 'P4 — Fontes Pendentes'
              : 'P5 — Verificada';

          return (
            <div
              key={sp.id}
              className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40 p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200">
                      {priorityLabel}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${safetyMeta.badgeClass}`}>
                      {safetyMeta.shortLabel}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        sp.reviewStatus === 'verificado'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-amber-100 text-amber-950 border-amber-300'
                      }`}
                    >
                      Status: {sp.reviewStatus === 'verificado' ? 'Verificado' : sp.reviewStatus === 'oculto_ate_verificar' ? 'Oculto até verificar' : 'A verificar'}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300">
                      Gênero: {sp.genus}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {sp.popularName}{' '}
                    <span className="font-mono italic font-normal text-amber-800 dark:text-amber-400 text-xs">
                      ({sp.scientificName})
                    </span>
                  </h3>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => startEditing(sp)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-stone-800 hover:bg-amber-50 dark:hover:bg-amber-950/50 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Registrar Fontes / Revisar</span>
                  </button>
                )}
              </div>

              {/* Issues list */}
              {sp.auditIssues.length > 0 && (
                <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300">
                  {sp.auditIssues.map((issue, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      {sp.riskPriority <= 2 ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sp.taxonomyNotes && (
                <p className="text-[11px] bg-white dark:bg-stone-900 p-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300">
                  <strong>Nota taxonômica:</strong> {sp.taxonomyNotes}
                </p>
              )}

              {/* Inline Admin Editor */}
              {isEditing && (
                <div className="pt-3 border-t border-stone-200 dark:border-stone-700 space-y-3 bg-white dark:bg-stone-900 p-3.5 rounded-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Status Geral
                      </label>
                      <select
                        value={draft.reviewStatus || 'a_verificar'}
                        onChange={(e) =>
                          setDraft({ ...draft, reviewStatus: e.target.value as BiologicalReviewStatus })
                        }
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      >
                        <option value="a_verificar">A verificar</option>
                        <option value="verificado">Verificado</option>
                        <option value="oculto_ate_verificar">Oculto até verificar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Classificação de Segurança
                      </label>
                      <select
                        value={draft.managementSafety || 'comum_docil'}
                        onChange={(e) =>
                          setDraft({ ...draft, managementSafety: e.target.value as ManagementSafetyClass })
                        }
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      >
                        <option value="comum_docil">Comum / dócil</option>
                        <option value="defensiva_experiente">Defensiva — manejo experiente</option>
                        <option value="nao_recomendada">Não recomendada para criação comum</option>
                        <option value="cleptoparasita">Cleptoparasita</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Status Taxonômico
                      </label>
                      <select
                        value={draft.taxonomyStatus || 'a_verificar'}
                        onChange={(e) =>
                          setDraft({ ...draft, taxonomyStatus: e.target.value as BiologicalReviewStatus })
                        }
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      >
                        <option value="verificado">Verificado</option>
                        <option value="a_verificar">A verificar</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Fonte Taxonômica (Autor/Ano ou Catálogo Moure)
                      </label>
                      <input
                        type="text"
                        value={draft.taxonomySource || ''}
                        onChange={(e) => setDraft({ ...draft, taxonomySource: e.target.value })}
                        placeholder="Ex: Catálogo Moure (Camargo & Pedro, 2013)"
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Fonte Quantitativa + Contexto (Mel / Raio de Voo)
                      </label>
                      <input
                        type="text"
                        value={draft.quantitativeSource || ''}
                        onChange={(e) => setDraft({ ...draft, quantitativeSource: e.target.value })}
                        placeholder="Ex: Embrapa (2020), caixa INPA, manejo e região"
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Fonte da Caixa Racional (opcional)
                      </label>
                      <input
                        type="text"
                        value={draft.boxModelSource || ''}
                        onChange={(e) => setDraft({ ...draft, boxModelSource: e.target.value })}
                        placeholder="Ex: Embrapa / Manual INPA (ano)"
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Fonte de Distribuição Geográfica
                      </label>
                      <input
                        type="text"
                        value={draft.distributionSource || ''}
                        onChange={(e) => setDraft({ ...draft, distributionSource: e.target.value })}
                        placeholder="Ex: Catálogo Moure (Camargo & Pedro, 2013); Guia ITV (Costa, 2019)"
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                        Justificativa de Segurança / Manejo
                      </label>
                      <input
                        type="text"
                        value={draft.managementSafetyReason || ''}
                        onChange={(e) => setDraft({ ...draft, managementSafetyReason: e.target.value })}
                        className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 p-2 text-stone-900 dark:text-stone-100"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave(sp.id, sp.popularName)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Salvar Revisão</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
