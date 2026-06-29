import React from "react";
import { ClientDetails } from "@/types";
import { HugeiconsIcon } from "@hugeicons/react";
import { CopyIcon } from "@hugeicons/core-free-icons";

interface ClientDetailCardProps {
  selectedClientDetails: ClientDetails | null;
  selectedLoading: boolean;
  onOpenAddInvoiceModal: () => void;
}

export default function ClientDetailCard({
  selectedClientDetails,
  selectedLoading,
  onOpenAddInvoiceModal,
}: ClientDetailCardProps) {
  if (selectedLoading) {
    return (
      <section className="space-y-4">
        <h2 className="text-lg font-bold tracking-tight">Client Details</h2>
        <div className="card-panel flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary text-xs">Loading Details...</p>
        </div>
      </section>
    );
  }

  if (!selectedClientDetails) {
    return (
      <section className="space-y-4">
        <h2 className="text-lg font-bold tracking-tight">Client Details</h2>
        <div className="card-panel text-center py-12 text-text-secondary italic text-sm">
          Select a client from the ledger to view details.
        </div>
      </section>
    );
  }

  // Deduplicate and aggregate matched transaction history from client invoices
  const matchedTransactions = selectedClientDetails.invoices
    .flatMap((inv) =>
      inv.transactions.map((tx) => ({
        ...tx,
        invoiceDesc: inv.description,
      })),
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold tracking-tight">Client Details</h2>

      <div className="card-panel space-y-6">
        {/* Profile info */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold">{selectedClientDetails.name}</h3>
            <p className="text-xs text-text-secondary mt-0.5">
              {selectedClientDetails.email || "No email address linked"}
            </p>
          </div>
          <button
            onClick={onOpenAddInvoiceModal}
            className="btn-primary text-xs py-1.5 px-3"
          >
            + Create Invoice
          </button>
        </div>

        {/* Dedicated Nomba VA Box */}
        <div className="bg-background-custom border border-border-custom rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-border-custom/50 pb-2">
            <span className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold">
              Nomba Dedicated Account
            </span>
            <span className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded font-mono font-semibold">
              Active
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-text-secondary">Bank Name</p>
              <p className="text-sm font-semibold mt-0.5">
                {selectedClientDetails.bankName || "Nombank MFB (Sandbox)"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-text-secondary">Account Number</p>
              <div className="flex items-center space-x-1.5 mt-0.5 justify-end">
                <p className="text-sm font-mono font-bold tracking-wider text-text-primary">
                  {selectedClientDetails.nombaAccountNumber}
                </p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      selectedClientDetails.nombaAccountNumber,
                    );
                    alert("Account number copied to clipboard!");
                  }}
                  className="text-text-secondary hover:text-text-primary focus:outline-none"
                  title="Copy account number"
                >
                  <HugeiconsIcon icon={CopyIcon} size={14} />
                </button>
              </div>
            </div>
          </div>
          <div className="pt-1">
            <p className="text-xs text-text-secondary">Account Holder Name</p>
            <p className="text-sm font-medium text-text-primary mt-0.5">
              Nomba / {selectedClientDetails.name}
            </p>
          </div>
        </div>

        {/* Running invoice list */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
              Invoices
            </h4>
            <button
              onClick={onOpenAddInvoiceModal}
              className="text-xs text-brand hover:underline font-medium"
            >
              + Add Invoice
            </button>
          </div>
          <div className="space-y-2.5">
            {selectedClientDetails.invoices.length === 0 ? (
              <p className="text-xs text-text-secondary italic">
                No invoices created for this client.
              </p>
            ) : (
              selectedClientDetails.invoices.map((inv) => {
                const expected = Number(inv.expectedAmount);
                const received = Number(inv.amountReceived);
                let statusText = "Pending";
                let statusClass =
                  "text-status-partial bg-status-partial/10 border-status-partial/20";
                let statusIcon = "•";

                if (inv.status === "PAID") {
                  statusText = "Paid";
                  statusClass =
                    "text-status-paid bg-status-paid/10 border-status-paid/20";
                  statusIcon = "✓";
                } else if (inv.status === "PARTIALLY_PAID") {
                  statusText = "Partial";
                  statusClass =
                    "text-status-partial bg-status-partial/10 border-status-partial/20";
                  statusIcon = "⚠";
                } else if (inv.status === "OVERPAID") {
                  statusText = "Overpaid";
                  statusClass =
                    "text-status-overpaid bg-status-overpaid/10 border-status-overpaid/20";
                  statusIcon = "+";
                }

                return (
                  <div
                    key={inv.id}
                    className="bg-background-custom/30 border border-border-custom/50 rounded-md p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-text-primary">
                        {inv.description}
                      </p>
                      <p className="text-text-secondary mt-1">
                        Expected: ₦{expected.toLocaleString()} • Received: ₦
                        {received.toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full font-semibold border ${statusClass}`}
                    >
                      <span>{statusIcon}</span>
                      <span>{statusText}</span>
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent transaction history for the client */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Matched Payments Ledger
          </h4>
          {matchedTransactions.length === 0 ? (
            <p className="text-xs text-text-secondary italic">
              No transaction records matched yet.
            </p>
          ) : (
            <div className="space-y-3 border-l border-border-custom pl-4 ml-1">
              {matchedTransactions.map((tx) => {
                let txColor = "bg-status-partial";
                if (tx.type === "EXACT") txColor = "bg-status-paid";
                if (tx.type === "OVERPAYMENT") txColor = "bg-status-overpaid";
                if (tx.type === "UNMATCHED") txColor = "bg-status-unmatched";

                return (
                  <div key={tx.id} className="relative text-xs">
                    <span
                      className={`absolute left-[-21px] top-1.5 w-2 h-2 rounded-full ${txColor}`}
                    ></span>
                    <div className="flex justify-between">
                      <p className="font-semibold text-text-primary">
                        ₦{Number(tx.amount).toLocaleString()} Received
                      </p>
                      <span className="text-[10px] text-text-secondary">
                        {new Date(tx.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-text-secondary mt-0.5">
                      Applied to: {tx.invoiceDesc} ({tx.type})
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
