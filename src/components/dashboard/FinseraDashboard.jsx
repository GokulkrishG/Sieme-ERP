import React from 'react';
import { MaterialFlowChart } from './MaterialFlowChart';
import { InsightPanel } from './InsightPanel';
import { ProductionReadinessCard } from './ProductionReadinessCard';
import { JobWorkAccountabilityCard } from './JobWorkAccountabilityCard';
import { FloatingAssistant } from './FloatingAssistant';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

export const FinseraDashboard = ({
  onOpenScanner,
  onOpenRoleModal,
  onOpenBackupModal,
  onOpenTestGuide
}) => {
  return (
    <div className="min-h-screen bg-[#F4F4F4] pb-24">
      {/* Breadcrumb & Large Header matching reference screenshot */}
      <FinseraBreadcrumb
        department="Overview"
        title="Flowtech Operations Command Center"
        subtitle="A connected view of procurement, inventory, quality and manufacturing operations."
        onOpenScanner={onOpenScanner}
        onOpenTestGuide={onOpenTestGuide}
        onOpenBackupModal={onOpenBackupModal}
      />

      {/* Main Command Center Grid */}
      <div className="max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6">
        
        {/* TOP ROW: Material Flow (73%) + Insight Panel (25%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 xl:col-span-9 flex">
            <div className="w-full">
              <MaterialFlowChart />
            </div>
          </div>
          <div className="lg:col-span-4 xl:col-span-3 flex">
            <div className="w-full">
              <InsightPanel />
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Production Readiness + Job Work Accountability */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative pb-10">
          <div>
            <ProductionReadinessCard />
          </div>
          <div>
            <JobWorkAccountabilityCard />
          </div>

          {/* Floating Assistant (Overlapping Lower Center as in Finsera reference) */}
          <div className="lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:bottom-4 w-full lg:max-w-xl pointer-events-auto">
            <FloatingAssistant onOpenScanner={onOpenScanner} />
          </div>
        </div>

      </div>
    </div>
  );
};

