import React from "react";

interface QuickStatsProps {
  autoMatchRate: number;
  totalInvoiced: number;
  activeClientsCount: number;
  unmatchedCount: number;
}

export default function QuickStats({
  autoMatchRate,
  totalInvoiced,
  activeClientsCount,
  unmatchedCount,
}: QuickStatsProps) {
  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-up delay-400">
      <div className="card-panel py-3 px-4 text-center">
        <p className="text-[15px] font-black text-brand">{autoMatchRate}%</p>
        <p className="text-[8px] uppercase font-bold text-text-secondary tracking-widest mt-0.5">
          Auto-Match Rate
        </p>
      </div>
      <div className="card-panel py-3 px-4 text-center">
        <p className="text-[15px] font-black text-text-primary">
          ₦{totalInvoiced.toLocaleString()}
        </p>
        <p className="text-[8px] uppercase font-bold text-text-secondary tracking-widest mt-0.5">
          Total Invoiced
        </p>
      </div>
      <div className="card-panel py-3 px-4 text-center">
        <p className="text-[15px] font-black text-status-partial">
          {activeClientsCount}
        </p>
        <p className="text-[8px] uppercase font-bold text-text-secondary tracking-widest mt-0.5">
          Active Clients
        </p>
      </div>
      <div className="card-panel py-3 px-4 text-center">
        <p className="text-[15px] font-black text-status-unmatched">
          {unmatchedCount}
        </p>
        <p className="text-[8px] uppercase font-bold text-text-secondary tracking-widest mt-0.5">
          Unmatched Count
        </p>
      </div>
    </section>
  );
}
