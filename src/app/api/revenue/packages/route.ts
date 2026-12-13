import { NextResponse } from "next/server";
import { getServicePackages, createServicePackage } from "@/lib/revenue-db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const onlyActive = searchParams.get("onlyActive") === "true";

    const packages = await getServicePackages(onlyActive);
    return NextResponse.json({ success: true, packages });
  } catch (error: any) {
    console.error("GET /api/revenue/packages error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch packages" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name || !body.price) {
      return NextResponse.json(
        { success: false, error: "Package name and price are required" },
        { status: 400 }
      );
    }

    const newId = await createServicePackage(body);
    return NextResponse.json({
      success: true,
      message: "Service package created successfully",
      id: newId,
    });
  } catch (error: any) {
    console.error("POST /api/revenue/packages error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create package" },
      { status: 500 }
    );
  }
}
