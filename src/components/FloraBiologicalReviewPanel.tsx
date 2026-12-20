import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  Filter,
  GitMerge,
  ShieldAlert,
} from 'lucide-react';
import { FloraItem } from '../types';
import { EvaluatedFloraItem, FloraAuditResult } from '../utils/floraAudit';
import { RAIZER_CATALOG_CONSULTED_AT_BR } from '../data/raizerFloraCatalogSources';

interface FloraBiologicalReviewPanelProps {
  auditResult: FloraAuditResult;
  onEditPlant?: (plant: FloraItem) => void;
}

type FloraQueueFilter = 'todos' | 'risco_alegacoes' | 'taxonomia' | 'fenologia' | 'distribuicao' | 'verificado';

export const FloraBiologicalReviewPanel: React.FC<FloraBiologicalReviewPanelProps> = ({
  auditResult,
  onEditPlant,
}) => {
  const [queueFilter, setQueueFilter] = useState<FloraQueueFilter>('todos');
  const [showMerges, setShowMerges] = useState<boolean>(true);

  const { stats, deduplicatedItems, duplicateMerges, rawCount } = auditResult;

  const sortedQueue = useMemo(() => {
    return [...deduplicatedItems]
      .filter((item) => {
        if (queueFilter === 'risco_alegacoes') {
          return Boolean(item.ecologicalRiskFlag) || item.removedClaims.length > 0;
        }
        if (queueFilter === 'taxonomia') {
          return item.taxonomyStatus !== 'verificado';
        }
        if (queueFilter === 'fenologia') {
          return item.phenologyStatus !== 'verificado';
        }
        if (queueFilter === 'distribuicao') {
          return item.distributionStatus !== 'verificado';
        }
        if (queueFilter === 'verificado') {
          return item.reviewStatus === 'verificado';
        }
        return true;
      })
      .sort((a, b) => {
        if (a.riskPriority !== b.riskPriority) return a.riskPriority - b.riskPriority;
        return a.cleanPlantName.localeCompare(b.cleanPlantName);
      });
  }, [deduplicatedItems, queueFilter]);

  return (
    <div id="admin-flora-bio-review-panel" className="space-y-6">
      {/* Summary Header Card */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border-2 border-amber-400/70 dark:border-amber-700/70 p-5 space-y-4 shadow-xs">
        <div className="flex items-start gap-3 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="p-2.5 bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300 rounded-xl border border-amber-300 dark:border-amber-700 shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold font-serif text-stone-900 dark:text-stone-100">
                Fila de Revisão Botânica — Flora Meliponófila (Somente Admin)
              </h2>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                Fonte: Catálogo Raízer ({RAIZER_CATALOG_CONSULTED_AT_BR})
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
              Auditoria não destrutiva de <strong>{rawCount} registros brutos</strong> consolidados em{' '}
              <strong>{stats.totalUnique} espécies/táxons únicos</strong> ({stats.duplicatesMergedCount} registros duplicados unidos no histórico abaixo). Campos informados pelo <strong>Catálogo Raízer — Plantas para Abelhas</strong> saíram da pendência; permanecem na fila apenas campos não informados pelo catálogo ou que exigem confirmação externa (taxonomia incerta, distribuição natural ausente, alertas ecológicos e menções medicinais omitidas).
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700">
            <span className="text-[10px] font-bold uppercase text-stone-500 block">Espécies Únicas</span>
            <strong className="text-lg font-serif text-stone-900 dark:text-stone-100">{stats.totalUnique}</strong>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
            <span className="text-[10px] font-bold uppercase text-indigo-800 dark:text-indigo-300 block">Duplicidades</span>
            <strong className="text-lg font-serif text-indigo-950 dark:text-indigo-100">{stats.duplicatesMergedCount}</strong>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">Floração Raízer</span>
            <strong className="text-lg font-serif text-emerald-950 dark:text-emerald-100">{stats.phenologyVerifiedCount}</strong>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 block">
              {stats.phenologyPendingCount} a verificar
            </span>
          </div>
          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800">
            <span className="text-[10px] font-bold uppercase text-teal-800 dark:text-teal-300 block">Ocorrência Raízer</span>
            <strong className="text-lg font-serif text-teal-950 dark:text-teal-100">{stats.distributionVerifiedCount}</strong>
            <span className="text-[10px] text-teal-700 dark:text-teal-300 block">
              {stats.distributionPendingCount} pendentes
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 block">Taxonomia Pend.</span>
            <strong className="text-lg font-serif text-amber-950 dark:text-amber-100">{stats.taxonomyPendingCount}</strong>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
            <span className="text-[10px] font-bold uppercase text-rose-800 dark:text-rose-300 block">Alertas Ecológicos</span>
            <strong className="text-lg font-serif text-rose-950 dark:text-rose-100">{stats.ecologicalAlertCount}</strong>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
            <span className="text-[10px] font-bold uppercase text-purple-800 dark:text-purple-300 block">Alegações Omit.</span>
            <strong className="text-lg font-serif text-purple-950 dark:text-purple-100">{stats.removedClaimsCount}</strong>
          </div>
        </div>
      </div>

      {/* Collapsible Merged Duplicates Audit Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setShowMerges((prev) => !prev)}
          className="w-full p-4 flex items-center justify-between text-left bg-stone-50 dark:bg-stone-950/50 hover:bg-stone-100 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <GitMerge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
              Histórico de Duplicidades Unidas ({duplicateMerges.length} espécies com registros repetidos — {stats.duplicatesMergedCount} cards unificados)
            </span>
          </div>
          {showMerges ? <ChevronUp className="w-4 h-4 text-stone-500" /> : <ChevronDown className="w-4 h-4 text-stone-500" />}
        </button>

        {showMerges && (
          <div className="p-4 overflow-x-auto border-t border-stone-200 dark:border-stone-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 uppercase text-[10px]">
                  <th className="py-2 px-3">Espécie Canônica</th>
                  <th className="py-2 px-3">IDs Consolidados</th>
                  <th className="py-2 px-3">Títulos Originais Unidos</th>
                  <th className="py-2 px-3">Nota de Revisão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {duplicateMerges.map((m) => (
                  <tr key={m.canonicalId} className="hover:bg-stone-50 dark:hover:bg-stone-800/40">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-stone-900 dark:text-stone-100">{m.canonicalPlantName}</div>
                      <div className="font-mono italic text-[11px] text-amber-800 dark:text-amber-400">
                        {m.canonicalScientificName}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-stone-600 dark:text-stone-300">
                      {m.mergedIds.join(', ')}
                    </td>
                    <td className="py-2.5 px-3 text-stone-700 dark:text-stone-300">
                      <ul className="list-disc pl-4 space-y-0.5">
                        {m.mergedTitles.map((t, idx) => (
                          <li key={idx}>{t}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-2.5 px-3 text-stone-600 dark:text-stone-400">
                      {m.note || 'Duplicidade exata de espécie unificada.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Risk-ordered Queue */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filtrar fila:
          </span>
          {(
            [
              { id: 'todos', label: `Todas (${stats.totalUnique})` },
              {
                id: 'risco_alegacoes',
                label: `Risco Ecológico / Alegações (${deduplicatedItems.filter((i) => Boolean(i.ecologicalRiskFlag) || i.removedClaims.length > 0).length})`,
              },
              { id: 'taxonomia', label: `Taxonomia Pendente (${stats.taxonomyPendingCount})` },
              { id: 'fenologia', label: `Floração A Verificar (${stats.phenologyPendingCount})` },
              { id: 'distribuicao', label: `Distribuição Pendente (${stats.distributionPendingCount})` },
              { id: 'verificado', label: `Completas c/ Fonte (${deduplicatedItems.filter((i) => i.reviewStatus === 'verificado').length})` },
            ] as { id: FloraQueueFilter; label: string }[]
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

        <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
          {sortedQueue.map((item: EvaluatedFloraItem) => {
            const pLabel =
              item.riskPriority === 1
                ? 'P1 — Risco / Alegação'
                : item.riskPriority === 2
                ? 'P2 — Taxonomia'
                : item.riskPriority === 3
                ? 'P3 — Campo Pendente'
                : 'P4 — Completa (Fonte Raízer)';

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40 p-4 space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200">
                        {pLabel}
                      </span>
                      {item.ecologicalRiskFlag === 'toxica_verificar' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-300">
                          Risco Tóxico a Verificar
                        </span>
                      )}
                      {item.ecologicalRiskFlag === 'exotica_invasora' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-300">
                          Exótica / Potencial Invasor
                        </span>
                      )}
                      {item.ecologicalRiskFlag === 'exotica_nao_invasora' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300">
                          Espécie Exótica
                        </span>
                      )}
                      {item.mergedFromIds && item.mergedFromIds.length > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 border border-indigo-300">
                          +{item.mergedFromIds.length} duplicata(s) unida(s)
                        </span>
                      )}
                      {item.raizerUrl && (
                        <a
                          href={item.raizerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1 hover:underline"
                        >
                          <span>Fonte: Catálogo Raízer</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                      {item.cleanPlantName}{' '}
                      <span className="font-mono italic font-normal text-amber-800 dark:text-amber-400 text-xs">
                        ({item.cleanScientificName})
                      </span>
                    </h3>
                    <div className="text-[11px] text-stone-600 dark:text-stone-400 flex flex-wrap gap-x-3 gap-y-0.5">
                      <span>
                        <strong>Floração:</strong>{' '}
                        {item.phenologyStatus === 'verificado'
                          ? item.floweringCatalogText || 'Verificada'
                          : 'A verificar'}
                      </span>
                      <span>
                        <strong>Ocorrência:</strong> {item.displayRegion}
                      </span>
                      {item.habit && (
                        <span>
                          <strong>Porte/Hábito:</strong> {item.habit}
                        </span>
                      )}
                    </div>
                  </div>

                  {onEditPlant && (
                    <button
                      type="button"
                      onClick={() => onEditPlant(item)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-stone-800 hover:bg-amber-50 dark:hover:bg-amber-950/50 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                      <span>Revisar / Editar Fontes</span>
                    </button>
                  )}
                </div>

                {item.ecologicalRiskNote && (
                  <p className="text-xs bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 px-3 py-2 rounded-xl">
                    <strong>Alerta ecológico:</strong> {item.ecologicalRiskNote}
                  </p>
                )}

                {item.auditIssues.length > 0 && (
                  <ul className="space-y-1 text-xs text-stone-700 dark:text-stone-300">
                    {item.auditIssues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        {item.riskPriority === 1 ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
