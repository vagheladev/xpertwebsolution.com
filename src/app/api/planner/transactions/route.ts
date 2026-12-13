import { NextRequest, NextResponse } from "next/server";
import { verifyPlannerAdminRequest } from "@/lib/planner-auth";
import { addPlannerTransaction, deletePlannerTransaction } from "@/lib/planner-db";
import { PlannerTransactionSchema } from "@/types/planner";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = PlannerTransactionSchema.safeParse({
      ...body,
      amount: Number(body.amount),
    });
    if (!parsed.success) {
      return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 400 });
    }

    const id = await addPlannerTransaction(parsed.data);
    return NextResponse.json({
      success: true,
      id,
      message: `${parsed.data.type} entry recorded (₹${parsed.data.amount}).`,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Failed to add transaction" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = verifyPlannerAdminRequest(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ success: false, error: "Valid transaction id required." }, { status: 400 });
    }
    await deletePlannerTransaction(id);
    return NextResponse.json({ success: true, message: "Transaction deleted." });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Failed to delete transaction" }, { status: 500 });
  }
}
