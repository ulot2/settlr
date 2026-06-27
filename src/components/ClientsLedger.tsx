import React from "react";
import { Client } from "@/types";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";

interface ClientsLedgerProps {
  clients: Client[];
  selectedClientId: string | null;
  onSelectClient: (id: string) => void;
  onOpenAddClientModal: () => void;
  onRefresh: () => void;
}

export default function ClientsLedger({
  clients,
  selectedClientId,
  onSelectClient,
  onOpenAddClientModal,
  onRefresh,
}: ClientsLedgerProps) {
  const getClientStatus = (client: Client) => {
    const outstanding = client.summary?.totalOutstanding || 0;
    const paid = client.summary?.totalPaid || 0;
    const invoiced = client.summary?.totalInvoiced || 0;

    if (invoiced === 0) return { label: "No Invoices", color: "text-text-secondary border-border-custom/50 bg-border-custom/5", icon: "•" };
    if (outstanding === 0 && paid > 0) return { label: "Paid", color: "text-status-paid border-status-paid/20 bg-status-paid/10", icon: "✓" };
    if (outstanding > 0 && paid > 0) return { label: "Partial", color: "text-status-partial border-status-partial/20 bg-status-partial/10", icon: "⚠" };
    if (outstanding < 0) return { label: "Overpaid", color: "text-status-overpaid border-status-overpaid/20 bg-status-overpaid/10", icon: "+" };
    return { label: "Pending", color: "text-status-partial border-status-partial/20 bg-status-partial/5", icon: "•" };
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight">Clients Ledger</h2>
        <div className="flex space-x-2">
          <button onClick={onRefresh} className="btn-secondary text-xs py-1.5 px-3">
            Refresh
          </button>
          <button
            onClick={onOpenAddClientModal}
            className="btn-primary text-xs py-1.5 px-3 flex items-center space-x-1"
          >
            <HugeiconsIcon icon={Add01Icon} size={14} className="mr-1" />
            <span>New Client</span>
          </button>
        </div>
      </div>

      <div className="card-panel p-0 overflow-hidden">
        <div className="overflow-x-auto">
          {clients.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-text-secondary text-sm">No clients registered yet.</p>
              <button onClick={onOpenAddClientModal} className="btn-primary text-xs">
                Add Your First Client
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-custom text-xs uppercase tracking-wider text-text-secondary">
                  <th className="p-4 font-semibold">Client Name</th>
                  <th className="p-4 font-semibold">Virtual Account</th>
                  <th className="p-4 font-semibold">Outstanding</th>
                  <th className="p-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom/50 text-sm">
                {clients.map((client) => {
                  const status = getClientStatus(client);
                  const isSelected = selectedClientId === client.id;
                  return (
                    <tr
                      key={client.id}
                      onClick={() => onSelectClient(client.id)}
                      className={`table-row-hover cursor-pointer transition-colors ${isSelected ? "bg-border-custom/20" : ""}`}
                    >
                      <td className="p-4 font-medium">
                        <p className="text-text-primary">{client.name}</p>
                        <p className="text-xs text-text-secondary mt-0.5">{client.email || "No email"}</p>
                      </td>
                      <td className="p-4 font-mono text-xs">
                        <p className="text-text-primary">{client.nombaAccountNumber}</p>
                        <p className="text-[10px] text-text-secondary mt-0.5">{client.bankName || "Pending Setup"}</p>
                      </td>
                      <td className="p-4 font-semibold text-status-partial">
                        ₦{client.summary?.totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2 }) || "0.00"}
                      </td>
                      <td className="p-4 text-right">
                        <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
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
