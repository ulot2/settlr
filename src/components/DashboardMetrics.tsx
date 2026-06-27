import React from "react";

interface DashboardMetricsProps {
  totalOutstanding: number;
  totalReconciled: number;
  unmatchedBalance: number;
}

export default function DashboardMetrics({
  totalOutstanding,
  totalReconciled,
  unmatchedBalance,
}: DashboardMetricsProps) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="card-panel flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Total Outstanding</p>
          <h3 className="text-2xl font-bold mt-2 text-status-partial">
            ₦{totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
        </div>
        <p className="text-xs text-text-secondary mt-4">Outstanding balance across all client invoices</p>
      </div>
      <div className="card-panel flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Total Reconciled</p>
          <h3 className="text-2xl font-bold mt-2 text-status-paid">
            ₦{totalReconciled.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
        </div>
        <p className="text-xs text-text-secondary mt-4">Automatically matched and closed by webhooks</p>
      </div>
      <div className="card-panel flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Unmatched Balance</p>
          <h3 className="text-2xl font-bold mt-2 text-status-unmatched">
            ₦{unmatchedBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
        </div>
        <p className="text-xs text-text-secondary mt-4">Payments requiring manual assignment</p>
      </div>
    </section>
  );
}
