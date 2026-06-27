import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

/**
 * POST /api/invoices
 * Creates a new invoice for a client.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, description, expectedAmount, dueDate } = body;

    if (!clientId) {
      return NextResponse.json({ error: "clientId is required" }, { status: 400 });
    }
    if (!description) {
      return NextResponse.json({ error: "description is required" }, { status: 400 });
    }
    if (expectedAmount === undefined || expectedAmount === null) {
      return NextResponse.json({ error: "expectedAmount is required" }, { status: 400 });
    }

    const amount = Number(expectedAmount);
    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: "expectedAmount must be a positive number" }, { status: 400 });
    }

    // Verify client exists
    const client = await db.client.findUnique({
      where: { id: clientId },
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Create the invoice in the database
    const newInvoice = await db.invoice.create({
      data: {
        clientId,
        description,
        expectedAmount: amount,
        status: "PENDING",
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    console.log(`[Invoices API] Created invoice for client ${client.name} (Amount: NGN ${amount})`);

    return NextResponse.json(newInvoice, { status: 201 });
  } catch (error) {
    console.error("Error creating invoice:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
