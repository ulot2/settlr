import React from "react";
import { useRouter } from "next/navigation";
import { Client } from "@/types";

interface ClientBalancesTableProps {
  clients: Client[];
  onAddClientClick: () => void;
}

export default function ClientBalancesTable({
  clients,
  onAddClientClick,
}: ClientBalancesTableProps) {
  const router = useRouter();

  const getClientStatus = (client: Client) => {
    const outstanding = client.summary?.totalOutstanding || 0;
    const invoiced = client.summary?.totalInvoiced || 0;
    const paid = client.summary?.totalPaid || 0;

    if (invoiced === 0) {
      return {
        label: "No Invoices",
        color: "text-text-secondary border-border-custom bg-border-custom/10",
        icon: "•",
      };
    }
    if (outstanding === 0 && paid > 0) {
      return {
        label: "Paid",
        color: "text-status-paid border-status-paid/20 bg-status-paid/10",
        icon: "✓",
      };
    }
    if (paid > 0 && outstanding > 0) {
      return {
        label: "Partial",
        color: "text-status-partial border-status-partial/20 bg-status-partial/10",
        icon: "⚠",
      };
    }
    return {
      label: "Needs review",
      color: "text-status-unmatched border-status-unmatched/20 bg-status-unmatched/10",
      icon: "?",
    };
  };

  return (
    <section className="space-y-3 animate-fade-in-up delay-300">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold uppercase tracking-wider">
          Client Balances
        </h2>
        <button
          onClick={onAddClientClick}
          className="text-xs font-bold text-brand hover:underline flex items-center space-x-1"
        >
          <span>+ Add Client</span>
        </button>
      </div>

      <div className="card-panel p-0 overflow-hidden">
        <div className="overflow-x-auto">
          {clients.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-text-secondary text-xs">
                No clients registered yet.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-custom text-[10px] uppercase tracking-wider text-text-secondary">
                  <th className="p-4 font-semibold">Client</th>
                  <th className="p-4 font-semibold">Total Invoiced</th>
                  <th className="p-4 font-semibold">Outstanding</th>
                  <th className="p-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom/50 text-xs">
                {clients.slice(0, 4).map((client) => {
                  const status = getClientStatus(client);
                  return (
                    <tr
                      key={client.id}
                      onClick={() => router.push(`/clients?id=${client.id}`)}
                      className="table-row-hover cursor-pointer transition-colors"
                    >
                      <td className="p-4">
                        <p className="font-semibold text-text-primary">
                          {client.name}
                        </p>
                        <p className="text-[10px] text-text-secondary mt-0.5 font-mono">
                          {client.nombaAccountNumber}
                        </p>
                      </td>
                      <td className="p-4 font-medium text-text-primary">
                        ₦{(client.summary?.totalInvoiced || 0).toLocaleString()}
                      </td>
                      <td className="p-4 font-bold text-status-partial">
                        ₦{(client.summary?.totalOutstanding || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-right">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${status.color}`}
                        >
                          <span>{status.icon}</span>
                          <span>{status.label}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
