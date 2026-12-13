import { NextRequest, NextResponse } from "next/server";
import {
  listCategoriesWithSubcategories,
  createCategory,
  createSubcategory,
} from "@/lib/project-files-db";
import { CategoryInputSchema, SubcategoryInputSchema } from "@/types/project-files";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeCounts = searchParams.get("includeCounts") !== "false";
    const categories = await listCategoriesWithSubcategories(includeCounts);
    return NextResponse.json({ success: true, categories });
  } catch (error: any) {
    console.error("GET /api/projects/files/categories error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const isSubcategory = !!body.category_id;

    if (isSubcategory) {
      const parsed = SubcategoryInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || "Validation failed" },
          { status: 400 }
        );
      }
      const subcategory = await createSubcategory(parsed.data);
      return NextResponse.json({ success: true, subcategory }, { status: 201 });
    } else {
      const parsed = CategoryInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || "Validation failed" },
          { status: 400 }
        );
      }
      const category = await createCategory(parsed.data);
      return NextResponse.json({ success: true, category }, { status: 201 });
    }
  } catch (error: any) {
    console.error("POST /api/projects/files/categories error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create category/subcategory" },
      { status: 500 }
    );
  }
}
