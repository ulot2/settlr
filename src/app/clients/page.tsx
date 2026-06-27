"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Client, ClientDetails, Invoice } from "@/types";
import ClientsLedger from "@/components/ClientsLedger";
import ClientDetailCard from "@/components/ClientDetailCard";
import AddClientModal from "@/components/AddClientModal";
import AddInvoiceModal from "@/components/AddInvoiceModal";

const INITIAL_CLIENTS: Record<string, ClientDetails> = {
  "client-1": {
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
    invoices: [
      {
        id: "invoice-1-1",
        clientId: "client-1",
        description: "Q2 Web Design Phase 2",
        expectedAmount: "500000",
        amountReceived: "500000",
        status: "PAID",
        dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
        createdAt: new Date().toISOString(),
        transactions: [
          {
            id: "tx-1",
            invoiceId: "invoice-1-1",
            clientId: "client-1",
            nombaReference: "ref-101",
            amount: "500000",
            type: "EXACT",
            rawPayload: {},
            createdAt: new Date().toISOString()
          }
        ]
      },
      {
        id: "invoice-1-2",
        clientId: "client-1",
        description: "SEO Optimization Monthly",
        expectedAmount: "500000",
        amountReceived: "500000",
        status: "PAID",
        dueDate: new Date(Date.now() + 86400000 * 10).toISOString(),
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        transactions: [
          {
            id: "tx-1-2",
            invoiceId: "invoice-1-2",
            clientId: "client-1",
            nombaReference: "ref-101-2",
            amount: "500000",
            type: "EXACT",
            rawPayload: {},
            createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
          }
        ]
      },
      {
        id: "invoice-1-3",
        clientId: "client-1",
        description: "API Development Sprint",
        expectedAmount: "200000",
        amountReceived: "0",
        status: "PENDING",
        dueDate: new Date(Date.now() - 86400000 * 2).toISOString(),
        createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
        transactions: []
      }
    ],
    unmatchedTransactions: []
  },
  "client-2": {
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
    invoices: [
      {
        id: "invoice-2-1",
        clientId: "client-2",
        description: "Brand Identity Design",
        expectedAmount: "400000",
        amountReceived: "400000",
        status: "PAID",
        dueDate: new Date().toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        transactions: [
          {
            id: "tx-2",
            invoiceId: "invoice-2-1",
            clientId: "client-2",
            nombaReference: "ref-102",
            amount: "400000",
            type: "EXACT",
            rawPayload: {},
            createdAt: new Date(Date.now() - 86400000).toISOString()
          }
        ]
      },
      {
        id: "invoice-2-2",
        clientId: "client-2",
        description: "Mobile App Wireframes",
        expectedAmount: "350000",
        amountReceived: "350000",
        status: "PAID",
        dueDate: new Date().toISOString(),
        createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
        transactions: [
          {
            id: "tx-2-2",
            invoiceId: "invoice-2-2",
            clientId: "client-2",
            nombaReference: "ref-102-2",
            amount: "350000",
            type: "EXACT",
            rawPayload: {},
            createdAt: new Date(Date.now() - 86400000 * 15).toISOString()
          }
        ]
      }
    ],
    unmatchedTransactions: []
  },
  "client-3": {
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
    invoices: [
      {
        id: "invoice-3-1",
        clientId: "client-3",
        description: "Illustration Mockups",
        expectedAmount: "300000",
        amountReceived: "180000",
        status: "PARTIALLY_PAID",
        dueDate: new Date().toISOString(),
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        transactions: [
          {
            id: "tx-3",
            invoiceId: "invoice-3-1",
            clientId: "client-3",
            nombaReference: "ref-103",
            amount: "180000",
            type: "UNDERPAYMENT",
            rawPayload: {},
            createdAt: new Date(Date.now() - 172800000).toISOString()
          }
        ]
      },
      {
        id: "invoice-3-2",
        clientId: "client-3",
        description: "Color Palette Selection",
        expectedAmount: "40000",
        amountReceived: "0",
        status: "PENDING",
        dueDate: new Date().toISOString(),
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        transactions: []
      }
    ],
    unmatchedTransactions: []
  }
};

function ClientsContent() {
  const searchParams = useSearchParams();
  const urlClientId = searchParams.get("id");

  const [clientDetailsMap, setClientDetailsMap] = useState<Record<string, ClientDetails>>(INITIAL_CLIENTS);

  const clients = Object.values(clientDetailsMap);

  const [selectedClientId, setSelectedClientId] = useState<string | null>(
    urlClientId || "client-1",
  );
  const selectedClientDetails = selectedClientId ? (clientDetailsMap[selectedClientId] || null) : null;
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedLoading, setSelectedLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isClientModalOpen, setIsClientModalOpen] = useState<boolean>(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState<boolean>(false);

  const fetchClients = () => {};

  // Add Client handler
  const handleAddClient = async (name: string, email: string) => {
    const newId = `client-${Date.now()}`;
    const newClient: ClientDetails = {
      id: newId,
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
      },
      invoices: [],
      unmatchedTransactions: []
    };
    setClientDetailsMap((prev) => ({
      ...prev,
      [newId]: newClient,
    }));
    setSelectedClientId(newId);
    setIsClientModalOpen(false);
  };

  // Add Invoice handler
  const handleAddInvoice = async (description: string, expectedAmount: number, dueDate?: string) => {
    if (!selectedClientId) return;

    setClientDetailsMap((prev) => {
      const current = prev[selectedClientId];
      if (!current) return prev;

      const newInvoice: Invoice = {
        id: `invoice-${Date.now()}`,
        clientId: selectedClientId,
        description,
        expectedAmount: expectedAmount.toString(),
        amountReceived: "0",
        status: "PENDING",
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        createdAt: new Date().toISOString(),
        transactions: [],
      };

      const updatedInvoices = [newInvoice, ...current.invoices];
      const updatedSummary = {
        totalInvoiced: current.summary.totalInvoiced + expectedAmount,
        totalPaid: current.summary.totalPaid,
        totalOutstanding: current.summary.totalOutstanding + expectedAmount,
        invoiceCount: current.summary.invoiceCount + 1,
      };

      return {
        ...prev,
        [selectedClientId]: {
          ...current,
          summary: updatedSummary,
          invoices: updatedInvoices,
        },
      };
    });

    setIsInvoiceModalOpen(false);
  };

  return (
    <div className="flex-1 p-6 space-y-6">
      {/* Page Title */}
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary">Clients</h1>
        <p className="text-xs text-text-secondary">Manage freelancer clients, invoices, and payment profiles.</p>
      </section>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary text-sm">Loading Clients...</p>
        </div>
      ) : error ? (
        <div className="card-panel border-status-unmatched/30 bg-status-unmatched/5 p-6 text-center max-w-xl mx-auto space-y-4">
          <p className="text-status-unmatched font-semibold">Error Loading Clients</p>
          <p className="text-xs text-text-secondary">{error}</p>
          <button onClick={fetchClients} className="btn-secondary text-xs">Try Again</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Client List (7 cols) */}
          <div className="lg:col-span-7">
            <ClientsLedger
              clients={clients}
              selectedClientId={selectedClientId}
              onSelectClient={setSelectedClientId}
              onOpenAddClientModal={() => setIsClientModalOpen(true)}
              onRefresh={fetchClients}
            />
          </div>

          {/* Client Detail (5 cols) */}
          <div className="lg:col-span-5">
            <ClientDetailCard
              selectedClientDetails={selectedClientDetails}
              selectedLoading={selectedLoading}
              onOpenAddInvoiceModal={() => setIsInvoiceModalOpen(true)}
            />
          </div>
        </div>
      )}

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onSubmit={handleAddClient}
      />

      {/* Add Invoice Modal */}
      <AddInvoiceModal
        isOpen={isInvoiceModalOpen}
        clientName={selectedClientDetails?.name || ""}
        onClose={() => setIsInvoiceModalOpen(false)}
        onSubmit={handleAddInvoice}
      />
    </div>
  );
}

export default function ClientsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary text-sm">Loading Clients Page...</p>
        </div>
      }
    >
      <ClientsContent />
    </Suspense>
  );
}
