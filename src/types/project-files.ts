import { z } from "zod";

export type ProjectFileGroup = "DOCUMENT" | "IMAGE";

export type FileCategoryType = "ALL" | "DOCUMENT" | "IMAGE";

export interface FileCategory {
  id: number;
  name: string;
  slug: string;
  type: FileCategoryType;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  subcategories?: FileSubcategory[];
  file_count?: number;
}

export interface FileSubcategory {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  file_count?: number;
}

export interface ProjectFile {
  id: number;
  project_id: number;
  category_id: number;
  subcategory_id: number | null;
  title: string;
  person_name: string;
  file_date: string; // YYYY-MM-DD
  file_group: ProjectFileGroup;
  original_name: string;
  stored_name: string;
  file_path: string;
  mime_type: string;
  extension: string;
  file_size: number;
  notes: string | null;
  uploaded_by_id: number | null;
  created_at: string;
  updated_at: string;

  // Joined fields
  project_title?: string;
  category_name?: string;
  category_slug?: string;
  subcategory_name?: string | null;
  subcategory_slug?: string | null;
  uploader_name?: string | null;
}

export interface ProjectSummaryStats {
  projectId: number;
  projectTitle: string;
  totalDocuments: number;
  totalImages: number;
  totalFiles: number;
  totalStorageBytes: number;
  lastUpdated: string | null;
}

export interface ProjectWithStats {
  id: number;
  title: string;
  slug: string;
  category: string;
  client_name: string | null;
  client_company: string | null;
  status: string;
  stats: ProjectSummaryStats;
}

// File Extensions & MIME mappings
export const ALLOWED_DOC_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".ppt",
  ".pptx",
  ".txt",
  ".zip",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export const ALL_ALLOWED_EXTENSIONS = [
  ...ALLOWED_DOC_EXTENSIONS,
  ...ALLOWED_IMAGE_EXTENSIONS,
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
export const MAX_IMAGE_SIZE_BYTES = 25 * 1024 * 1024;    // 25MB

export function isImageExtension(ext: string): boolean {
  const normalized = ext.toLowerCase().startsWith(".") ? ext.toLowerCase() : `.${ext.toLowerCase()}`;
  return (ALLOWED_IMAGE_EXTENSIONS as readonly string[]).includes(normalized);
}

export function isDocumentExtension(ext: string): boolean {
  const normalized = ext.toLowerCase().startsWith(".") ? ext.toLowerCase() : `.${ext.toLowerCase()}`;
  return (ALLOWED_DOC_EXTENSIONS as readonly string[]).includes(normalized);
}

export function getFileGroup(ext: string): ProjectFileGroup {
  return isImageExtension(ext) ? "IMAGE" : "DOCUMENT";
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

// Zod Schemas
export const CategoryInputSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(150),
  slug: z.string().min(2).max(150).regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens").optional(),
  type: z.enum(["ALL", "DOCUMENT", "IMAGE"]).default("ALL"),
  description: z.string().max(1000).optional().nullable(),
  sort_order: z.number().int().min(1).default(1),
});

export const SubcategoryInputSchema = z.object({
  category_id: z.number().int().positive("Category ID is required"),
  name: z.string().min(2, "Name must be at least 2 characters").max(150),
  slug: z.string().min(2).max(150).regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens").optional(),
  sort_order: z.number().int().min(1).default(1),
});

export const FileUploadMetadataSchema = z.object({
  project_id: z.coerce.number().int().positive("Project ID is required"),
  category_id: z.coerce.number().int().positive("Category ID is required"),
  subcategory_id: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().min(2, "Title is required").max(255),
  person_name: z.string().min(2, "Person name is required").max(150),
  file_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "File date must be in YYYY-MM-DD format"),
  notes: z.string().max(2000).optional().nullable(),
});

export const FileUpdateSchema = z.object({
  title: z.string().min(2).max(255).optional(),
  person_name: z.string().min(2).max(150).optional(),
  file_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  category_id: z.number().int().positive().optional(),
  subcategory_id: z.number().int().positive().nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});

export const BulkDownloadZipSchema = z.object({
  project_id: z.coerce.number().int().positive(),
  file_ids: z.array(z.number().int().positive()).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  subcategory_id: z.coerce.number().int().positive().optional(),
  file_group: z.enum(["DOCUMENT", "IMAGE"]).optional(),
  person_name: z.string().optional(),
  date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
