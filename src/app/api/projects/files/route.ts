import { NextRequest, NextResponse } from "next/server";
import {
  listProjectFiles,
  getAllProjectsWithStats,
  getProjectFilesSummary,
  getProjectDistinctPersons,
} from "@/lib/project-files-db";
import { ProjectFileGroup } from "@/types/project-files";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const view = searchParams.get("view");

    if (view === "projects") {
      const search = searchParams.get("search") || undefined;
      const projects = await getAllProjectsWithStats(search);
      const overallSummary = await getProjectFilesSummary();
      return NextResponse.json({ success: true, projects, overallSummary });
    }

    if (view === "persons") {
      const projectId = searchParams.get("project_id") ? Number(searchParams.get("project_id")) : undefined;
      const persons = await getProjectDistinctPersons(projectId);
      return NextResponse.json({ success: true, persons });
    }

    if (view === "summary") {
      const projectId = searchParams.get("project_id") ? Number(searchParams.get("project_id")) : undefined;
      const summary = await getProjectFilesSummary(projectId);
      return NextResponse.json({ success: true, summary });
    }

    // Default: List files across all projects (or with filters)
    const projectId = searchParams.get("project_id") ? Number(searchParams.get("project_id")) : undefined;
    const categoryId = searchParams.get("category_id") ? Number(searchParams.get("category_id")) : undefined;
    const subcategoryId = searchParams.get("subcategory_id") ? Number(searchParams.get("subcategory_id")) : undefined;
    const fileGroup = searchParams.get("file_group") as ProjectFileGroup | undefined;
    const personName = searchParams.get("person_name") || undefined;
    const dateFrom = searchParams.get("date_from") || undefined;
    const dateTo = searchParams.get("date_to") || undefined;
    const search = searchParams.get("search") || undefined;
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;
    const offset = searchParams.get("offset") ? Number(searchParams.get("offset")) : 0;

    const { files, total } = await listProjectFiles({
      projectId,
      categoryId,
      subcategoryId,
      fileGroup,
      personName,
      dateFrom,
      dateTo,
      search,
      limit,
      offset,
    });

    return NextResponse.json({ success: true, files, total });
  } catch (error: any) {
    console.error("GET /api/projects/files error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to list project files" },
      { status: 500 }
    );
  }
}
