import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  ExternalLink,
  GitMerge,
  Link2,
  Link2Off,
  Lock,
  Pencil,
  Save,
  Search,
  Sprout,
  Tag,
  Trash2,
  Wrench,
} from 'lucide-react';
import { MarketplaceCategory, MarketplaceItem, RaizerCommissionAgreement } from '../types';
import { RaizerMarketplaceDuplicateMerge } from '../data/raizerMarketplaceData';
import {
  EvaluatedMarketplaceItem,
  SUSPENDED_MARKETPLACE_CATEGORIES,
  formatIsoDateBr,
  isValidIsoDate,
  isValidProductUrl,
} from '../utils/marketplaceSanitizer';

interface MarketplaceAdminMaintenanceProps {
  evaluatedItems: EvaluatedMarketplaceItem[];
  categoryLabels: Record<MarketplaceCategory, { label: string }>;
  raizerAgreement?: RaizerCommissionAgreement;
  onSaveRaizerAgreement?: (next: RaizerCommissionAgreement) => void;
  duplicateMerges?: RaizerMarketplaceDuplicateMerge[];
  onEditItem: (item: MarketplaceItem) => void;
  onQuickStatusChange: (item: MarketplaceItem, nextStatus: 'rascunho' | 'oculto' | 'ativo') => void;
  onToggleAffiliateLinkFixed?: (item: MarketplaceItem) => void;
  onRequestDeleteItem?: (item: MarketplaceItem) => void;
}

type MaintenanceFilter =
  | 'corrigir_link_afiliado'
  | 'pendencias'
  | 'raizer_todos'
  | 'raizer_ativos'
  | 'raizer_rascunhos'
  | 'sem_data'
  | 'sem_url'
  | 'desatualizados'
  | 'rascunho_oculto'
  | 'reclassificados'
  | 'ativos'
  | 'todos';

export const MarketplaceAdminMaintenance: React.FC<MarketplaceAdminMaintenanceProps> = ({
  evaluatedItems,
  categoryLabels,
  raizerAgreement,
  onSaveRaizerAgreement,
  duplicateMerges = [],
  onEditItem,
  onQuickStatusChange,
  onToggleAffiliateLinkFixed,
  onRequestDeleteItem,
}) => {
  const [filter, setFilter] = useState<MaintenanceFilter>('corrigir_link_afiliado');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showDuplicatesHistory, setShowDuplicatesHistory] = useState<boolean>(false);

  const [commissionDraft, setCommissionDraft] = useState<RaizerCommissionAgreement>({
    commissionPercent: raizerAgreement?.commissionPercent || '',
    conditions: raizerAgreement?.conditions || '',
    noExtraCostConfirmed: Boolean(raizerAgreement?.noExtraCostConfirmed),
    updatedAt: raizerAgreement?.updatedAt,
  });

  const stats = useMemo(() => {
    let ativos = 0;
    let rascunhos = 0;
    let ocultos = 0;
    let semData = 0;
    let semUrl = 0;
    let desatualizados = 0;
    let reclassificados = 0;
    let comPendencias = 0;
    let raizerTotal = 0;
    let raizerAtivos = 0;
    let raizerRascunhos = 0;
    let needsAffiliateFix = 0;

    for (const ev of evaluatedItems) {
      const isRaizer = ev.item.affiliatePlatform === 'Raizer';
      if (isRaizer) {
        raizerTotal++;
        if (ev.isPubliclyVisible) raizerAtivos++;
        else if (ev.effectiveStatus === 'rascunho') raizerRascunhos++;
      }
      if (ev.needsManualAffiliateLinkFix) needsAffiliateFix++;

      if (ev.isPubliclyVisible) ativos++;
      else if (ev.effectiveStatus === 'oculto') ocultos++;
      else rascunhos++;

      if (!isValidIsoDate(ev.item.priceCheckedAt) || !ev.item.priceBrl) semData++;
      if (!isValidProductUrl(ev.item.affiliateUrl)) semUrl++;
      if (ev.daysSincePriceCheck !== null && ev.daysSincePriceCheck > 30) desatualizados++;
      if (ev.wasReclassified) reclassificados++;
      if (ev.pendingReasons.length > 0 || !ev.isPubliclyVisible || ev.needsManualAffiliateLinkFix) comPendencias++;
    }

    return {
      total: evaluatedItems.length,
      ativos,
      rascunhos,
      ocultos,
      semData,
      semUrl,
      desatualizados,
      reclassificados,
      comPendencias,
      raizerTotal,
      raizerAtivos,
      raizerRascunhos,
      needsAffiliateFix,
    };
  }, [evaluatedItems]);

  // Ordenação: sem data de consulta primeiro -> data de consulta mais antiga primeiro -> título
  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();

    return evaluatedItems
      .filter((ev) => {
        if (categoryFilter !== 'all' && ev.item.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const hay = `${ev.item.title} ${ev.item.scientificName || ''} ${ev.item.sellerName} ${ev.item.affiliatePlatform || ''} ${ev.item.id} ${ev.item.adminCommissionNote || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        const isRaizer = ev.item.affiliatePlatform === 'Raizer';
        switch (filter) {
          case 'corrigir_link_afiliado':
            return ev.isManualShopeeOrTemu;
          case 'raizer_todos':
            return isRaizer;
          case 'raizer_ativos':
            return isRaizer && ev.isPubliclyVisible;
          case 'raizer_rascunhos':
            return isRaizer && !ev.isPubliclyVisible;
          case 'pendencias':
            return ev.pendingReasons.length > 0 || !ev.isPubliclyVisible || ev.needsManualAffiliateLinkFix;
          case 'sem_data':
            return !isValidIsoDate(ev.item.priceCheckedAt) || !ev.item.priceBrl;
          case 'sem_url':
            return !isValidProductUrl(ev.item.affiliateUrl);
          case 'desatualizados':
            return ev.daysSincePriceCheck !== null && ev.daysSincePriceCheck > 30;
          case 'rascunho_oculto':
            return !ev.isPubliclyVisible;
          case 'reclassificados':
            return ev.wasReclassified;
          case 'ativos':
            return ev.isPubliclyVisible;
          case 'todos':
          default:
            return true;
        }
      })
      .sort((a, b) => {
        const aHasDate = isValidIsoDate(a.item.priceCheckedAt);
        const bHasDate = isValidIsoDate(b.item.priceCheckedAt);
        if (!aHasDate && bHasDate) return -1;
        if (aHasDate && !bHasDate) return 1;
        if (aHasDate && bHasDate) {
          const cmp = (a.item.priceCheckedAt || '').localeCompare(b.item.priceCheckedAt || '');
          if (cmp !== 0) return cmp;
        }
        return a.item.title.localeCompare(b.item.title, 'pt-BR');
      });
  }, [evaluatedItems, filter, query, categoryFilter]);

  const handleCommissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveRaizerAgreement) return;
    onSaveRaizerAgreement({
      commissionPercent: commissionDraft.commissionPercent.trim(),
      conditions: commissionDraft.conditions.trim(),
      noExtraCostConfirmed: commissionDraft.noExtraCostConfirmed,
    });
  };

  return (
    <div className="space-y-4">
      {/* Painel Interno Exclusivo do Admin: Acordo de Comissão Direta Raízer */}
      {onSaveRaizerAgreement && (
        <form
          onSubmit={handleCommissionSubmit}
          className="bg-amber-50/90 dark:bg-stone-900 rounded-3xl border-2 border-amber-400 dark:border-amber-700 p-4 sm:p-5 space-y-3 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold font-serif text-stone-950 dark:text-amber-200 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span>Acordo de Comissão Direta — Raízer (Interno / Somente Admin)</span>
              </h2>
              <p className="text-xs text-stone-700 dark:text-stone-300 mt-0.5">
                Registro interno para conferência comercial. O percentual e as condições abaixo <strong>nunca são exibidos</strong> ao usuário comum.
              </p>
            </div>
            {raizerAgreement?.updatedAt && (
              <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-800 px-2.5 py-1 rounded-lg border border-amber-300 dark:border-stone-700 self-start sm:self-auto">
                Atualizado em {formatIsoDateBr(raizerAgreement.updatedAt) || raizerAgreement.updatedAt}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                Percentual / Valor Combinado
              </label>
              <input
                type="text"
                placeholder="Ex: 10% sobre vendas confirmadas"
                value={commissionDraft.commissionPercent}
                onChange={(e) =>
                  setCommissionDraft((prev) => ({ ...prev, commissionPercent: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-2 text-stone-900 dark:text-stone-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-stone-800 dark:text-stone-200 mb-1">
                Condições do Acordo / Conferência de Repasse
              </label>
              <input
                type="text"
                placeholder="Ex: Fechamento mensal direto com a Raízer via relatório de vendas"
                value={commissionDraft.conditions}
                onChange={(e) =>
                  setCommissionDraft((prev) => ({ ...prev, conditions: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-2 text-stone-900 dark:text-stone-100"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <label className="flex items-start gap-2 text-xs text-stone-800 dark:text-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={commissionDraft.noExtraCostConfirmed}
                onChange={(e) =>
                  setCommissionDraft((prev) => ({
                    ...prev,
                    noExtraCostConfirmed: e.target.checked,
                  }))
                }
                className="mt-0.5 rounded text-emerald-700"
              />
              <span>
                <strong>Confirmado no acordo:</strong> a comissão não acrescenta custo extra ao comprador (se desmarcado, o aviso público omite &ldquo;sem custo extra&rdquo;).
              </span>
            </label>

            <button
              type="submit"
              className="bg-emerald-900 hover:bg-emerald-800 text-amber-200 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Salvar Registro Interno</span>
            </button>
          </div>
        </form>
      )}

      {/* Histórico de Duplicidades de Venda Agrupadas (Admin) */}
      {duplicateMerges.length > 0 && (
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 shadow-xs space-y-2.5">
          <button
            type="button"
            onClick={() => setShowDuplicatesHistory((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <GitMerge className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="text-xs sm:text-sm font-extrabold text-stone-900 dark:text-stone-100">
                Duplicidades de Venda Agrupadas ({duplicateMerges.length})
              </span>
            </div>
            {showDuplicatesHistory ? (
              <ChevronUp className="w-4 h-4 text-stone-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-stone-500" />
            )}
          </button>

          {showDuplicatesHistory && (
            <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800 text-xs">
              {duplicateMerges.map((dup) => (
                <div
                  key={dup.canonicalMarketplaceId}
                  className="bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 rounded-2xl p-3 space-y-1"
                >
                  <div className="font-bold text-stone-900 dark:text-stone-100">
                    {dup.title}{' '}
                    <span className="font-mono text-[11px] text-emerald-800 dark:text-emerald-300">
                      (mantido: {dup.canonicalRawId})
                    </span>
                  </div>
                  <p className="text-stone-600 dark:text-stone-300">{dup.reason}</p>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400">
                    Registros agrupados: <span className="font-mono">{dup.mergedRawIds.join(' + ')}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Resumo de Auditoria */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold font-serif text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Manutenção & Revisão de Links, Preços e Comissões (Admin)</span>
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
              Ordenado por itens sem preço/data primeiro e datas de consulta mais antigas em seguida para revisão periódica e conferência de comissão.
            </p>
          </div>
          <span className="text-xs font-bold bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 self-start sm:self-auto">
            Total no banco: {stats.total} ({stats.raizerTotal} Raízer)
          </span>
        </div>

        {/* KPIs de status */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-3">
            <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200 block">Ativos (Públicos)</span>
            <span className="text-xl font-black text-emerald-950 dark:text-emerald-100">{stats.ativos}</span>
          </div>
          <div className="bg-lime-50 dark:bg-lime-950/50 border border-lime-300 dark:border-lime-800 rounded-2xl p-3">
            <span className="text-[11px] font-bold text-lime-900 dark:text-lime-200 block">Raízer Ativos</span>
            <span className="text-xl font-black text-lime-950 dark:text-lime-100">{stats.raizerAtivos}</span>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 rounded-2xl p-3">
            <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200 block">Raízer Rascunho</span>
            <span className="text-xl font-black text-amber-950 dark:text-amber-100">{stats.raizerRascunhos}</span>
          </div>
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-2xl p-3">
            <span className="text-[11px] font-bold text-rose-900 dark:text-rose-200 block">Sem preço/data</span>
            <span className="text-xl font-black text-rose-950 dark:text-rose-100">{stats.semData}</span>
          </div>
          <div className="bg-orange-50 dark:bg-orange-950/60 border border-orange-300 dark:border-orange-800 rounded-2xl p-3">
            <span className="text-[11px] font-bold text-orange-900 dark:text-orange-200 block">Sem URL válida</span>
            <span className="text-xl font-black text-orange-950 dark:text-orange-100">{stats.semUrl}</span>
          </div>
          <div className="bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-2xl p-3">
            <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300 block">Ocultos</span>
            <span className="text-xl font-black text-stone-900 dark:text-stone-100">{stats.ocultos}</span>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-col md:flex-row gap-2.5 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar por nome, nome científico, vendedor, nota de comissão ou ID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-2 px-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs font-semibold text-stone-800 dark:text-stone-100"
          >
            <option value="all">Todas as categorias</option>
            {(Object.keys(categoryLabels) as MarketplaceCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {categoryLabels[cat].label}
                {SUSPENDED_MARKETPLACE_CATEGORIES.includes(cat) ? ' (Suspensa)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              {
                id: 'corrigir_link_afiliado',
                label: `Shopee / Temu — Corrigir link (${stats.needsAffiliateFix})`,
              },
              { id: 'raizer_todos', label: `Raízer (${stats.raizerTotal})` },
              { id: 'raizer_ativos', label: `Raízer Ativos (${stats.raizerAtivos})` },
              { id: 'raizer_rascunhos', label: `Raízer Pendentes (${stats.raizerRascunhos})` },
              { id: 'pendencias', label: `Todas Pendências (${stats.comPendencias})` },
              { id: 'sem_data', label: `Sem preço/data (${stats.semData})` },
              { id: 'sem_url', label: `Sem URL válida (${stats.semUrl})` },
              { id: 'desatualizados', label: `> 30 dias (${stats.desatualizados})` },
              { id: 'rascunho_oculto', label: `Rascunhos/Ocultos (${stats.rascunhos + stats.ocultos})` },
              { id: 'ativos', label: `Ativos (${stats.ativos})` },
              { id: 'todos', label: `Todos (${stats.total})` },
            ] as Array<{ id: MaintenanceFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-emerald-950 text-amber-300 border-amber-400'
                  : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de revisão */}
      <div className="space-y-2.5">
        {filteredAndSorted.length === 0 ? (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-8 text-center text-xs text-stone-600 dark:text-stone-300">
            Nenhum produto encontrado para este filtro de manutenção.
          </div>
        ) : (
          filteredAndSorted.map((ev) => {
            const { item, effectiveStatus, isPubliclyVisible, pendingReasons, wasReclassified } = ev;
            const formattedDate = formatIsoDateBr(item.priceCheckedAt);
            const checkedPageBr = formatIsoDateBr(item.raizerLastCheckedAt);
            const hasUrl = isValidProductUrl(item.affiliateUrl);
            const isRaizer = item.affiliatePlatform === 'Raizer';

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isPubliclyVisible ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-950 border border-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ativo (Público)</span>
                      </span>
                    ) : effectiveStatus === 'oculto' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-stone-200 text-stone-900 border border-stone-400">
                        <EyeOff className="w-3 h-3" />
                        <span>Oculto</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-400">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Rascunho (Não público)</span>
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700">
                      <Tag className="w-3 h-3" />
                      <span>{categoryLabels[item.category]?.label || item.category}</span>
                    </span>

                    {isRaizer ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-100 border border-emerald-300 dark:border-emerald-700">
                        <Sprout className="w-3 h-3" />
                        <span>Raízer • Link direto (comissão por acordo)</span>
                      </span>
                    ) : (
                      item.affiliatePlatform && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-950 dark:text-blue-100 border border-blue-300 dark:border-blue-700">
                          {item.affiliatePlatform}
                        </span>
                      )
                    )}

                    {ev.needsManualAffiliateLinkFix && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border border-amber-400 dark:border-amber-700">
                        <Link2 className="w-3 h-3" />
                        <span>corrigir link de afiliado manualmente</span>
                      </span>
                    )}

                    {ev.isManualShopeeOrTemu && !ev.needsManualAffiliateLinkFix && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Link corrigido manualmente</span>
                      </span>
                    )}

                    {item.mergedFromIds && item.mergedFromIds.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-950 dark:text-purple-100 border border-purple-300 dark:border-purple-700">
                        <GitMerge className="w-3 h-3" />
                        <span>Duplicidade agrupada (+{item.mergedFromIds.length})</span>
                      </span>
                    )}

                    {wasReclassified && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-100 text-indigo-950 border border-indigo-300">
                        Categoria corrigida automaticamente
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100 break-words">
                      {item.title}
                    </h3>
                    {item.scientificName && (
                      <p className="text-[11px] italic text-stone-500 dark:text-stone-400 font-serif">
                        {item.scientificName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 dark:text-stone-300">
                    <span>
                      Preço:{' '}
                      <strong className="text-stone-900 dark:text-stone-100">
                        {typeof item.priceBrl === 'number' && item.priceBrl > 0
                          ? `R$ ${item.priceBrl.toFixed(2).replace('.', ',')}`
                          : 'Sem preço visível'}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                      <span>
                        Consulta:{' '}
                        <strong className={formattedDate ? 'text-stone-900 dark:text-stone-100' : 'text-rose-700 dark:text-rose-300'}>
                          {formattedDate
                            ? formattedDate
                            : checkedPageBr
                            ? `Verificado em ${checkedPageBr} (indisponível)`
                            : 'Sem data'}
                        </strong>
                      </span>
                    </span>
                    <span>
                      Vendedor:{' '}
                      <strong className="text-stone-900 dark:text-stone-100">
                        {item.sellerName || 'Não informado'}
                      </strong>
                    </span>
                    <span>
                      Envio:{' '}
                      <strong className="text-stone-900 dark:text-stone-100">
                        {item.shippingOrigin === 'nacional'
                          ? 'Nacional'
                          : item.shippingOrigin === 'internacional'
                          ? 'Internacional'
                          : 'Indefinido'}
                      </strong>
                    </span>
                    {hasUrl ? (
                      <a
                        href={item.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                      >
                        <span>{isRaizer ? 'Abrir página na Raízer' : 'Abrir URL'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                        <Link2Off className="w-3 h-3" />
                        <span>URL ausente/inválida</span>
                      </span>
                    )}
                  </div>

                  {item.adminCommissionNote && (
                    <div className="text-[11px] bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100 border border-amber-300 dark:border-amber-700 rounded-lg px-2.5 py-1 inline-flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>
                        <strong>Nota interna de comissão:</strong> {item.adminCommissionNote}
                      </span>
                    </div>
                  )}

                  {pendingReasons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {pendingReasons.map((reason, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/70 text-rose-900 dark:text-rose-100 border border-rose-300 dark:border-rose-700 px-2 py-0.5 rounded-md"
                        >
                          • {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => onEditItem(item)}
                    className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Revisar / Editar</span>
                  </button>

                  {ev.isManualShopeeOrTemu && onToggleAffiliateLinkFixed && (
                    <button
                      type="button"
                      onClick={() => onToggleAffiliateLinkFixed(item)}
                      className={`font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 border cursor-pointer ${
                        ev.needsManualAffiliateLinkFix
                          ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 border-emerald-300 dark:border-emerald-700'
                          : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-200 border-stone-300 dark:border-stone-600'
                      }`}
                      title={
                        ev.needsManualAffiliateLinkFix
                          ? 'Marcar link de afiliado como corrigido manualmente'
                          : 'Marcar novamente para correção manual de link'
                      }
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>
                        {ev.needsManualAffiliateLinkFix ? 'Link corrigido' : 'Reabrir link'}
                      </span>
                    </button>
                  )}

                  {effectiveStatus !== 'oculto' ? (
                    <button
                      type="button"
                      onClick={() => onQuickStatusChange(item, 'oculto')}
                      className="bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-stone-300 dark:border-stone-600 cursor-pointer"
                      title="Marcar como oculto (não exclui)"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Ocultar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onQuickStatusChange(item, 'rascunho')}
                      className="bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-stone-300 dark:border-stone-600 cursor-pointer"
                      title="Mover para rascunho"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Rascunho</span>
                    </button>
                  )}

                  {onRequestDeleteItem && (
                    <button
                      type="button"
                      onClick={() => onRequestDeleteItem(item)}
                      className="p-2 rounded-xl text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 border border-rose-200 dark:border-rose-800 cursor-pointer"
                      title="Excluir permanentemente (Admin)"
                      aria-label={`Excluir ${item.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
