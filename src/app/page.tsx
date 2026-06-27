"use client";

import React, { useState } from "react";
import { Client, Transaction } from "@/types";
import AddClientModal from "@/components/AddClientModal";
import AddInvoiceModal from "@/components/AddInvoiceModal";
import DashboardHeader from "@/components/DashboardHeader";
import MetricCards from "@/components/MetricCards";
import ReconciliationChart from "@/components/ReconciliationChart";
import ClientBalancesTable from "@/components/ClientBalancesTable";
import QuickStats from "@/components/QuickStats";
import DashboardSidebar, { DashboardTransaction } from "@/components/DashboardSidebar";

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
    }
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
    }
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
    }
  }
];

const INITIAL_UNMATCHED_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-unmatched-1",
    invoiceId: null,
    clientId: null,
    nombaReference: "ref-998811",
    amount: "150000",
    type: "UNMATCHED",
    rawPayload: {},
    createdAt: new Date().toISOString()
  },
  {
    id: "tx-unmatched-2",
    invoiceId: null,
    clientId: null,
    nombaReference: "ref-998812",
    amount: "45000",
    type: "UNMATCHED",
    rawPayload: {},
    createdAt: new Date().toISOString()
  }
];

const INITIAL_RECENT_TRANSACTIONS: DashboardTransaction[] = [
  {
    id: "tx-1",
    invoiceId: "invoice-1-1",
    clientId: "client-1",
    nombaReference: "ref-101",
    amount: "500000",
    type: "EXACT",
    rawPayload: {},
    createdAt: new Date().toISOString(),
    clientName: "Acme Corp Ltd",
    invoiceDesc: "Q2 Web Design Phase 2"
  },
  {
    id: "tx-2",
    invoiceId: "invoice-2-1",
    clientId: "client-2",
    nombaReference: "ref-102",
    amount: "400000",
    type: "EXACT",
    rawPayload: {},
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    clientName: "Devon Agency",
    invoiceDesc: "Brand Identity Design"
  },
  {
    id: "tx-3",
    invoiceId: "invoice-3-1",
    clientId: "client-3",
    nombaReference: "ref-103",
    amount: "180000",
    type: "UNDERPAYMENT",
    rawPayload: {},
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    clientName: "Sarah Jenkins (Design)",
    invoiceDesc: "Illustration Mockups"
  }
];

export default function DashboardPage() {
  // Page state
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [unmatchedTransactions, setUnmatchedTransactions] = useState<Transaction[]>(INITIAL_UNMATCHED_TRANSACTIONS);
  const [recentTransactions, setRecentTransactions] = useState<DashboardTransaction[]>(INITIAL_RECENT_TRANSACTIONS);

  // Modals state
  const [isClientModalOpen, setIsClientModalOpen] = useState<boolean>(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState<boolean>(false);

  // For invoice creation (must select a client in the quick modal)
  const [invoiceClientId, setInvoiceClientId] = useState<string>("client-1");

  const [usdRate] = useState<number>(1645.0);

  // Submit client
  const handleAddClient = async (name: string, email: string) => {
    const newClient: Client = {
      id: `client-${Date.now()}`,
      name,
      email: email || null,
      nombaAccountId: `mock-holder-${Date.now()}`,
      nombaAccountNumber: Math.floor(1000000000 + Math.random() * 9000000000).toString(),
      bankName: "Settlr Bank",
      createdAt: new Date().toISOString(),
      summary: {
        totalInvoiced: 0,
        totalPaid: 0,
        totalOutstanding: 0,
        invoiceCount: 0,
      }
    };
    setClients((prev) => [newClient, ...prev]);
    setIsClientModalOpen(false);
  };

  // Submit invoice
  const handleAddInvoice = async (
    description: string,
    expectedAmount: number,
  ) => {
    if (!invoiceClientId) return;

    setClients((prevClients) =>
      prevClients.map((c) => {
        if (c.id === invoiceClientId) {
          const summary = c.summary || {
            totalInvoiced: 0,
            totalPaid: 0,
            totalOutstanding: 0,
            invoiceCount: 0,
          };
          return {
            ...c,
            summary: {
              ...summary,
              totalInvoiced: summary.totalInvoiced + expectedAmount,
              totalOutstanding: summary.totalOutstanding + expectedAmount,
              invoiceCount: summary.invoiceCount + 1,
            },
          };
        }
        return c;
      }),
    );

    setIsInvoiceModalOpen(false);
  };

  // Calculate metrics
  const totalOutstanding = clients.reduce(
    (acc, c) => acc + (c.summary?.totalOutstanding || 0),
    0,
  );
  const totalReconciled = clients.reduce(
    (acc, c) => acc + (c.summary?.totalPaid || 0),
    0,
  );
  const unmatchedBalance = unmatchedTransactions.reduce(
    (acc, tx) => acc + Number(tx.amount),
    0,
  );
  const totalInvoiced = totalOutstanding + totalReconciled;
  const autoMatchRate = 100;

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <DashboardHeader />

      {/* Main double column dashboard panel */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Dynamic Metrics, Chart, Ledger Table */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          <MetricCards
            totalOutstanding={totalOutstanding}
            totalReconciled={totalReconciled}
            unmatchedBalance={unmatchedBalance}
          />

          <ReconciliationChart />

          <ClientBalancesTable
            clients={clients}
            onAddClientClick={() => setIsClientModalOpen(true)}
          />

          <QuickStats
            autoMatchRate={autoMatchRate}
            totalInvoiced={totalInvoiced}
            activeClientsCount={clients.length}
            unmatchedCount={unmatchedTransactions.length}
          />
        </main>

        <DashboardSidebar
          usdRate={usdRate}
          recentTransactions={recentTransactions}
          onCreateQuickInvoiceClick={() => setIsInvoiceModalOpen(true)}
        />
      </div>

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onSubmit={handleAddClient}
      />

      {/* Quick Add Invoice Modal */}
      {isInvoiceModalOpen && clients.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background-custom/80 backdrop-blur-sm p-4">
          <div className="bg-surface border border-border-custom rounded-lg w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border-custom/50 pb-3">
              <h3 className="text-lg font-bold">Create Quick Invoice</h3>
              <button
                onClick={() => setIsInvoiceModalOpen(false)}
                className="text-text-secondary hover:text-text-primary focus:outline-none"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label
                  htmlFor="invoiceClientIdSelect"
                  className="text-xs font-semibold text-text-secondary block"
                >
                  Select Client
                </label>
                <select
                  id="invoiceClientIdSelect"
                  aria-label="Select Client"
                  title="Select Client"
                  value={invoiceClientId}
                  onChange={(e) => setInvoiceClientId(e.target.value)}
                  className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-brand text-text-primary"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.nombaAccountNumber})
                    </option>
                  ))}
                </select>
              </div>

              <AddInvoiceModal
                isOpen={isInvoiceModalOpen}
                clientName={
                  clients.find((c) => c.id === invoiceClientId)?.name || ""
                }
                onClose={() => setIsInvoiceModalOpen(false)}
                onSubmit={handleAddInvoice}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
