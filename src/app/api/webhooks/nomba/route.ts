import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("Received Nomba Webhook body:", JSON.stringify(body, null, 2));

    // Log headers for debugging signature verification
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
