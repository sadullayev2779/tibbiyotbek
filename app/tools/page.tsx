import AppShell from '@/components/layout/AppShell';
import ClinicalCalculators from '@/components/tools/ClinicalCalculators';
import PrescriptionParser from '@/components/tools/PrescriptionParser';
import EmergencyAlgorithms from '@/components/tools/EmergencyAlgorithms';
import MiniGames from '@/components/tools/MiniGames';

export default function ToolsPage() {
  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-cyan-400 mb-2">
          Klinik Vositalar va O‘yinlar
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Doza va infuziya kalkulyatorlari, lotincha retsept analizatori, shoshilinch yordam algoritmlari hamda tezkor mini-o‘yinlar.
        </p>
      </div>

      <div className="space-y-8">
        <EmergencyAlgorithms />
        <ClinicalCalculators />
        <PrescriptionParser />
        <MiniGames />
      </div>
    </AppShell>
  );
}
