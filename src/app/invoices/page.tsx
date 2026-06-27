"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

interface Invoice {
  id: string;
  clientId: string;
  description: string;
  expectedAmount: string;
  amountReceived: string;
  status: "PENDING" | "PARTIALLY_PAID" | "PAID" | "OVERPAID";
  dueDate: string | null;
  createdAt: string;
  client: {
    name: string;
    nombaAccountNumber: string;
  };
}

export default function InvoicesPage() {
  const router = useRouter();

  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: "invoice-1-1",
      clientId: "client-1",
      description: "Q2 Web Design Phase 2",
      expectedAmount: "500000",
      amountReceived: "500000",
      status: "PAID",
      dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
      createdAt: new Date().toISOString(),
      client: {
        name: "Acme Corp Ltd",
        nombaAccountNumber: "9912345678"
      }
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
      client: {
        name: "Acme Corp Ltd",
        nombaAccountNumber: "9912345678"
      }
    },
    {
      id: "invoice-2-1",
      clientId: "client-2",
      description: "Brand Identity Design",
      expectedAmount: "400000",
      amountReceived: "400000",
      status: "PAID",
      dueDate: new Date().toISOString(),
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      client: {
        name: "Devon Agency",
        nombaAccountNumber: "9987654321"
      }
    },
    {
      id: "invoice-3-1",
      clientId: "client-3",
      description: "Illustration Mockups",
      expectedAmount: "300000",
      amountReceived: "180000",
      status: "PARTIALLY_PAID",
      dueDate: new Date().toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      client: {
        name: "Sarah Jenkins (Design)",
        nombaAccountNumber: "9955443322"
      }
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
      client: {
        name: "Acme Corp Ltd",
        nombaAccountNumber: "9912345678"
      }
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
      client: {
        name: "Sarah Jenkins (Design)",
        nombaAccountNumber: "9955443322"
      }
    }
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const fetchInvoices = () => {};

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return { label: "Paid", color: "text-status-paid border-status-paid/20 bg-status-paid/10", icon: "✓" };
      case "PARTIALLY_PAID":
        return { label: "Partial", color: "text-status-partial border-status-partial/20 bg-status-partial/10", icon: "⚠" };
      case "OVERPAID":
        return { label: "Overpaid", color: "text-status-overpaid border-status-overpaid/20 bg-status-overpaid/10", icon: "+" };
      default:
        return { label: "Pending", color: "text-status-partial border-status-partial/20 bg-status-partial/5", icon: "•" };
    }
  };

  // Filter invoices based on status filter and search term
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesStatus = statusFilter === "ALL" || invoice.status === statusFilter;
    const matchesSearch =
      invoice.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.client.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="flex-1 p-6 space-y-6">
      {/* Page Title */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">Invoices</h1>
          <p className="text-xs text-text-secondary">View and track all client invoices and payments.</p>
        </div>
        <button onClick={fetchInvoices} className="btn-secondary text-xs py-2 px-4">
          Refresh
        </button>
      </section>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary text-sm">Loading Invoices...</p>
        </div>
      ) : error ? (
        <div className="card-panel border-status-unmatched/30 bg-status-unmatched/5 p-6 text-center max-w-xl mx-auto space-y-4">
          <p className="text-status-unmatched font-semibold">Error Loading Invoices</p>
          <p className="text-xs text-text-secondary">{error}</p>
          <button onClick={fetchInvoices} className="btn-secondary text-xs">Try Again</button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface p-4 rounded-lg border border-border-custom">
            {/* Status Filter Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "PENDING", "PARTIALLY_PAID", "PAID", "OVERPAID"].map((status) => {
                const label = status === "PARTIALLY_PAID" ? "Partial" : status.charAt(0) + status.slice(1).toLowerCase().replace("_", " ");
                const isActive = statusFilter === status;
                return (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold tracking-wide transition-all ${
                      isActive
                        ? "bg-brand text-background-custom font-bold"
                        : "text-text-secondary hover:text-text-primary hover:bg-border-custom/35"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="w-full md:w-72 relative">
              <input
                type="text"
                placeholder="Search description or client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-background-custom border border-border-custom rounded px-3 py-2 text-xs focus:outline-none focus:border-brand text-text-primary pl-8"
              />
              <svg className="w-4 h-4 text-text-secondary absolute left-2.5 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Invoices List Panel */}
          <div className="card-panel p-0 overflow-hidden">
            <div className="overflow-x-auto">
              {filteredInvoices.length === 0 ? (
                <div className="p-12 text-center text-text-secondary italic text-sm">
                  {invoices.length === 0 ? "No invoices created yet." : "No invoices match the selected filters."}
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-custom text-xs uppercase tracking-wider text-text-secondary">
                      <th className="p-4 font-semibold">Description</th>
                      <th className="p-4 font-semibold">Client Name</th>
                      <th className="p-4 font-semibold">Expected</th>
                      <th className="p-4 font-semibold">Received</th>
                      <th className="p-4 font-semibold">Due Date</th>
                      <th className="p-4 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-custom/50 text-sm">
                    {filteredInvoices.map((inv) => {
                      const badge = getStatusBadge(inv.status);
                      const expected = Number(inv.expectedAmount);
                      const received = Number(inv.amountReceived);

                      return (
                        <tr
                          key={inv.id}
                          onClick={() => router.push(`/clients?id=${inv.clientId}`)}
                          className="table-row-hover cursor-pointer transition-colors"
                          title="Click to view client details"
                        >
                          <td className="p-4 font-medium text-text-primary">
                            {inv.description}
                          </td>
                          <td className="p-4 text-text-secondary">
                            <p className="text-text-primary">{inv.client.name}</p>
                            <p className="text-[10px] text-text-secondary mt-0.5">{inv.client.nombaAccountNumber}</p>
                          </td>
                          <td className="p-4 font-medium text-text-primary">
                            ₦{expected.toLocaleString()}
                          </td>
                          <td className="p-4 text-text-secondary">
                            ₦{received.toLocaleString()}
                          </td>
                          <td className="p-4 text-text-secondary text-xs">
                            {inv.dueDate
                              ? new Date(inv.dueDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
                              : "No due date"}
                          </td>
                          <td className="p-4 text-right">
                            <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
                              <span>{badge.icon}</span>
                              <span>{badge.label}</span>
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
        </div>
      )}
    </div>
  );
}
