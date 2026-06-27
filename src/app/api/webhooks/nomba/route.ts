import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    
    // Parse the body as JSON for logging and processing
    let body: Record<string, unknown> = {};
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
      console.warn("[Webhook] Webhook signature key not configured. Bypassing signature verification.");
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

    console.log("Received Nomba Webhook body:", JSON.stringify(body, null, 2));

    // Log headers for debugging
    const headersList: Record<string, string> = {};
    request.headers.forEach((value, key) => {
      headersList[key] = value;
    });
    console.log("Received Nomba Webhook headers:", JSON.stringify(headersList, null, 2));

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
