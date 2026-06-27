import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

/**
 * GET /api/clients/[id]
 * Retrieves details, invoices, and transaction history for a single client.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clientId } = await context.params;

    const client = await db.client.findUnique({
      where: { id: clientId },
      include: {
        invoices: {
          orderBy: { createdAt: "desc" },
          include: {
            transactions: {
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Also fetch transactions that might not be matched to a specific invoice but are linked to the client
    const unmatchedTransactions = await db.transaction.findMany({
      where: {
        clientId: clientId,
        invoiceId: null,
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute client-wide stats
    let totalInvoiced = 0;
    let totalPaid = 0;

    client.invoices.forEach((invoice) => {
      totalInvoiced += Number(invoice.expectedAmount);
      totalPaid += Number(invoice.amountReceived);
    });

    const totalOutstanding = totalInvoiced - totalPaid;

    return NextResponse.json({
      ...client,
      summary: {
        totalInvoiced,
        totalPaid,
        totalOutstanding,
      },
      unmatchedTransactions,
    }, { status: 200 });
  } catch (error) {
    console.error("Error fetching client details:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
