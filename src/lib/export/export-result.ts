import { jsPDF } from "jspdf";
import { toPng } from "html-to-image";

export type ExportResultInput = {
  element: HTMLElement;
  title: string;
  disclaimer: string;
  calibrationText: string;
  filename: string;
};

export async function exportResultPng({ element, filename }: ExportResultInput): Promise<void> {
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),
  });

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${filename}.png`;
  link.click();
}

export async function exportResultPdf({ element, title, disclaimer, calibrationText, filename }: ExportResultInput): Promise<void> {
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),
  });

  const image = new Image();
  image.src = dataUrl;
  await image.decode();

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 12;
  const maxImageWidth = pageWidth - margin * 2;
  const maxImageHeight = pageHeight - margin * 2;
  const ratio = Math.min(maxImageWidth / image.width, maxImageHeight / image.height);
  const width = image.width * ratio;
  const height = image.height * ratio;

  pdf.setProperties({ title, creator: "PMT Score Checker" });
  pdf.addImage(dataUrl, "PNG", (pageWidth - width) / 2, margin, width, height);
  pdf.setFont("helvetica");
  pdf.setFontSize(9);
  pdf.text(calibrationText, margin, pageHeight - 20, { maxWidth: pageWidth - margin * 2 });
  pdf.text(disclaimer, margin, pageHeight - 12, { maxWidth: pageWidth - margin * 2 });
  pdf.save(`${filename}.pdf`);
}
