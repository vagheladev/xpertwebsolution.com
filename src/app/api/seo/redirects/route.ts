import { NextRequest, NextResponse } from "next/server";
import {
  getAllRedirects,
  getActiveRedirects,
  createRedirect,
  updateRedirect,
  deleteRedirect,
} from "@/lib/seo-db";
import { SeoRedirectSchema } from "@/types/seo";

export const dynamic = "force-dynamic";

// GET /api/seo/redirects
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get("activeOnly") === "1";

    if (activeOnly) {
      const active = await getActiveRedirects();
      return NextResponse.json({ success: true, redirects: active });
    }

    const redirects = await getAllRedirects();
    const activeCount = redirects.filter((r) => r.is_active).length;
    const totalHits = redirects.reduce((sum, r) => sum + (r.hit_count || 0), 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalRules: redirects.length,
        activeRules: activeCount,
        totalHits,
      },
      redirects,
    });
  } catch (error: any) {
    console.error("[API SEO Redirects] GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load redirects" },
      { status: 500 }
    );
  }
}

// POST /api/seo/redirects (Create new redirect)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = SeoRedirectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const newId = await createRedirect(
      validation.data,
      body.adminUserId ? Number(body.adminUserId) : undefined,
      body.adminUserName || "SEO Administrator"
    );

    return NextResponse.json({
      success: true,
      id: newId,
      message: "Redirect rule successfully created.",
    });
  } catch (error: any) {
    console.error("[API SEO Redirects] POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create redirect" },
      { status: 400 }
    );
  }
}

// PUT /api/seo/redirects (Update existing redirect)
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const id = Number(body.id);

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "Valid redirect ID is required" },
        { status: 400 }
      );
    }

    await updateRedirect(
      id,
      body,
      body.adminUserId ? Number(body.adminUserId) : undefined,
      body.adminUserName || "SEO Administrator"
    );

    return NextResponse.json({
      success: true,
      message: "Redirect rule successfully updated.",
    });
  } catch (error: any) {
    console.error("[API SEO Redirects] PUT Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update redirect" },
      { status: 400 }
    );
  }
}

// DELETE /api/seo/redirects?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "Valid redirect ID parameter is required" },
        { status: 400 }
      );
    }

    const deleted = await deleteRedirect(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Redirect rule not found or already deleted" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Redirect rule successfully deleted.",
    });
  } catch (error: any) {
    console.error("[API SEO Redirects] DELETE Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete redirect" },
      { status: 500 }
    );
  }
}
