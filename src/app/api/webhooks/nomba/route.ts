import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import db from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    
    // Parse the body as JSON for logging and processing
    let body: any = {};
    if (rawBody) {
      try {
        body = JSON.parse(rawBody);
      } catch (err) {
        console.warn("[Webhook] Could not parse raw body as JSON:", rawBody);
      }
    }

    // Retrieve signature header (checking case-insensitively)
    const signature = 
      request.headers.get("nomba-signature") || 
      request.headers.get("x-nomba-signature");

    const signatureKey = process.env.NOMBA_SIGNATURE_KEY;

    // Check if signature verification should be skipped
    if (!signatureKey || signatureKey === "bypass" || signatureKey === "mock") {
      console.warn("[Webhook] Webhook signature key not configured/bypassed. Bypassing signature verification.");
    } else {
      if (!signature) {
        console.error("[Webhook] Verification failed: Missing signature header.");
        return NextResponse.json(
          { error: "Missing signature header (nomba-signature)" },
          { status: 400 }
        );
      }

      // Compute HMAC-SHA256 signature
      const hmac = crypto.createHmac("sha256", signatureKey);
      const calculatedSignature = hmac.update(rawBody).digest("hex");

      const calculatedBuffer = Buffer.from(calculatedSignature, "utf-8");
      const signatureBuffer = Buffer.from(signature, "utf-8");

      // timingSafeEqual throws an error if buffers have different lengths
      if (
        calculatedBuffer.length !== signatureBuffer.length ||
        !crypto.timingSafeEqual(calculatedBuffer, signatureBuffer)
      ) {
        console.error("[Webhook] Verification failed: Signature mismatch.");
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }

      console.log("[Webhook] Signature verified successfully.");
    }

    console.log("[Webhook] Received verified body:", JSON.stringify(body, null, 2));

    // Extract payment details (Nomba virtual account payment payload)
    const data = (body.data || body) as Record<string, any>;
    const amount = Number(data.amount);
    const accountNumber = data.bankAccountNumber || data.accountNumber;
    const nombaReference = data.paymentReference || data.transactionId || data.reference;

    if (!amount || !accountNumber || !nombaReference) {
      console.warn("[Webhook] Webhook missing required fields:", { amount, accountNumber, nombaReference });
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Deduplication check (Idempotency)
    const existingTransaction = await db.transaction.findUnique({
      where: { nombaReference }
    });

    if (existingTransaction) {
      console.log(`[Webhook] Duplicate webhook received for transaction reference ${nombaReference}. Ignoring.`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Find Client matching the virtual account number
    const client = await db.client.findFirst({
      where: { nombaAccountNumber: String(accountNumber) }
    });

    if (!client) {
      console.warn(`[Webhook] No client found matching account number ${accountNumber}. Storing as UNMATCHED.`);
      await db.transaction.create({
        data: {
          nombaReference,
          amount,
          type: "UNMATCHED",
          rawPayload: body || {},
        }
      });
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Find oldest open invoice (PENDING or PARTIALLY_PAID) for the client
    const oldestOpenInvoice = await db.invoice.findFirst({
      where: {
        clientId: client.id,
        status: { in: ["PENDING", "PARTIALLY_PAID"] }
      },
      orderBy: { createdAt: "asc" } // oldest first
    });

    if (!oldestOpenInvoice) {
      console.warn(`[Webhook] No open invoice found for client ${client.name} (${client.id}). Storing as UNMATCHED.`);
      await db.transaction.create({
        data: {
          clientId: client.id,
          nombaReference,
          amount,
          type: "UNMATCHED",
          rawPayload: body || {},
        }
      });
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Calculate updated amount received
    const currentReceived = Number(oldestOpenInvoice.amountReceived);
    const expected = Number(oldestOpenInvoice.expectedAmount);
    const newTotal = currentReceived + amount;

    let invoiceStatus: "PAID" | "PARTIALLY_PAID" | "OVERPAID" = "PARTIALLY_PAID";
    let transactionType: "EXACT" | "UNDERPAYMENT" | "OVERPAYMENT" = "UNDERPAYMENT";

    if (newTotal === expected) {
      invoiceStatus = "PAID";
      transactionType = "EXACT";
    } else if (newTotal < expected) {
      invoiceStatus = "PARTIALLY_PAID";
      transactionType = "UNDERPAYMENT";
    } else if (newTotal > expected) {
      invoiceStatus = "OVERPAID";
      transactionType = "OVERPAYMENT";
    }

    console.log(`[Webhook] Matching payment to invoice ${oldestOpenInvoice.id} (${invoiceStatus}):`, {
      expected,
      currentReceived,
      paymentAmount: amount,
      newTotal
    });

    // Save updates in a transaction block
    await db.$transaction(async (tx) => {
      await tx.invoice.update({
        where: { id: oldestOpenInvoice.id },
        data: {
          amountReceived: newTotal,
          status: invoiceStatus
        }
      });

      await tx.transaction.create({
        data: {
          invoiceId: oldestOpenInvoice.id,
          clientId: client.id,
          nombaReference,
          amount,
          type: transactionType,
          rawPayload: body || {},
        }
      });
    });

    console.log(`[Webhook] Successfully reconciled transaction ${nombaReference} for client ${client.name}.`);
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("Error processing Nomba webhook:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json(
      { error: errorMessage },
      { status: 400 }
    );
  }
}
