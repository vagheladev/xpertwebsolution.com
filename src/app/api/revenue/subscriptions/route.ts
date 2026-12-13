import { NextResponse } from "next/server";
import {
  getClientSubscriptions,
  createClientSubscription,
  getRevenueSummary,
} from "@/lib/revenue-db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search") || undefined;
    const limit = Number(searchParams.get("limit")) || 100;
    const offset = Number(searchParams.get("offset")) || 0;

    const { subscriptions, total } = await getClientSubscriptions({
      status,
      search,
      limit,
      offset,
    });

    const summary = await getRevenueSummary();

    return NextResponse.json({
      success: true,
      subscriptions,
      total,
      summary,
    });
  } catch (error: any) {
    console.error("GET /api/revenue/subscriptions error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch subscriptions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.client_name || !body.client_email || !body.domain_or_url || !body.amount) {
      return NextResponse.json(
        {
          success: false,
          error: "Client name, email, domain/URL, and amount are required",
        },
        { status: 400 }
      );
    }

    const newId = await createClientSubscription(body);
    return NextResponse.json({
      success: true,
      message: "Subscription created successfully",
      id: newId,
    });
  } catch (error: any) {
    console.error("POST /api/revenue/subscriptions error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create subscription" },
      { status: 500 }
    );
  }
}
