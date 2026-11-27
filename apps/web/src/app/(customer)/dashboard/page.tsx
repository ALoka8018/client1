import { DashboardGreeting } from "@/components/dashboard/DashboardGreeting";
import { ActiveJobCardData } from "@/components/dashboard/ActiveJobCardData";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { PropertyInsightData } from "@/components/dashboard/PropertyInsightData";
import { Recommendations } from "@/components/dashboard/Recommendations";
import { MaintenanceHistory } from "@/components/dashboard/MaintenanceHistory";

export default function DashboardPage() {
  return (
    <div className="container-max py-8">
      <DashboardGreeting />

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
        <div className="flex flex-col gap-gutter lg:col-span-8">
          <ActiveJobCardData />
          <QuickActions />
        </div>
        <aside className="flex flex-col gap-gutter lg:col-span-4">
          <PropertyInsightData />
          <Recommendations />
        </aside>
      </div>

      <MaintenanceHistory />
    </div>
  );
}
