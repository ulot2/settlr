import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getOrCreateDefaultFreelancer } from "@/lib/freelancer";
import { createNombaVirtualAccount } from "@/lib/nomba";

/**
 * GET /api/clients
 * Lists all clients for the default freelancer along with their ledger statistics.
 */
export async function GET() {
  try {
    const freelancer = await getOrCreateDefaultFreelancer();

    const clients = await db.client.findMany({
      where: { freelancerId: freelancer.id },
      include: {
        invoices: {
          select: {
            expectedAmount: true,
            amountReceived: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute ledger statistics for each client
    const clientsWithSummaries = clients.map((client) => {
      let totalInvoiced = 0;
      let totalPaid = 0;

      client.invoices.forEach((invoice) => {
        totalInvoiced += Number(invoice.expectedAmount);
        totalPaid += Number(invoice.amountReceived);
      });

      const totalOutstanding = totalInvoiced - totalPaid;

      // Remove invoices details from the list response to keep it light
      const { invoices, ...clientData } = client;

      return {
        ...clientData,
        summary: {
          totalInvoiced,
          totalPaid,
          totalOutstanding,
          invoiceCount: client.invoices.length,
        },
      };
    });

    return NextResponse.json(clientsWithSummaries, { status: 200 });
  } catch (error) {
    console.error("Error fetching clients:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

/**
 * POST /api/clients
 * Creates a new client and provisions a Nomba virtual account for them.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email } = body;

    if (!name) {
      return NextResponse.json({ error: "Client name is required" }, { status: 400 });
    }

    const freelancer = await getOrCreateDefaultFreelancer();

    // Generate a unique reference for the Nomba API call (between 16 and 64 chars)
    const clientRef = `c-ref-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Call Nomba API (or mock fallback) to provision the virtual account
    const virtualAccount = await createNombaVirtualAccount(name, clientRef);

    // Save client to database
    const newClient = await db.client.create({
      data: {
        freelancerId: freelancer.id,
        name,
        email: email || null,
        nombaAccountId: virtualAccount.accountHolderId,
        nombaAccountNumber: virtualAccount.bankAccountNumber,
        bankName: virtualAccount.bankName,
      },
    });

    console.log(`[Clients API] Saved client ${newClient.name} with account ${newClient.nombaAccountNumber}`);

    return NextResponse.json(newClient, { status: 201 });
  } catch (error) {
    console.error("Error creating client:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
