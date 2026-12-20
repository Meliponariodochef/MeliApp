import React, { useState } from 'react';
import { Download, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Meliponary, Hive, HarvestRecord, InspectionRecord, FeedingRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface ExportBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  hives: Hive[];
  meliponaries: Meliponary[];
  harvests: HarvestRecord[];
  inspections: InspectionRecord[];
  feedings: FeedingRecord[];
  onImportData?: (data: any) => void;
}

export const ExportBackupModal: React.FC<ExportBackupModalProps> = ({
  isOpen,
  onClose,
  hives,
  meliponaries,
  harvests,
  inspections,
  feedings,
  onImportData,
}) => {
  const { isAdmin, isDemo } = useAuth();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const canRestoreBackup = isAdmin && Boolean(onImportData);

  const handleExportJson = () => {
    const backupData = {
      meliponaries,
      hives,
      harvests,
      inspections,
      feedings,
      exportedAt: new Date().toISOString(),
      app: 'MeliApp Meliponicultura v2.0',
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `meliapp_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setFeedback({ type: 'success', text: 'Backup JSON exportado com sucesso!' });
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canRestoreBackup || !onImportData) {
      setFeedback({ type: 'error', text: 'Apenas o administrador pode restaurar backups.' });
      return;
    }

    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.hives || parsed.meliponaries) {
            onImportData(parsed);
            setFeedback({ type: 'success', text: 'Backup restaurado com sucesso!' });
          } else {
            setFeedback({ type: 'error', text: 'Arquivo inválido para restauração.' });
          }
        } catch {
          setFeedback({ type: 'error', text: 'Erro ao ler o arquivo JSON selecionado.' });
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-stone-200 dark:border-stone-800">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="font-bold text-lg font-serif text-stone-900 dark:text-stone-100">
              Relatórios & Backup de Dados
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              onClose();
            }}
            className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          
          {isDemo && (
            <div className="bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 px-3 py-2 rounded-xl font-semibold">
              Modo Demonstração: os registros abaixo são locais deste navegador.
            </div>
          )}

          {/* Backup Summary Stats */}
          <div className="bg-amber-50/80 dark:bg-stone-800 border border-amber-200/80 dark:border-stone-700 p-4 rounded-2xl space-y-1 text-stone-800 dark:text-stone-200">
            <h4 className="font-bold text-sm text-amber-950 dark:text-amber-200 font-serif mb-2">Resumo dos Dados Atuais:</h4>
            <p>• {meliponaries.length} Meliponário(s) cadastrado(s)</p>
            <p>• {hives.length} Colmeias / Caixas Racionais</p>
            <p>• {harvests.length} Registros de Extração de Mel / Subprodutos</p>
            <p>• {inspections.length} Revisões e Inspeções de Saúde</p>
          </div>

          {feedback && (
            <div
              role="status"
              className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                  : 'bg-rose-50 dark:bg-rose-950/70 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Export Button */}
          <button
            type="button"
            onClick={handleExportJson}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Backup Completo (JSON)</span>
          </button>

          {/* Import / Restore Button (Admin Only) */}
          {canRestoreBackup && (
            <div className="relative">
              <label className="w-full bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 font-bold py-3 rounded-2xl flex items-center justify-center space-x-2 border border-stone-300 dark:border-stone-600 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                <span>Restaurar Backup (JSON — Admin)</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <p className="text-[11px] text-stone-500 dark:text-stone-400 text-center leading-relaxed">
            Seus dados ficam salvos com segurança e podem ser exportados a qualquer momento.
          </p>

        </div>

      </div>
    </div>
  );
};

