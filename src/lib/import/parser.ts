"use client";

import type { ImportResult } from "./types";
import { detectCorruption, parseAnchoredText } from "./anchor-parser";
import { stripIdentifiers } from "./strip-pii";

async function extractText(pdf: ArrayBuffer): Promise<{ text: string; pageCount: number }> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const document = await pdfjs.getDocument({ data: new Uint8Array(pdf) }).promise;
  if (document.numPages > 10) throw new Error("unsupported-page-count");

  const pieces: string[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => "str" in item ? item.str : "")
      .join("\n");
    pieces.push(pageText);
  }

  return { text: pieces.join("\n"), pageCount: document.numPages };
}

async function extractWithOcr(pdf: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const document = await pdfjs.getDocument({ data: new Uint8Array(pdf) }).promise;

  const tesseract = await import("tesseract.js");
  const workerInstance = await tesseract.createWorker("ben", 1, {
    logger: () => undefined,
  });

  const pieces: string[] = [];
  const firstPage = Math.min(document.numPages, 2);
  const lastPage = Math.min(document.numPages, 3);
  for (let pageNumber = firstPage; pageNumber <= lastPage; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = window.document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("ocr-canvas-unavailable");

    await page.render({ canvas, canvasContext: context, viewport }).promise;
    const result = await workerInstance.recognize(canvas);
    pieces.push(result.data.text);
  }

  await workerInstance.terminate();
  return pieces.join("\n");
}

export async function parseApplicationPdf(file: File): Promise<ImportResult> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("unsupported-file");
  }

  const pdf = await file.arrayBuffer();
  const extracted = await extractText(pdf);

  let text = extracted.text;
  if (detectCorruption(text)) {
    text = await extractWithOcr(pdf);
  }

  const parsed = parseAnchoredText(text);
  return {
    ...parsed,
    fields: stripIdentifiers(parsed.fields).map((field) => ({ ...field, confirmed: false })),
  };
}
