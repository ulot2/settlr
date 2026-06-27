import React from "react";

interface MetricCardsProps {
  totalOutstanding: number;
  totalReconciled: number;
  unmatchedBalance: number;
}

export default function MetricCards({
  totalOutstanding,
  totalReconciled,
  unmatchedBalance,
}: MetricCardsProps) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Metric Card 1 */}
      <div className="card-panel py-4 px-5 flex items-center justify-between border-l-4 border-l-status-partial animate-fade-in-up">
        <div>
          <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">
            Total Outstanding
          </p>
          <h3 className="text-xl font-black text-text-primary mt-1">
            ₦{totalOutstanding.toLocaleString()}
          </h3>
        </div>
        <svg
          className="w-16 h-8 text-status-partial opacity-70"
          viewBox="0 0 100 40"
        >
          <path
            d="M0,35 Q20,10 40,25 T80,5 T100,20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Metric Card 2 */}
      <div className="card-panel py-4 px-5 flex items-center justify-between border-l-4 border-l-status-paid animate-fade-in-up delay-100">
        <div>
          <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">
            Total Reconciled
          </p>
          <h3 className="text-xl font-black text-text-primary mt-1">
            ₦{totalReconciled.toLocaleString()}
          </h3>
        </div>
        <svg
          className="w-16 h-8 text-status-paid opacity-70"
          viewBox="0 0 100 40"
        >
          <path
            d="M0,30 Q20,20 40,32 T80,8 T100,5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Metric Card 3 */}
      <div className="card-panel py-4 px-5 flex items-center justify-between border-l-4 border-l-status-unmatched animate-fade-in-up delay-200">
        <div>
          <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">
            Unmatched Balance
          </p>
          <h3 className="text-xl font-black text-text-primary mt-1">
            ₦{unmatchedBalance.toLocaleString()}
          </h3>
        </div>
        <svg
          className="w-16 h-8 text-status-unmatched opacity-70"
          viewBox="0 0 100 40"
        >
          <path
            d="M0,15 Q20,38 40,20 T80,30 T100,5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    </section>
  );
}
