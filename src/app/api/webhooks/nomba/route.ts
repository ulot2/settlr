import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/webhooks/nomba
 * Active webhook listener. Receives incoming transaction notifications from Nomba
 * and logs them for debug/development purposes.
 */
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    console.log("[Webhook] Received raw callback body:", rawBody);

    let payload: Record<string, unknown> = {};
    if (rawBody) {
      try {
        payload = JSON.parse(rawBody);
      } catch (err) {
        console.warn("[Webhook] Could not parse body as JSON. Logging raw string instead.");
      }
    }

    console.log("[Webhook] Parsed payload:", JSON.stringify(payload, null, 2));

    // Acknowledge receipt of the webhook to Nomba
    return NextResponse.json({
      received: true,
      message: "Webhook logged. Business logic skipped (simplification mode)."
    }, { status: 200 });

  } catch (error) {
    console.error("[Webhook] Error handling Nomba webhook:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
