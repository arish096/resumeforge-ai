import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

const BUCKET = "resume-documents";
export const MAX_PRIVATE_RESUME_PDF_BYTES = 10 * 1024 * 1024;

export type PrivateResumeDocument = Tables<"resume_documents">;
export type PrivateUploadProgress = {
  phase: "validating" | "uploading" | "saving";
  progress: number;
};

export function getPrivateResumePdfValidationError(file: { name: string; type: string; size: number }): string | null {
  if (file.size <= 0) return "This PDF is empty. Choose a resume file with content.";
  if (file.size > MAX_PRIVATE_RESUME_PDF_BYTES) return "Choose a PDF under 10 MB.";
  if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
    return "Choose a PDF file. Other formats are not accepted in the private document workspace.";
  }
  return null;
}

export async function hasPdfSignature(file: Pick<File, "slice">): Promise<boolean> {
  return (await file.slice(0, 5).text()).startsWith("%PDF-");
}

function uploadWithProgress(signedUrl: string, file: File, onProgress: (progress: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", signedUrl);
    request.setRequestHeader("Content-Type", "application/pdf");
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    });
    request.addEventListener("load", () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error("The private file upload failed. Please try again."));
    });
    request.addEventListener("error", () => reject(new Error("The private file upload could not reach storage.")));
    request.addEventListener("abort", () => reject(new Error("The private file upload was cancelled.")));
    request.send(file);
  });
}

export async function uploadPrivateResumeDocument(
  file: File,
  userId: string,
  onProgress: (progress: PrivateUploadProgress) => void,
): Promise<PrivateResumeDocument> {
  const validationError = getPrivateResumePdfValidationError(file);
  if (validationError) throw new Error(validationError);
  if (!(await hasPdfSignature(file))) throw new Error("This file doesn't have a valid PDF signature. Choose a genuine PDF.");

  const id = crypto.randomUUID();
  const storagePath = `${userId}/${id}/resume.pdf`;
  const { data: signedUpload, error: signedError } = await supabase.storage
    .from(BUCKET)
    .createSignedUploadUrl(storagePath);
  if (signedError || !signedUpload) throw new Error("Couldn't prepare a private upload. Please try again.");

  let uploaded = false;
  try {
    onProgress({ phase: "uploading", progress: 0 });
    await uploadWithProgress(signedUpload.signedUrl, file, (progress) => onProgress({ phase: "uploading", progress }));
    uploaded = true;
    onProgress({ phase: "saving", progress: 100 });

    const { data, error } = await supabase
      .from("resume_documents")
      .insert({
        id,
        filename: file.name,
        storage_path: storagePath,
        mime_type: "application/pdf",
        size_bytes: file.size,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error("The PDF uploaded, but its private record couldn't be saved.");
    return data;
  } catch (error) {
    if (uploaded) await supabase.storage.from(BUCKET).remove([storagePath]);
    throw error;
  }
}

export async function listPrivateResumeDocuments(): Promise<PrivateResumeDocument[]> {
  const { data, error } = await supabase
    .from("resume_documents")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function deletePrivateResumeDocument(document: PrivateResumeDocument): Promise<void> {
  const { data: pages, error: pageError } = await supabase
    .from("resume_document_pages")
    .select("image_path")
    .eq("document_id", document.id);
  if (pageError) throw new Error("Couldn't prepare the document for deletion. Please try again.");

  const paths = [document.storage_path, ...(pages ?? []).map((page) => page.image_path).filter((path): path is string => Boolean(path))];
  const { error: storageError } = await supabase.storage.from(BUCKET).remove(paths);
  if (storageError) throw new Error("The private file couldn't be removed from storage. It was not deleted from your list.");

  const { error: recordError } = await supabase.from("resume_documents").delete().eq("id", document.id);
  if (recordError) throw new Error("The file was removed, but its record couldn't be deleted. Refresh and try again.");
}