/**
 * Helper to download an invoice HTML element directly as a PDF file
 */
export async function downloadInvoicePdf(
  elementOrId: HTMLElement | string,
  filename?: string
): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const element =
    typeof elementOrId === "string"
      ? document.getElementById(elementOrId)
      : elementOrId;

  if (!element) {
    console.error("Invoice element not found for PDF generation:", elementOrId);
    return false;
  }

  const safeFilename = filename || `Tax-Invoice-${Date.now()}.pdf`;

  try {
    const html2pdfModule = await import("html2pdf.js");
    const html2pdf = (html2pdfModule as any).default || html2pdfModule;

    const options = {
      margin: [8, 8, 8, 8] as [number, number, number, number],
      filename: safeFilename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      },
    };

    await html2pdf().from(element).set(options).save();
    return true;
  } catch (error) {
    console.error("Direct PDF download failed, falling back to print dialog:", error);
    window.print();
    return false;
  }
}
