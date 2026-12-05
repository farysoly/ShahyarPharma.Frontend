import { AlertPanel, BatchPipeline, LotStatusPanel } from '../components/FlowPanels';
import { KpiGrid } from '../components/KpiGrid';
import { RecentBatches, RecentDeviations } from '../components/RecentLists';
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
      <AlertPanel />
      <div className="grid gap-4 lg:grid-cols-2">
        <RecentBatches />
        <RecentDeviations />
      </div>
    </div>
  );
}
