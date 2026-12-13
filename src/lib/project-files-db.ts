import { queryDb, executeDb, logAudit } from "./db";
import {
  ProjectFile,
  FileCategory,
  FileSubcategory,
  ProjectWithStats,
  ProjectSummaryStats,
  ProjectFileGroup,
} from "@/types/project-files";

/**
 * Get overall summary stats across all projects or a single project.
 */
export async function getProjectFilesSummary(projectId?: number): Promise<ProjectSummaryStats> {
  const whereClause = projectId ? "WHERE pf.project_id = ?" : "";
  const params = projectId ? [projectId] : [];

  const rows: any[] = await queryDb(
    `SELECT 
      COUNT(CASE WHEN pf.file_group = 'DOCUMENT' THEN 1 END) as totalDocuments,
      COUNT(CASE WHEN pf.file_group = 'IMAGE' THEN 1 END) as totalImages,
      COUNT(pf.id) as totalFiles,
      COALESCE(SUM(pf.file_size), 0) as totalStorageBytes,
      MAX(pf.updated_at) as lastUpdated
     FROM project_files pf
     ${whereClause}`,
    params
  );

  const row = rows[0] || {};
  let projectTitle = "All Projects";
  if (projectId) {
    const pRows: any[] = await queryDb("SELECT title FROM projects WHERE id = ?", [projectId]);
    if (pRows.length > 0) projectTitle = pRows[0].title;
  }

  return {
    projectId: projectId || 0,
    projectTitle,
    totalDocuments: Number(row.totalDocuments) || 0,
    totalImages: Number(row.totalImages) || 0,
    totalFiles: Number(row.totalFiles) || 0,
    totalStorageBytes: Number(row.totalStorageBytes) || 0,
    lastUpdated: row.lastUpdated ? new Date(row.lastUpdated).toISOString() : null,
  };
}

/**
 * Get all projects joined with their file storage & count statistics.
 */
export async function getAllProjectsWithStats(search?: string): Promise<ProjectWithStats[]> {
  let sql = `
    SELECT 
      p.id,
      p.title,
      p.slug,
      p.category,
      p.client_name,
      p.client_company,
      p.status,
      COUNT(CASE WHEN pf.file_group = 'DOCUMENT' THEN 1 END) as totalDocuments,
      COUNT(CASE WHEN pf.file_group = 'IMAGE' THEN 1 END) as totalImages,
      COUNT(pf.id) as totalFiles,
      COALESCE(SUM(pf.file_size), 0) as totalStorageBytes,
      MAX(pf.updated_at) as lastUpdated
    FROM projects p
    LEFT JOIN project_files pf ON p.id = pf.project_id
  `;

  const params: any[] = [];
  if (search && search.trim()) {
    sql += ` WHERE p.title LIKE ? OR p.client_name LIKE ? OR p.client_company LIKE ?`;
    const s = `%${search.trim()}%`;
    params.push(s, s, s);
  }

  sql += ` GROUP BY p.id ORDER BY p.id DESC`;

  const rows: any[] = await queryDb(sql, params);

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    category: r.category,
    client_name: r.client_name,
    client_company: r.client_company,
    status: r.status,
    stats: {
      projectId: r.id,
      projectTitle: r.title,
      totalDocuments: Number(r.totalDocuments) || 0,
      totalImages: Number(r.totalImages) || 0,
      totalFiles: Number(r.totalFiles) || 0,
      totalStorageBytes: Number(r.totalStorageBytes) || 0,
      lastUpdated: r.lastUpdated ? new Date(r.lastUpdated).toISOString() : null,
    },
  }));
}

/**
 * Get single project with statistics.
 */
export async function getProjectWithStats(projectId: number): Promise<ProjectWithStats | null> {
  const rows: any[] = await queryDb(
    `SELECT 
      p.id,
      p.title,
      p.slug,
      p.category,
      p.client_name,
      p.client_company,
      p.status,
      COUNT(CASE WHEN pf.file_group = 'DOCUMENT' THEN 1 END) as totalDocuments,
      COUNT(CASE WHEN pf.file_group = 'IMAGE' THEN 1 END) as totalImages,
      COUNT(pf.id) as totalFiles,
      COALESCE(SUM(pf.file_size), 0) as totalStorageBytes,
      MAX(pf.updated_at) as lastUpdated
    FROM projects p
    LEFT JOIN project_files pf ON p.id = pf.project_id
    WHERE p.id = ?
    GROUP BY p.id`,
    [projectId]
  );

  if (rows.length === 0) return null;
  const r = rows[0];

  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    category: r.category,
    client_name: r.client_name,
    client_company: r.client_company,
    status: r.status,
    stats: {
      projectId: r.id,
      projectTitle: r.title,
      totalDocuments: Number(r.totalDocuments) || 0,
      totalImages: Number(r.totalImages) || 0,
      totalFiles: Number(r.totalFiles) || 0,
      totalStorageBytes: Number(r.totalStorageBytes) || 0,
      lastUpdated: r.lastUpdated ? new Date(r.lastUpdated).toISOString() : null,
    },
  };
}

/**
 * List files with filters, search, pagination, and full relational details.
 */
export async function listProjectFiles(params: {
  projectId?: number;
  categoryId?: number;
  subcategoryId?: number;
  fileGroup?: ProjectFileGroup;
  personName?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ files: ProjectFile[]; total: number }> {
  const conditions: string[] = [];
  const queryParams: any[] = [];

  if (params.projectId) {
    conditions.push("pf.project_id = ?");
    queryParams.push(params.projectId);
  }
  if (params.categoryId) {
    conditions.push("pf.category_id = ?");
    queryParams.push(params.categoryId);
  }
  if (params.subcategoryId) {
    conditions.push("pf.subcategory_id = ?");
    queryParams.push(params.subcategoryId);
  }
  if (params.fileGroup) {
    conditions.push("pf.file_group = ?");
    queryParams.push(params.fileGroup);
  }
  if (params.personName && params.personName.trim()) {
    conditions.push("pf.person_name LIKE ?");
    queryParams.push(`%${params.personName.trim()}%`);
  }
  if (params.dateFrom) {
    conditions.push("pf.file_date >= ?");
    queryParams.push(params.dateFrom);
  }
  if (params.dateTo) {
    conditions.push("pf.file_date <= ?");
    queryParams.push(params.dateTo);
  }
  if (params.search && params.search.trim()) {
    const s = `%${params.search.trim()}%`;
    conditions.push("(pf.title LIKE ? OR pf.original_name LIKE ? OR pf.person_name LIKE ? OR pf.notes LIKE ?)");
    queryParams.push(s, s, s, s);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  // Count total matching records
  const countSql = `SELECT COUNT(*) as total FROM project_files pf ${whereClause}`;
  const countRows: any[] = await queryDb(countSql, queryParams);
  const total = Number(countRows[0]?.total) || 0;

  // Query records
  const limit = Math.min(Math.max(params.limit || 50, 1), 500);
  const offset = Math.max(params.offset || 0, 0);

  const sql = `
    SELECT 
      pf.id,
      pf.project_id,
      pf.category_id,
      pf.subcategory_id,
      pf.title,
      pf.person_name,
      DATE_FORMAT(pf.file_date, '%Y-%m-%d') as file_date,
      pf.file_group,
      pf.original_name,
      pf.stored_name,
      pf.file_path,
      pf.mime_type,
      pf.extension,
      pf.file_size,
      pf.notes,
      pf.uploaded_by_id,
      pf.created_at,
      pf.updated_at,
      p.title as project_title,
      c.name as category_name,
      c.slug as category_slug,
      s.name as subcategory_name,
      s.slug as subcategory_slug,
      CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) as uploader_name
    FROM project_files pf
    JOIN projects p ON pf.project_id = p.id
    JOIN file_categories c ON pf.category_id = c.id
    LEFT JOIN file_subcategories s ON pf.subcategory_id = s.id
    LEFT JOIN users u ON pf.uploaded_by_id = u.id
    ${whereClause}
    ORDER BY pf.file_date DESC, pf.id DESC
    LIMIT ? OFFSET ?
  `;

  const files: any[] = await queryDb(sql, [...queryParams, limit, offset]);

  return {
    files: files.map((f) => ({
      ...f,
      file_size: Number(f.file_size),
      created_at: new Date(f.created_at).toISOString(),
      updated_at: new Date(f.updated_at).toISOString(),
      uploader_name: f.uploader_name?.trim() || null,
    })),
    total,
  };
}

/**
 * Get single project file by ID with joined metadata.
 */
export async function getProjectFileById(fileId: number): Promise<ProjectFile | null> {
  const rows: any[] = await queryDb(
    `SELECT 
      pf.id,
      pf.project_id,
      pf.category_id,
      pf.subcategory_id,
      pf.title,
      pf.person_name,
      DATE_FORMAT(pf.file_date, '%Y-%m-%d') as file_date,
      pf.file_group,
      pf.original_name,
      pf.stored_name,
      pf.file_path,
      pf.mime_type,
      pf.extension,
      pf.file_size,
      pf.notes,
      pf.uploaded_by_id,
      pf.created_at,
      pf.updated_at,
      p.title as project_title,
      c.name as category_name,
      c.slug as category_slug,
      s.name as subcategory_name,
      s.slug as subcategory_slug,
      CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) as uploader_name
    FROM project_files pf
    JOIN projects p ON pf.project_id = p.id
    JOIN file_categories c ON pf.category_id = c.id
    LEFT JOIN file_subcategories s ON pf.subcategory_id = s.id
    LEFT JOIN users u ON pf.uploaded_by_id = u.id
    WHERE pf.id = ?`,
    [fileId]
  );

  if (rows.length === 0) return null;
  const f = rows[0];
  return {
    ...f,
    file_size: Number(f.file_size),
    created_at: new Date(f.created_at).toISOString(),
    updated_at: new Date(f.updated_at).toISOString(),
    uploader_name: f.uploader_name?.trim() || null,
  };
}

/**
 * Create a new project file record.
 */
export async function createProjectFile(data: {
  project_id: number;
  category_id: number;
  subcategory_id?: number | null;
  title: string;
  person_name: string;
  file_date: string;
  file_group: ProjectFileGroup;
  original_name: string;
  stored_name: string;
  file_path: string;
  mime_type: string;
  extension: string;
  file_size: number;
  notes?: string | null;
  uploaded_by_id?: number | null;
}): Promise<ProjectFile> {
  const result: any = await executeDb(
    `INSERT INTO project_files (
      project_id,
      category_id,
      subcategory_id,
      title,
      person_name,
      file_date,
      file_group,
      original_name,
      stored_name,
      file_path,
      mime_type,
      extension,
      file_size,
      notes,
      uploaded_by_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.project_id,
      data.category_id,
      data.subcategory_id || null,
      data.title,
      data.person_name,
      data.file_date,
      data.file_group,
      data.original_name,
      data.stored_name,
      data.file_path,
      data.mime_type,
      data.extension,
      data.file_size,
      data.notes || null,
      data.uploaded_by_id || null,
    ]
  );

  const fileId = result.insertId;

  await logAudit({
    userId: data.uploaded_by_id,
    action: "UPLOAD_PROJECT_FILE",
    module: "project_files",
    recordId: fileId,
    details: `Uploaded file '${data.original_name}' for Project ID ${data.project_id} under Category ID ${data.category_id}`,
  });

  const created = await getProjectFileById(fileId);
  if (!created) throw new Error("Failed to retrieve created project file");
  return created;
}

/**
 * Update project file metadata.
 */
export async function updateProjectFile(
  fileId: number,
  data: {
    title?: string;
    person_name?: string;
    file_date?: string;
    category_id?: number;
    subcategory_id?: number | null;
    notes?: string | null;
    updated_by_id?: number | null;
  }
): Promise<ProjectFile | null> {
  const existing = await getProjectFileById(fileId);
  if (!existing) return null;

  const updates: string[] = [];
  const params: any[] = [];

  if (data.title !== undefined) {
    updates.push("title = ?");
    params.push(data.title);
  }
  if (data.person_name !== undefined) {
    updates.push("person_name = ?");
    params.push(data.person_name);
  }
  if (data.file_date !== undefined) {
    updates.push("file_date = ?");
    params.push(data.file_date);
  }
  if (data.category_id !== undefined) {
    updates.push("category_id = ?");
    params.push(data.category_id);
  }
  if (data.subcategory_id !== undefined) {
    updates.push("subcategory_id = ?");
    params.push(data.subcategory_id);
  }
  if (data.notes !== undefined) {
    updates.push("notes = ?");
    params.push(data.notes);
  }

  if (updates.length > 0) {
    params.push(fileId);
    await executeDb(`UPDATE project_files SET ${updates.join(", ")} WHERE id = ?`, params);

    await logAudit({
      userId: data.updated_by_id,
      action: "UPDATE_PROJECT_FILE",
      module: "project_files",
      recordId: fileId,
      details: `Updated metadata for file '${existing.original_name}' (ID: ${fileId})`,
    });
  }

  return getProjectFileById(fileId);
}

/**
 * Delete a project file record (returns file path for disk removal).
 */
export async function deleteProjectFile(
  fileId: number,
  userId?: number | null
): Promise<{ success: boolean; filePath: string | null; originalName: string }> {
  const file = await getProjectFileById(fileId);
  if (!file) {
    return { success: false, filePath: null, originalName: "" };
  }

  await executeDb("DELETE FROM project_files WHERE id = ?", [fileId]);

  await logAudit({
    userId,
    action: "DELETE_PROJECT_FILE",
    module: "project_files",
    recordId: fileId,
    details: `Deleted file '${file.original_name}' from Project '${file.project_title}' (ID: ${file.project_id})`,
  });

  return { success: true, filePath: file.file_path, originalName: file.original_name };
}

/**
 * Get distinct list of person names across all projects or a specific project.
 */
export async function getProjectDistinctPersons(projectId?: number): Promise<string[]> {
  const sql = projectId
    ? "SELECT DISTINCT person_name FROM project_files WHERE project_id = ? ORDER BY person_name ASC"
    : "SELECT DISTINCT person_name FROM project_files ORDER BY person_name ASC";
  const params = projectId ? [projectId] : [];
  const rows: any[] = await queryDb(sql, params);
  return rows.map((r) => r.person_name).filter(Boolean);
}

/**
 * List all categories with nested subcategories and file counts.
 */
export async function listCategoriesWithSubcategories(includeCounts = true): Promise<FileCategory[]> {
  const categories: any[] = await queryDb(
    `SELECT id, name, slug, type, description, sort_order, created_at, updated_at
     FROM file_categories
     ORDER BY sort_order ASC, name ASC`
  );

  const subcategories: any[] = await queryDb(
    `SELECT id, category_id, name, slug, sort_order, created_at, updated_at
     FROM file_subcategories
     ORDER BY sort_order ASC, name ASC`
  );

  let catCounts: Record<number, number> = {};
  let subcatCounts: Record<number, number> = {};

  if (includeCounts) {
    const cCountRows: any[] = await queryDb(
      `SELECT category_id, COUNT(*) as cnt FROM project_files GROUP BY category_id`
    );
    cCountRows.forEach((r) => {
      catCounts[r.category_id] = Number(r.cnt);
    });

    const sCountRows: any[] = await queryDb(
      `SELECT subcategory_id, COUNT(*) as cnt FROM project_files WHERE subcategory_id IS NOT NULL GROUP BY subcategory_id`
    );
    sCountRows.forEach((r) => {
      subcatCounts[r.subcategory_id] = Number(r.cnt);
    });
  }

  const subMap: Record<number, FileSubcategory[]> = {};
  subcategories.forEach((s) => {
    if (!subMap[s.category_id]) subMap[s.category_id] = [];
    subMap[s.category_id].push({
      ...s,
      file_count: subcatCounts[s.id] || 0,
      created_at: new Date(s.created_at).toISOString(),
      updated_at: new Date(s.updated_at).toISOString(),
    });
  });

  return categories.map((c) => ({
    ...c,
    file_count: catCounts[c.id] || 0,
    created_at: new Date(c.created_at).toISOString(),
    updated_at: new Date(c.updated_at).toISOString(),
    subcategories: subMap[c.id] || [],
  }));
}

/**
 * Create a new category.
 */
export async function createCategory(data: {
  name: string;
  slug?: string;
  type?: "ALL" | "DOCUMENT" | "IMAGE";
  description?: string | null;
  sort_order?: number;
}): Promise<FileCategory> {
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const result: any = await executeDb(
    `INSERT INTO file_categories (name, slug, type, description, sort_order)
     VALUES (?, ?, ?, ?, ?)`,
    [data.name, slug, data.type || "ALL", data.description || null, data.sort_order || 1]
  );

  const [row]: any = await queryDb("SELECT * FROM file_categories WHERE id = ?", [result.insertId]);
  return {
    ...row,
    subcategories: [],
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  };
}

/**
 * Update an existing category.
 */
export async function updateCategory(
  id: number,
  data: {
    name?: string;
    slug?: string;
    type?: "ALL" | "DOCUMENT" | "IMAGE";
    description?: string | null;
    sort_order?: number;
  }
): Promise<FileCategory | null> {
  const updates: string[] = [];
  const params: any[] = [];

  if (data.name !== undefined) {
    updates.push("name = ?");
    params.push(data.name);
  }
  if (data.slug !== undefined) {
    updates.push("slug = ?");
    params.push(data.slug);
  }
  if (data.type !== undefined) {
    updates.push("type = ?");
    params.push(data.type);
  }
  if (data.description !== undefined) {
    updates.push("description = ?");
    params.push(data.description);
  }
  if (data.sort_order !== undefined) {
    updates.push("sort_order = ?");
    params.push(data.sort_order);
  }

  if (updates.length > 0) {
    params.push(id);
    await executeDb(`UPDATE file_categories SET ${updates.join(", ")} WHERE id = ?`, params);
  }

  const rows: any[] = await queryDb("SELECT * FROM file_categories WHERE id = ?", [id]);
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    ...row,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  };
}

/**
 * Delete a category (only if no files are attached).
 */
export async function deleteCategory(id: number): Promise<{ success: boolean; error?: string }> {
  const countRows: any[] = await queryDb("SELECT COUNT(*) as cnt FROM project_files WHERE category_id = ?", [id]);
  if (Number(countRows[0]?.cnt) > 0) {
    return { success: false, error: "Cannot delete category that contains files. Reassign or remove the files first." };
  }

  await executeDb("DELETE FROM file_categories WHERE id = ?", [id]);
  return { success: true };
}

/**
 * Create a new subcategory.
 */
export async function createSubcategory(data: {
  category_id: number;
  name: string;
  slug?: string;
  sort_order?: number;
}): Promise<FileSubcategory> {
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const result: any = await executeDb(
    `INSERT INTO file_subcategories (category_id, name, slug, sort_order)
     VALUES (?, ?, ?, ?)`,
    [data.category_id, data.name, slug, data.sort_order || 1]
  );

  const [row]: any = await queryDb("SELECT * FROM file_subcategories WHERE id = ?", [result.insertId]);
  return {
    ...row,
    file_count: 0,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  };
}

/**
 * Update a subcategory.
 */
export async function updateSubcategory(
  id: number,
  data: {
    name?: string;
    slug?: string;
    sort_order?: number;
  }
): Promise<FileSubcategory | null> {
  const updates: string[] = [];
  const params: any[] = [];

  if (data.name !== undefined) {
    updates.push("name = ?");
    params.push(data.name);
  }
  if (data.slug !== undefined) {
    updates.push("slug = ?");
    params.push(data.slug);
  }
  if (data.sort_order !== undefined) {
    updates.push("sort_order = ?");
    params.push(data.sort_order);
  }

  if (updates.length > 0) {
    params.push(id);
    await executeDb(`UPDATE file_subcategories SET ${updates.join(", ")} WHERE id = ?`, params);
  }

  const rows: any[] = await queryDb("SELECT * FROM file_subcategories WHERE id = ?", [id]);
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    ...row,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  };
}

/**
 * Delete a subcategory.
 */
export async function deleteSubcategory(id: number): Promise<{ success: boolean; error?: string }> {
  await executeDb("DELETE FROM file_subcategories WHERE id = ?", [id]);
  return { success: true };
}

/**
 * Get files list for streaming ZIP generation.
 */
export async function getFilesForZip(params: {
  projectId: number;
  fileIds?: number[];
  categoryId?: number;
  subcategoryId?: number;
  fileGroup?: ProjectFileGroup;
  personName?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<ProjectFile[]> {
  const conditions: string[] = ["pf.project_id = ?"];
  const queryParams: any[] = [params.projectId];

  if (params.fileIds && params.fileIds.length > 0) {
    const placeholders = params.fileIds.map(() => "?").join(",");
    conditions.push(`pf.id IN (${placeholders})`);
    queryParams.push(...params.fileIds);
  }
  if (params.categoryId) {
    conditions.push("pf.category_id = ?");
    queryParams.push(params.categoryId);
  }
  if (params.subcategoryId) {
    conditions.push("pf.subcategory_id = ?");
    queryParams.push(params.subcategoryId);
  }
  if (params.fileGroup) {
    conditions.push("pf.file_group = ?");
    queryParams.push(params.fileGroup);
  }
  if (params.personName && params.personName.trim()) {
    conditions.push("pf.person_name LIKE ?");
    queryParams.push(`%${params.personName.trim()}%`);
  }
  if (params.dateFrom) {
    conditions.push("pf.file_date >= ?");
    queryParams.push(params.dateFrom);
  }
  if (params.dateTo) {
    conditions.push("pf.file_date <= ?");
    queryParams.push(params.dateTo);
  }

  const sql = `
    SELECT 
      pf.id,
      pf.project_id,
      pf.category_id,
      pf.subcategory_id,
      pf.title,
      pf.person_name,
      DATE_FORMAT(pf.file_date, '%Y-%m-%d') as file_date,
      pf.file_group,
      pf.original_name,
      pf.stored_name,
      pf.file_path,
      pf.mime_type,
      pf.extension,
      pf.file_size,
      pf.notes,
      pf.uploaded_by_id,
      pf.created_at,
      pf.updated_at,
      p.title as project_title,
      c.name as category_name,
      c.slug as category_slug,
      s.name as subcategory_name,
      s.slug as subcategory_slug
    FROM project_files pf
    JOIN projects p ON pf.project_id = p.id
    JOIN file_categories c ON pf.category_id = c.id
    LEFT JOIN file_subcategories s ON pf.subcategory_id = s.id
    WHERE ${conditions.join(" AND ")}
    ORDER BY c.sort_order ASC, s.sort_order ASC, pf.file_date DESC
  `;

  const rows: any[] = await queryDb(sql, queryParams);
  return rows.map((f) => ({
    ...f,
    file_size: Number(f.file_size),
    created_at: new Date(f.created_at).toISOString(),
    updated_at: new Date(f.updated_at).toISOString(),
  }));
}
