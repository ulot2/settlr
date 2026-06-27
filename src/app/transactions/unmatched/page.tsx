"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Client, Invoice } from "@/types";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

interface NombaWebhookPayload {
  accountNumber?: string;
  bankAccountNumber?: string;
  [key: string]: unknown;
}

interface UnmatchedTransaction {
  id: string;
  invoiceId: string | null;
  clientId: string | null;
  nombaReference: string;
  amount: string;
  type: "EXACT" | "UNDERPAYMENT" | "OVERPAYMENT" | "UNMATCHED";
  rawPayload: unknown;
  createdAt: string;
}

const INITIAL_TRANSACTIONS: UnmatchedTransaction[] = [
  {
    id: "tx-unmatched-1",
    invoiceId: null,
    clientId: null,
    nombaReference: "ref-998811",
    amount: "150000",
    type: "UNMATCHED",
    rawPayload: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: "tx-unmatched-2",
    invoiceId: null,
    clientId: null,
    nombaReference: "ref-998812",
    amount: "45000",
    type: "UNMATCHED",
    rawPayload: {},
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_CLIENTS: Client[] = [
  {
    id: "client-1",
    name: "Acme Corp Ltd",
    email: "billing@acme.com",
    nombaAccountId: "nomba-holder-1",
    nombaAccountNumber: "9912345678",
    bankName: "Settlr Bank",
    createdAt: new Date().toISOString(),
    summary: {
      totalInvoiced: 1200000,
      totalPaid: 1000000,
      totalOutstanding: 200000,
      invoiceCount: 3,
    },
  },
  {
    id: "client-2",
    name: "Devon Agency",
    email: "hello@devon.co",
    nombaAccountId: "nomba-holder-2",
    nombaAccountNumber: "9987654321",
    bankName: "Settlr Bank",
    createdAt: new Date().toISOString(),
    summary: {
      totalInvoiced: 750000,
      totalPaid: 750000,
      totalOutstanding: 0,
      invoiceCount: 2,
    },
  },
  {
    id: "client-3",
    name: "Sarah Jenkins (Design)",
    email: "sarah@jenkins.design",
    nombaAccountId: "nomba-holder-3",
    nombaAccountNumber: "9955443322",
    bankName: "Settlr Bank",
    createdAt: new Date().toISOString(),
    summary: {
      totalInvoiced: 340000,
      totalPaid: 180000,
      totalOutstanding: 160000,
      invoiceCount: 2,
    },
  },
];

const MOCK_INVOICES_LOOKUP: Record<string, Invoice[]> = {
  "client-1": [
    {
      id: "invoice-1-3",
      clientId: "client-1",
      description: "API Development Sprint (NGN 200,000 outstanding)",
      expectedAmount: "200000",
      amountReceived: "0",
      status: "PENDING",
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      transactions: [],
    },
  ],
  "client-3": [
    {
      id: "invoice-3-1",
      clientId: "client-3",
      description: "Illustration Mockups (NGN 120,000 outstanding)",
      expectedAmount: "300000",
      amountReceived: "180000",
      status: "PARTIALLY_PAID",
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      transactions: [],
    },
    {
      id: "invoice-3-2",
      clientId: "client-3",
      description: "Color Palette Selection (NGN 40,000 outstanding)",
      expectedAmount: "40000",
      amountReceived: "0",
      status: "PENDING",
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      transactions: [],
    },
  ],
};

export default function UnmatchedPage() {
  const [transactions, setTransactions] =
    useState<UnmatchedTransaction[]>(INITIAL_TRANSACTIONS);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Match Modal state
  const [selectedTx, setSelectedTx] = useState<UnmatchedTransaction | null>(
    null,
  );
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [modalClientId, setModalClientId] = useState<string>("client-1");
  const [modalInvoiceId, setModalInvoiceId] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchTransactions = () => {};
  const fetchClientsList = () => {};

  // Derived state for client open invoices
  const clientInvoices = modalClientId
    ? MOCK_INVOICES_LOOKUP[modalClientId] || []
    : [];

  const handleOpenMatchModal = (tx: UnmatchedTransaction) => {
    setSelectedTx(tx);
    if (clients.length > 0) {
      const targetClientId = tx.clientId || clients[0].id;
      setModalClientId(targetClientId);
      const openInvoices = MOCK_INVOICES_LOOKUP[targetClientId] || [];
      setModalInvoiceId(openInvoices.length > 0 ? openInvoices[0].id : "");
    }
    setModalError(null);
  };

  const handleSelectClient = (clientId: string) => {
    setModalClientId(clientId);
    const openInvoices = MOCK_INVOICES_LOOKUP[clientId] || [];
    setModalInvoiceId(openInvoices.length > 0 ? openInvoices[0].id : "");
  };

  const handleConfirmMatch = () => {
    if (!selectedTx || !modalInvoiceId) {
      setModalError("Please select a valid invoice to apply the payment");
      return;
    }

    setSubmitting(true);
    setModalError(null);

    // Simulate match completion on client side
    setTimeout(() => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== selectedTx.id));
      setSelectedTx(null);
      setSubmitting(false);
      alert("Payment reconciled successfully!");
    }, 400);
  };

  return (
    <div className="flex-1 p-6 space-y-6">
      {/* Page Title */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Unmatched Transactions
          </h1>
          <p className="text-xs text-text-secondary">
            Manual reconciliation dashboard for orphaned or unmatched webhook
            payments.
          </p>
        </div>
        <button
          onClick={fetchTransactions}
          className="btn-secondary text-xs py-2 px-4"
        >
          Refresh Queue
        </button>
      </section>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary text-sm">
            Loading Unmatched Queue...
          </p>
        </div>
      ) : error ? (
        <div className="card-panel border-status-unmatched/30 bg-status-unmatched/5 p-6 text-center max-w-xl mx-auto space-y-4">
          <p className="text-status-unmatched font-semibold">
            Error Loading Queue
          </p>
          <p className="text-xs text-text-secondary">{error}</p>
          <button onClick={fetchTransactions} className="btn-secondary text-xs">
            Try Again
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Main Unmatched List Panel */}
          <div className="card-panel p-0 overflow-hidden">
            <div className="overflow-x-auto">
              {transactions.length === 0 ? (
                <div className="p-16 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-status-paid/10 flex items-center justify-center text-status-paid mx-auto text-xl font-bold border border-status-paid/25">
                    ✓
                  </div>
                  <div className="space-y-1">
                    <p className="text-text-primary font-bold text-sm">
                      Queue Clear
                    </p>
                    <p className="text-xs text-text-secondary">
                      All incoming payments successfully matched to client
                      invoices.
                    </p>
                  </div>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-custom text-xs uppercase tracking-wider text-text-secondary">
                      <th className="p-4 font-semibold">Reference</th>
                      <th className="p-4 font-semibold">Amount Received</th>
                      <th className="p-4 font-semibold">Destination Account</th>
                      <th className="p-4 font-semibold">Reason</th>
                      <th className="p-4 font-semibold">Received Date</th>
                      <th className="p-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-custom/50 text-sm">
                    {transactions.map((tx) => {
                      const amount = Number(tx.amount);
                      const payload =
                        tx.rawPayload as NombaWebhookPayload | null;
                      const bankAccount =
                        payload?.accountNumber ||
                        payload?.bankAccountNumber ||
                        "N/A";

                      // Identify reason
                      let reason = "Dedicated Account Not Recognized";
                      let reasonClass =
                        "text-status-unmatched bg-status-unmatched/10 border-status-unmatched/25";
                      if (tx.clientId) {
                        reason = "Client has no open invoices";
                        reasonClass =
                          "text-status-partial bg-status-partial/10 border-status-partial/20";
                      }

                      return (
                        <tr
                          key={tx.id}
                          className="table-row-hover transition-colors"
                        >
                          <td className="p-4 font-mono font-semibold text-text-primary">
                            {tx.nombaReference}
                          </td>
                          <td className="p-4 font-bold text-text-primary">
                            ₦{amount.toLocaleString()}
                          </td>
                          <td className="p-4 font-mono text-xs">
                            {bankAccount}
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold border ${reasonClass}`}
                            >
                              {reason}
                            </span>
                          </td>
                          <td className="p-4 text-text-secondary text-xs">
                            {new Date(tx.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleOpenMatchModal(tx)}
                              className="btn-primary text-xs py-1 px-3"
                            >
                              Match
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Matching Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background-custom/80 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border-custom rounded-lg w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border-custom/50 pb-3">
              <div>
                <h3 className="text-lg font-bold">Manual Payment Match</h3>
                <p className="text-xs text-text-secondary">
                  Reconcile Ref: {selectedTx.nombaReference}
                </p>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="text-text-secondary hover:text-text-primary focus:outline-none flex items-center justify-center"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={16} />
                <p className="sr-only">cancel</p>
              </button>
            </div>

            <div className="space-y-4">
              {modalError && (
                <div className="p-3 bg-status-unmatched/10 border border-status-unmatched/20 rounded text-status-unmatched text-xs font-semibold">
                  {modalError}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-semibold text-text-secondary uppercase">
                  Amount to apply
                </p>
                <p className="text-lg font-bold text-brand">
                  ₦{Number(selectedTx.amount).toLocaleString()}
                </p>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="modalClientIdSelect"
                  className="text-xs font-semibold text-text-secondary block"
                >
                  1. Select Target Client
                </label>
                <select
                  id="modalClientIdSelect"
                  aria-label="Select Target Client"
                  title="Select Target Client"
                  value={modalClientId}
                  onChange={(e) => handleSelectClient(e.target.value)}
                  className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-xs focus:outline-none focus:border-brand text-text-primary"
                >
                  <option value="" disabled>
                    -- Select Client --
                  </option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.nombaAccountNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="modalInvoiceIdSelect"
                  className="text-xs font-semibold text-text-secondary block"
                >
                  2. Select Open Invoice
                </label>
                <select
                  id="modalInvoiceIdSelect"
                  aria-label="Select Open Invoice"
                  title="Select Open Invoice"
                  value={modalInvoiceId}
                  onChange={(e) => setModalInvoiceId(e.target.value)}
                  className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-xs focus:outline-none focus:border-brand text-text-primary"
                  disabled={clientInvoices.length === 0}
                >
                  {clientInvoices.length === 0 ? (
                    <option value="">
                      No open invoices found for this client
                    </option>
                  ) : (
                    clientInvoices.map((inv) => {
                      const expected = Number(inv.expectedAmount);
                      const received = Number(inv.amountReceived);
                      const remaining = expected - received;
                      return (
                        <option key={inv.id} value={inv.id}>
                          {inv.description} (Rem: ₦{remaining.toLocaleString()})
                        </option>
                      );
                    })
                  )}
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-border-custom/50">
                <button
                  type="button"
                  onClick={() => setSelectedTx(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmMatch}
                  disabled={submitting || !modalInvoiceId}
                  className="btn-primary text-xs"
                >
                  {submitting ? "Processing match..." : "Reconcile Match"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
