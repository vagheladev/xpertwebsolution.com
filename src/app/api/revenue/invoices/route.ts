import { NextResponse } from "next/server";
import { getInvoices, createInvoice } from "@/lib/revenue-db";
import { InvoiceItem } from "@/types/revenue";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || undefined;
    const payment_status = searchParams.get("payment_status") || undefined;
    const search = searchParams.get("search") || undefined;
    const limit = Number(searchParams.get("limit")) || 50;
    const offset = Number(searchParams.get("offset")) || 0;

    const { invoices, total } = await getInvoices({
      type,
      payment_status,
      search,
      limit,
      offset,
    });

    return NextResponse.json({ success: true, invoices, total });
  } catch (error: any) {
    console.error("GET /api/revenue/invoices error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.client_name || !body.client_email) {
      return NextResponse.json(
        { success: false, error: "Client Name and Email are required" },
        { status: 400 }
      );
    }

    const items: InvoiceItem[] = body.items || [
      {
        description: body.description || "Cloud Web Hosting & Infrastructure",
        quantity: 1,
        unit_price: Number(body.amount || 14999),
        amount: Number(body.amount || 14999),
      },
    ];

    const invoiceId = await createInvoice(body, items);
    return NextResponse.json({
      success: true,
      message: "Invoice created successfully",
      id: invoiceId,
    });
  } catch (error: any) {
    console.error("POST /api/revenue/invoices error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create invoice" },
      { status: 500 }
    );
  }
}
