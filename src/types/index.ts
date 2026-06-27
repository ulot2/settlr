export interface ClientSummary {
  totalInvoiced: number;
  totalPaid: number;
  totalOutstanding: number;
  invoiceCount: number;
}

export interface Client {
  id: string;
  name: string;
  email: string | null;
  nombaAccountId: string;
  nombaAccountNumber: string;
  bankName: string | null;
  createdAt: string;
  summary: ClientSummary;
}

export interface Transaction {
  id: string;
  invoiceId: string | null;
  clientId: string | null;
  nombaReference: string;
  amount: string;
  type: "EXACT" | "UNDERPAYMENT" | "OVERPAYMENT" | "UNMATCHED";
  rawPayload: unknown;
  createdAt: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  description: string;
  expectedAmount: string;
  amountReceived: string;
  status: "PENDING" | "PARTIALLY_PAID" | "PAID" | "OVERPAID";
  dueDate: string | null;
  createdAt: string;
  transactions: Transaction[];
}

export interface ClientDetails extends Client {
  invoices: Invoice[];
  unmatchedTransactions: Transaction[];
}
