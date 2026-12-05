import { AlertPanel, BatchPipeline, LotStatusPanel } from '../components/FlowPanels';
import { KpiGrid } from '../components/KpiGrid';
import { RecentBatches, RecentDeviations } from '../components/RecentLists';
import { WasteReportPanel } from '../components/WasteReportPanel';
import { WelcomeCard } from '../components/WelcomeCard';

export function DashboardPage() {
  return (
    <div className="grid gap-4">
      <WelcomeCard />
      <KpiGrid />
      <div className="grid gap-4 lg:grid-cols-2">
        <LotStatusPanel />
        <BatchPipeline />
      </div>
      <WasteReportPanel />
      <AlertPanel />
      <div className="grid gap-4 lg:grid-cols-2">
        <RecentBatches />
        <RecentDeviations />
      </div>
    </div>
  );
}
