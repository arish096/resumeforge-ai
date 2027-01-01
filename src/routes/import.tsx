/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FileUp, Layers, Loader2, ShieldCheck, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { PageIntro, PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Field } from "@/components/builder/fields";
import { createResume } from "@/lib/resume/storage";
import { useAuth } from "@/hooks/useAuth";
import {
  deletePrivateResumeDocument,
  listPrivateResumeDocuments,
  uploadPrivateResumeDocument,
  type PrivateResumeDocument,
  type PrivateUploadProgress,
} from "@/lib/resume/private-documents";
import {
  emptyResumeData, uid, type AchievementEntry, type CertificationEntry, type EducationEntry, type ExperienceEntry,
  type LanguageEntry, type PersonalInfo, type ProjectEntry, type ResumeData, type SkillGroup,
} from "@/lib/resume/types";
import { aiImportResume } from "@/lib/resume/ai.functions";

export const Route = createFileRoute("/import")({
  head: () => ({
    meta: [
      { title: "Import Existing Resume — ResumeForge AI" },
      { name: "description", content: "Upload a PDF or image of your resume and review the extracted details before saving." },
      { property: "og:title", content: "Import Existing Resume — ResumeForge AI" },
      { property: "og:description", content: "Bring your existing resume into ResumeForge AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ImportPage,
});

const withIds = <T extends object>(list: unknown): (T & { id: string })[] =>
  Array.isArray(list) ? list.map((x) => ({ ...(x as T), id: uid() })) : [];

function normalise(raw: any): ResumeData {
  const base = emptyResumeData();
  return {
    personal: { ...base.personal, ...(raw?.personal ?? {}) },
    summary: String(raw?.summary ?? ""),
    education: withIds<EducationEntry>(raw?.education),
    skills: withIds<SkillGroup>(raw?.skills).map((g) => ({ ...g, category: g.category || "Skills", items: Array.isArray(g.items) ? g.items.filter(Boolean) : [] })),
    projects: withIds<ProjectEntry>(raw?.projects).map((p) => ({ ...p, technologies: Array.isArray(p.technologies) ? p.technologies.filter(Boolean) : [] })),
    experience: withIds<ExperienceEntry>(raw?.experience).map((x) => ({ ...x, current: Boolean(x.current) })),
    certifications: withIds<CertificationEntry>(raw?.certifications),
    achievements: withIds<AchievementEntry>(raw?.achievements),
    languages: withIds<LanguageEntry>(raw?.languages),
  };
}

const toBase64 = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] ?? "");
    r.onerror = rej;
    r.readAsDataURL(f);
  });

function ImportPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [parsed, setParsed] = useState<ResumeData | null>(null);
  const personal = parsed?.personal ?? null;
  const setPersonal = (fn: (p: PersonalInfo | null) => PersonalInfo | null) => setParsed((d) => (d ? { ...d, personal: fn(d.personal)! } : d));
  const [summary, setSummary] = useState("");
  const [styleFile, setStyleFile] = useState<File | null>(null);
  const [privateDocs, setPrivateDocs] = useState<PrivateResumeDocument[]>([]);
  const [privateDocsLoading, setPrivateDocsLoading] = useState(false);
  const [privateUpload, setPrivateUpload] = useState<PrivateUploadProgress | null>(null);
  const [pendingPrivateDelete, setPendingPrivateDelete] = useState<PrivateResumeDocument | null>(null);

  useEffect(() => {
    if (!user) {
      setPrivateDocs([]);
      setPrivateDocsLoading(false);
      return;
    }
    let active = true;
    setPrivateDocsLoading(true);
    void listPrivateResumeDocuments()
      .then((documents) => {
        if (active) setPrivateDocs(documents);
      })
      .catch(() => {
        if (active) toast.error("Couldn't load your private resume files.");
      })
      .finally(() => {
        if (active) setPrivateDocsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const onPrivatePdf = async (pdf: File | undefined) => {
    if (!pdf) return;
    if (!user) {
      toast.error("Sign in before saving a private resume file.");
      return;
    }
    setPrivateUpload({ phase: "validating", progress: 0 });
    try {
      const saved = await uploadPrivateResumeDocument(pdf, user.id, setPrivateUpload);
      setPrivateDocs((current) => [saved, ...current]);
      toast.success("Resume stored privately. It will remain until you delete it.", {
        description: "Patram extraction and document questions will be available after its endpoint is connected.",
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Resume upload failed.");
    } finally {
      setPrivateUpload(null);
    }
  };

  const removePrivateDocument = async () => {
    if (!pendingPrivateDelete) return;
    try {
      await deletePrivateResumeDocument(pendingPrivateDelete);
      setPrivateDocs((current) => current.filter((document) => document.id !== pendingPrivateDelete.id));
      toast.success("Private resume file deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't delete this resume file.");
    } finally {
      setPendingPrivateDelete(null);
    }
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast.error("Please upload a file under 10 MB."); return; }
    if (!/pdf|image\//.test(f.type)) { toast.error("Upload a PDF, PNG or JPG file."); return; }
    setFile(f);
    setBusy(true);
    try {
      const res = await aiImportResume({ data: { base64: await toBase64(f), mediaType: f.type, filename: f.name } });
      if (!res.ok) throw new Error(res.error);
      const data = normalise(JSON.parse(res.json));
      setParsed(data);
      setSummary(data.summary);
      toast.success("Resume read — please review everything before saving.");
    } catch (e) {
      setParsed(emptyResumeData());
      setSummary("");
      toast.error(e instanceof Error ? e.message : "Couldn't read this file", { description: "Fill in the details below instead." });
    } finally {
      setBusy(false);
    }
  };

  const create = () => {
    if (!parsed || !personal) return;
    const data = { ...parsed, summary };
    const doc = createResume({ mode: "experienced", name: `Imported — ${personal.fullName || file?.name || "resume"}`, data });
    toast.success("Imported resume created");
    navigate({ to: "/editor/$resumeId", params: { resumeId: doc.id } });
  };

  const set = (k: keyof PersonalInfo) => (v: string) => setPersonal((p) => (p ? { ...p, [k]: v } : p));

  return (
    <PageShell>
      <PageIntro eyebrow="Import" title="Bring in your existing resume" text="Upload a PDF or image — AI reads every section. You'll review everything we detect before a new resume is created — nothing is overwritten." />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Tabs defaultValue="import">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="import"><FileUp className="size-4" /> Import Existing Resume</TabsTrigger>
            <TabsTrigger value="style"><Layers className="size-4" /> Create Similar Style</TabsTrigger>
            <TabsTrigger value="private"><ShieldCheck className="size-4" /> Patram Document Workspace</TabsTrigger>
          </TabsList>

          <TabsContent value="import" className="mt-6 space-y-6">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface-muted px-6 py-12 text-center transition-colors hover:border-brand/50 focus-within:ring-2 focus-within:ring-ring">
              {busy ? <Loader2 className="size-8 animate-spin text-brand" /> : <Upload className="size-8 text-brand" />}
              <span className="mt-3 font-semibold">{file ? file.name : "Choose a PDF or image"}</span>
              <span className="mt-1 text-sm text-muted-foreground">PDF, PNG or JPG · up to 10 MB</span>
              <input type="file" accept="application/pdf,image/png,image/jpeg" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>

            {personal && (
              <div className="surface-card p-6">
                <h2 className="text-lg font-semibold">Review extracted information</h2>
                <p className="mt-1 text-sm text-muted-foreground">Check and correct everything. AI read your file as written — nothing was invented.</p>
                {parsed && (
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    {([["Education", parsed.education.length], ["Experience", parsed.experience.length], ["Projects", parsed.projects.length], ["Skill groups", parsed.skills.length], ["Certifications", parsed.certifications.length], ["Achievements", parsed.achievements.length], ["Languages", parsed.languages.length]] as const).map(([l, n]) => (
                      <span key={l} className="rounded-full bg-secondary px-2.5 py-1">{l}: {n}</span>
                    ))}
                  </div>
                )}
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field id="im-name" label="Full name" value={personal.fullName} onChange={set("fullName")} />
                  <Field id="im-title" label="Professional title" value={personal.title} onChange={set("title")} />
                  <Field id="im-email" label="Email" value={personal.email} onChange={set("email")} />
                  <Field id="im-phone" label="Phone" value={personal.phone} onChange={set("phone")} />
                  <Field id="im-li" label="LinkedIn" value={personal.linkedin} onChange={set("linkedin")} />
                  <Field id="im-gh" label="GitHub" value={personal.github} onChange={set("github")} />
                  <Field id="im-sum" label="Summary" value={summary} onChange={setSummary} multiline rows={3} className="sm:col-span-2" />
                </div>
                <Button className="mt-5" onClick={create}>Create resume from these details</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="style" className="mt-6">
            <div className="surface-card p-6">
              <h2 className="text-lg font-semibold">Create Similar Style</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Upload a resume you like. We'll study its structure — section order, spacing, hierarchy and general colour approach — and generate an <strong className="text-foreground">original</strong> template inspired by it. Logos, branding and proprietary template assets are never copied.
              </p>
              <label className="mt-5 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-border bg-surface-muted px-6 py-10 text-center hover:border-brand/50">
                <Layers className="size-7 text-brand" />
                <span className="mt-2 font-medium">{styleFile ? styleFile.name : "Upload a screenshot or PDF"}</span>
                <input type="file" accept="application/pdf,image/png,image/jpeg" className="sr-only" onChange={(e) => setStyleFile(e.target.files?.[0] ?? null)} />
              </label>
              {styleFile && (
                <p className="mt-4 rounded-lg bg-primary-soft p-4 text-sm">
                  Style analysis is coming soon. Your file stays on this device — in the meantime, the Modern, Minimal and Classic templates cover most layouts.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="private" className="mt-6 space-y-6">
            <div className="surface-card p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><ShieldCheck className="size-5" /></span>
                <div>
                  <h2 className="text-lg font-semibold">Private resume documents</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Store a PDF in your private account space. Only you can access it, and it stays there until you delete it.</p>
                </div>
              </div>

              {authLoading ? (
                <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Checking your account…</div>
              ) : !user ? (
                <div className="mt-6 rounded-xl border border-border bg-surface-muted p-5">
                  <p className="text-sm">Sign in to save a private copy for future page-grounded questions.</p>
                  <Button asChild className="mt-4"><Link to="/auth">Sign in</Link></Button>
                </div>
              ) : (
                <>
                  <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface-muted px-6 py-10 text-center transition-colors hover:border-brand/50 focus-within:ring-2 focus-within:ring-ring">
                    {privateUpload ? <Loader2 className="size-8 animate-spin text-brand" /> : <Upload className="size-8 text-brand" />}
                    <span className="mt-3 font-semibold">{privateUpload ? privateUpload.phase === "validating" ? "Checking PDF…" : privateUpload.phase === "uploading" ? `Uploading… ${privateUpload.progress}%` : "Saving your private file…" : "Choose a PDF to keep privately"}</span>
                    <span className="mt-1 text-sm text-muted-foreground">PDF only · maximum 10 MB · private until you delete it</span>
                    <input type="file" accept="application/pdf,.pdf" className="sr-only" disabled={Boolean(privateUpload)} onChange={(event) => { void onPrivatePdf(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
                  </label>
                  {privateUpload?.phase === "uploading" && (
                    <div className="space-y-1" aria-live="polite">
                      <Progress value={privateUpload.progress} aria-label="PDF upload progress" />
                      <p className="text-right text-xs text-muted-foreground">{privateUpload.progress}%</p>
                    </div>
                  )}

                  <div className="rounded-xl border border-border bg-primary-soft/40 p-4 text-sm">
                    <p className="font-medium">Patram processing is not connected yet.</p>
                    <p className="mt-1 text-muted-foreground">The private upload and owner-only storage are ready. Extraction, page citations, and resume questions will activate after a Patram endpoint is deployed and tested.</p>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">Your private files</h3>
                      <span className="text-xs text-muted-foreground">{privateDocs.length} stored</span>
                    </div>
                    {privateDocsLoading ? (
                      <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Loading private files…</p>
                    ) : privateDocs.length === 0 ? (
                      <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">No private PDFs yet. Choose a file above to add one.</p>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {privateDocs.map((document) => (
                          <li key={document.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border p-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">{document.filename}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">{(document.size_bytes / 1024 / 1024).toFixed(1)} MB · Added {new Date(document.created_at).toLocaleDateString()}</p>
                              <p className="mt-1 text-xs capitalize text-muted-foreground">Status: {document.status.replaceAll("_", " ")}</p>
                            </div>
                            <Button type="button" size="sm" variant="outline" aria-label={`Delete ${document.filename}`} onClick={() => setPendingPrivateDelete(document)}><Trash2 className="size-4" /><span className="sr-only">Delete</span></Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <AlertDialog open={Boolean(pendingPrivateDelete)} onOpenChange={(open) => !open && setPendingPrivateDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this private PDF?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes the stored file and its page records. It can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => void removePrivateDocument()}>Delete file</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  );
}
