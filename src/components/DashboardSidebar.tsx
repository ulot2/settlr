import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Transaction } from "@/types";

export interface DashboardTransaction extends Transaction {
  clientName: string;
  invoiceDesc: string;
}

interface DashboardSidebarProps {
  usdRate: number;
  recentTransactions: DashboardTransaction[];
  onCreateQuickInvoiceClick: () => void;
}

export default function DashboardSidebar({
  usdRate,
  recentTransactions,
  onCreateQuickInvoiceClick,
}: DashboardSidebarProps) {
  return (
    <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-border-custom/50 bg-surface/40 p-6 space-y-6 shrink-0 select-none block">
      {/* Freelancer Profile summary card */}
      <div className="card-panel p-4 flex flex-col items-center text-center space-y-3 bg-gradient-to-b from-border-custom/30 to-transparent relative overflow-hidden">
        <div className="w-14 h-14 rounded-full bg-brand/20 border-2 border-brand flex items-center justify-center text-lg font-black text-brand shadow-inner shadow-brand/20">
          AF
        </div>
        <div>
          <h3 className="text-sm font-bold text-text-primary">
            Alex Freelancer
          </h3>
          <p className="text-[10px] text-text-secondary">
            Freelance Web Developer
          </p>
        </div>
        <p className="text-[9px] text-text-secondary bg-border-custom/40 border border-border-custom px-3 py-1 rounded-full font-semibold">
          Lagos, Nigeria
        </p>
      </div>

      {/* Settlr Physical Gradient Debit Card Visual representation */}
      <div className="space-y-3">
        <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">
          My Settlr Card
        </p>
        <div className="w-full h-40 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-700 to-indigo-900 p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden border border-emerald-400/25 group transition-transform duration-300 hover:scale-[1.01] cursor-default select-none animate-pulse-slow">
          {/* Card glossy reflex overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out"></div>

          <div className="flex justify-between items-start">
            <div>
              <p className="text-[9px] text-white/60 font-bold uppercase tracking-wider">
                Settlr Card
              </p>
              <p className="text-xs font-black text-white mt-0.5">
                Alex Freelancer
              </p>
            </div>
            <div className="w-8 h-6 rounded bg-yellow-400/80 border border-yellow-200/50 flex items-center justify-center opacity-90 shadow">
              <span className="w-5 h-4 border-r border-background-custom/40 rounded-sm"></span>
            </div>
          </div>

          <div>
            <p className="text-md font-mono text-white tracking-widest">
              5299 8882 0923 8433
            </p>
            <div className="flex justify-between items-end mt-2">
              <div>
                <p className="text-[7px] text-white/50 uppercase">Expiry Date</p>
                <p className="text-[10px] font-mono text-white font-semibold">
                  12/28
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12px] font-black text-white italic tracking-tighter">
                  VISA
                </p>
                <p className="text-[6px] text-white/60 uppercase tracking-widest">
                  Electron
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Currency exchange widget */}
      <div className="card-panel p-4 space-y-3">
        <div className="flex justify-between items-center text-[10px] font-bold uppercase text-text-secondary tracking-wider">
          <span>Exchange Rate</span>
          <span className="text-brand">Active</span>
        </div>
        <div className="flex justify-between items-center bg-background-custom/50 border border-border-custom rounded-lg px-3 py-2.5">
          <div className="text-left">
            <p className="text-[9px] text-text-secondary font-bold">1 USD</p>
            <p className="text-xs font-black text-text-primary mt-0.5">
              United States Dollar
            </p>
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={16}
            className="text-brand"
          />
          <div className="text-right">
            <p className="text-[9px] text-text-secondary font-bold">
              ₦{usdRate.toLocaleString()}
            </p>
            <p className="text-xs font-black text-text-primary mt-0.5">
              Nigerian Naira
            </p>
          </div>
        </div>
        <button
          onClick={onCreateQuickInvoiceClick}
          className="w-full btn-secondary text-xs py-2 flex items-center justify-center space-x-1.5"
        >
          <span>+ Create Quick Invoice</span>
        </button>
      </div>

      {/* Recent aggregated Activity Feed */}
      <div className="space-y-3">
        <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">
          Recent Activity
        </p>
        <div className="card-panel p-4">
          {recentTransactions.length === 0 ? (
            <p className="text-xs text-text-secondary italic text-center py-2">
              No recent payments.
            </p>
          ) : (
            <div className="space-y-4 border-l border-border-custom/50 pl-4 ml-1">
              {recentTransactions.map((tx) => {
                let txColor = "bg-status-partial";
                if (tx.type === "EXACT") txColor = "bg-status-paid";
                if (tx.type === "OVERPAYMENT") txColor = "bg-status-overpaid";
                if (tx.type === "UNMATCHED") txColor = "bg-status-unmatched";

                return (
                  <div key={tx.id} className="relative text-xs">
                    <span
                      className={`absolute -left-[21px] top-1 w-2 h-2 rounded-full ${txColor} ring-4 ring-surface`}
                    ></span>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-text-primary">
                          ₦{Number(tx.amount).toLocaleString()}
                        </p>
                        <p className="text-[9px] text-text-secondary mt-0.5">
                          Client:{" "}
                          <span className="font-semibold text-text-primary">
                            {tx.clientName}
                          </span>
                        </p>
                        <p className="text-[8px] text-text-secondary mt-0.5">
                          {tx.invoiceDesc}
                        </p>
                      </div>
                      <span className="text-[8px] text-text-secondary font-medium uppercase font-mono">
                        {new Date(tx.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
