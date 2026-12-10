import { BatchPipeline } from '../components/BatchPipeline';
import { AlertPanel, LotStatusPanel } from '../components/FlowPanels';
import { KpiGrid } from '../components/KpiGrid';
import { RecentBatches, RecentDeviations } from '../components/RecentLists';
import { WasteReportPanel } from '../components/WasteReportPanel';
import { WelcomeCard } from '../components/WelcomeCard';

const fillGridClass = 'grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))]';

export function DashboardPage() {
  return (
    <div className="grid gap-4">
      <WelcomeCard />
      <KpiGrid />
      <div className={fillGridClass}>
        <LotStatusPanel />
        <BatchPipeline />
      </div>
      <div className={fillGridClass}>
        <WasteReportPanel />
        <AlertPanel />
      </div>
      <div className={fillGridClass}>
        <RecentBatches />
        <RecentDeviations />
      </div>
    </div>
  );
}
