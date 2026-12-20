import React, { useState, useEffect } from 'react';
import { AlertTriangle, MapPin, ShieldAlert, X, CheckSquare } from 'lucide-react';
import {
  EvaluatedBeeSpecies,
  getPublicDistributionDisplay,
  MANAGEMENT_SAFETY_META,
} from '../utils/biologicalAudit';

interface HiveRegistrationSafetyModalProps {
  species: EvaluatedBeeSpecies | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmProceed: (speciesId: string) => void;
}

/**
 * Modal obrigatório de confirmação de segurança e ocorrência natural (CONAMA 496/2020)
 * antes de cadastrar colmeia de espécie defensiva.
 * (Para espécies cleptoparasitas ou não recomendadas, o botão de cadastro é removido.)
 */
export const HiveRegistrationSafetyModal: React.FC<HiveRegistrationSafetyModalProps> = ({
  species,
  isOpen,
  onClose,
  onConfirmProceed,
}) => {
  const [ackSafety, setAckSafety] = useState(false);
  const [ackLegality, setAckLegality] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAckSafety(false);
      setAckLegality(false);
    }
  }, [isOpen, species?.id]);

  if (!isOpen || !species) return null;

  // Bloqueio defensivo adicional caso alguém chame o modal para espécie proibida
  if (species.managementSafety === 'cleptoparasita' || species.managementSafety === 'nao_recomendada') {
    return null;
  }

  const isDefensive = species.managementSafety === 'defensiva_experiente';
  const safetyMeta = MANAGEMENT_SAFETY_META[species.managementSafety];
  const distDisplay = getPublicDistributionDisplay(species);
  const canConfirm = (!isDefensive || ackSafety) && ackLegality;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hive-safety-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-300 dark:border-amber-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-200/80 dark:bg-amber-900/70 text-amber-950 dark:text-amber-200 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="hive-safety-modal-title"
                className="text-base font-bold font-serif text-stone-900 dark:text-stone-100"
              >
                Confirmação de Segurança e Ocorrência Natural
              </h2>
              <p className="text-xs text-stone-700 dark:text-stone-300 mt-0.5">
                <strong>{species.popularName}</strong>{' '}
                <span className="font-mono italic text-amber-900 dark:text-amber-300">
                  ({species.scientificName})
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-amber-200/50 dark:hover:bg-amber-900/40 cursor-pointer"
            aria-label="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs text-stone-700 dark:text-stone-300">
          {isDefensive && (
            <div className={`p-3.5 rounded-2xl border space-y-1.5 ${safetyMeta.bannerClass}`}>
              <div className="font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{safetyMeta.label}</span>
              </div>
              <p className="leading-relaxed">{species.managementSafetyReason}</p>
            </div>
          )}

          <div className="p-3.5 rounded-2xl border bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Atenção à Distribuição Natural e Legislação (CONAMA 496/2020)</span>
            </div>
            <p className="leading-relaxed">
              {distDisplay.isVerified ? (
                <>
                  Distribuição registrada no Brasil: <strong>{distDisplay.fullText}</strong>{' '}
                  (fonte: {distDisplay.source}).
                </>
              ) : (
                <>
                  <strong>Distribuição: a verificar.</strong> Consulte a ocorrência natural desta espécie no seu estado/região em fontes oficiais (ex.: Catálogo Moure).
                </>
              )}{' '}
              A criação ou o transporte fora da área de ocorrência natural exige autorização específica do órgão ambiental competente e não é recomendada por risco ecológico/genético às espécies nativas locais.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            {isDefensive && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ackSafety}
                  onChange={(e) => setAckSafety(e.target.checked)}
                  className="mt-0.5 rounded border-stone-400 text-amber-600 focus:ring-amber-500"
                />
                <span className="leading-snug font-medium text-stone-800 dark:text-stone-200">
                  Ciente do comportamento defensivo: possuo experiência e condições seguras (local afastado e EPI básico) para manejo desta espécie.
                </span>
              </label>
            )}

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={ackLegality}
                onChange={(e) => setAckLegality(e.target.checked)}
                className="mt-0.5 rounded border-stone-400 text-amber-600 focus:ring-amber-500"
              />
              <span className="leading-snug font-medium text-stone-800 dark:text-stone-200">
                Confirmo que verifiquei a legislação ambiental vigente e que o meliponário está localizado na área de ocorrência natural desta espécie ou possui autorização ambiental competente (CONAMA 496/2020).
              </span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 dark:bg-stone-950/60 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => {
              if (!canConfirm) return;
              onConfirmProceed(species.id);
              onClose();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              canConfirm
                ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs'
                : 'bg-stone-200 dark:bg-stone-800 text-stone-400 dark:text-stone-500 cursor-not-allowed'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Confirmar e Cadastrar Colmeia</span>
          </button>
        </div>
      </div>
    </div>
  );
};
