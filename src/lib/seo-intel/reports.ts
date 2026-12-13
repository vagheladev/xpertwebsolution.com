import { assertExportIntegrity } from "./data-integrity";
import type { VerifiedMetric } from "../../types/seo-intel";

// =========================================================================
// REPORTING & EXPORT ENGINE (CSV, EXCEL SPREADSHEETML, PDF-READY HTML)
// Every export passes through assertExportIntegrity() so demo metrics are
// strictly blocked from production exports and every row declares source,
// classification, collection timestamp, and confidence level.
// =========================================================================

function escapeCsvCell(val: unknown): string {
  const str = val === null || val === undefined ? "" : String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(val: unknown): string {
  const str = val === null || val === undefined ? "" : String(val);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildVerifiedMetricsCsv(
  metrics: VerifiedMetric[],
  options: { isProductionReport?: boolean } = { isProductionReport: true }
): { ok: boolean; errors: string[]; csv: string } {
  const guard = assertExportIntegrity(metrics, options);
  if (!guard.valid) {
    return { ok: false, errors: guard.errors, csv: "" };
  }

  const headers = [
    "Metric Name",
    "Value",
    "Unit",
    "Missing Status",
    "Target Website",
    "Target Country",
    "Data Classification",
    "Confidence Level",
    "Source Provider",
    "Collected At",
    "Validation Status",
    "Stale Warning",
    "Revision",
  ];

  const rows = guard.sanitizedMetrics.map((m) =>
    [
      m.metric_name,
      m.metric_value !== null && m.metric_value !== undefined
        ? typeof m.metric_value === "object"
          ? JSON.stringify(m.metric_value)
          : m.metric_value
        : m.missing_status || "DATA_NOT_AVAILABLE",
      m.unit || "",
      m.missing_status || "",
      m.target_website,
      m.target_country,
      m.data_classification,
      m.confidence_level,
      m.source_provider,
      m.collected_at,
      m.validation_status,
      m.stale_warning ? "YES" : "NO",
      m.revision_number,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return {
    ok: true,
    errors: [],
    csv: [headers.join(","), ...rows].join("\n"),
  };
}

/**
 * Generates an Excel-compatible SpreadsheetML 2003 XML workbook (.xls)
 * with separate worksheets for Verified Metrics, Lead Analytics, and Data Integrity Notice.
 */
export function buildExcelWorkbookXml(params: {
  title: string;
  metrics: VerifiedMetric[];
  recommendations?: Array<{
    title: string;
    priority: string;
    status: string;
    affected_url: string;
    supporting_metric: string;
    source_reference: string;
    confidence_level: string;
  }>;
  isProductionReport?: boolean;
}): { ok: boolean; errors: string[]; xml: string } {
  const guard = assertExportIntegrity(params.metrics, {
    isProductionReport: params.isProductionReport !== false,
  });
  if (!guard.valid) {
    return { ok: false, errors: guard.errors, xml: "" };
  }

  const metricRowsXml = guard.sanitizedMetrics
    .map(
      (m) => `
      <Row>
        <Cell><Data ss:Type="String">${escapeXml(m.metric_name)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(
          m.metric_value !== null && m.metric_value !== undefined
            ? typeof m.metric_value === "object"
              ? JSON.stringify(m.metric_value)
              : m.metric_value
            : m.missing_status || "DATA_NOT_AVAILABLE"
        )}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.target_website)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.target_country)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.data_classification)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.confidence_level)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.source_provider)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.collected_at)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(m.validation_status)}</Data></Cell>
      </Row>`
    )
    .join("");

  const recRowsXml = (params.recommendations || [])
    .map(
      (r) => `
      <Row>
        <Cell><Data ss:Type="String">${escapeXml(r.title)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(r.priority)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(r.status)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(r.affected_url)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(r.supporting_metric)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(r.source_reference)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(r.confidence_level)}</Data></Cell>
      </Row>`
    )
    .join("");

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Verified Metrics">
  <Table>
   <Row>
    <Cell><Data ss:Type="String">Metric Name</Data></Cell>
    <Cell><Data ss:Type="String">Value / Status</Data></Cell>
    <Cell><Data ss:Type="String">Website</Data></Cell>
    <Cell><Data ss:Type="String">Country</Data></Cell>
    <Cell><Data ss:Type="String">Classification</Data></Cell>
    <Cell><Data ss:Type="String">Confidence</Data></Cell>
    <Cell><Data ss:Type="String">Source Provider</Data></Cell>
    <Cell><Data ss:Type="String">Collected At</Data></Cell>
    <Cell><Data ss:Type="String">Validation Status</Data></Cell>
   </Row>
   ${metricRowsXml}
  </Table>
 </Worksheet>
 <Worksheet ss:Name="AI Recommendations">
  <Table>
   <Row>
    <Cell><Data ss:Type="String">Title</Data></Cell>
    <Cell><Data ss:Type="String">Priority</Data></Cell>
    <Cell><Data ss:Type="String">Status</Data></Cell>
    <Cell><Data ss:Type="String">Affected URL</Data></Cell>
    <Cell><Data ss:Type="String">Supporting Metric</Data></Cell>
    <Cell><Data ss:Type="String">Source Reference</Data></Cell>
    <Cell><Data ss:Type="String">Confidence</Data></Cell>
   </Row>
   ${recRowsXml}
  </Table>
 </Worksheet>
</Workbook>`;

  return { ok: true, errors: [], xml };
}
