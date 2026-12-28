import { describe, expect, test } from "bun:test";
import {
  getPrivateResumePdfValidationError,
  hasPdfSignature,
  MAX_PRIVATE_RESUME_PDF_BYTES,
} from "./private-documents.ts";

describe("private resume PDF validation", () => {
  test("accepts a PDF at the 10 MB limit", () => {
    expect(getPrivateResumePdfValidationError({ name: "resume.pdf", type: "application/pdf", size: MAX_PRIVATE_RESUME_PDF_BYTES })).toBeNull();
  });

  test("rejects files larger than 10 MB", () => {
    expect(getPrivateResumePdfValidationError({ name: "resume.pdf", type: "application/pdf", size: MAX_PRIVATE_RESUME_PDF_BYTES + 1 })).toContain("under 10 MB");
  });

  test("rejects an empty file", () => {
    expect(getPrivateResumePdfValidationError({ name: "resume.pdf", type: "application/pdf", size: 0 })).toContain("empty");
  });

  test("rejects non-PDF media types and extensions", () => {
    expect(getPrivateResumePdfValidationError({ name: "resume.png", type: "image/png", size: 100 })).toContain("Choose a PDF");
    expect(getPrivateResumePdfValidationError({ name: "resume.pdf", type: "text/plain", size: 100 })).toContain("Choose a PDF");
  });

  test("checks the actual PDF signature before upload", async () => {
    expect(await hasPdfSignature(new Blob(["%PDF-1.7 content"]))).toBe(true);
    expect(await hasPdfSignature(new Blob(["not a PDF"]))).toBe(false);
  });
});