import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — ResumeForge AI" },
      { name: "description", content: "How ResumeForge AI stores resume drafts and uploaded documents." },
      { property: "og:title", content: "Privacy — ResumeForge AI" },
      { property: "og:description", content: "Private storage and AI processing for your resume data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <LegalPage title="Privacy" intro="Plain-language summary of how your information is handled.">
      <h2>Resume drafts</h2>
      <p>Resume drafts are saved in this browser. When you are signed in, the app also synchronizes your resume records with Lovable Cloud so they can be available across devices. Resume records are scoped to the signed-in account.</p>
      <h2>Private resume documents</h2>
      <p>When you use the private document workspace, uploaded PDFs are stored in a private Lovable Cloud file area. They are available only to the signed-in owner and remain there until the owner deletes them. Deleting a stored document also removes its saved page records.</p>
      <h2>AI processing</h2>
      <p>When you use an AI-assisted writing, analysis, tailoring, or import action, the text or file you submit for that action is sent from the app server to its configured AI service for processing. The existing import action creates a new resume draft; it does not save the uploaded source file in the private document workspace.</p>
      <h2>Deleting information</h2>
      <p>Delete resume drafts from the dashboard and private PDFs from the document workspace. Clearing browser storage removes only the local browser copy; it does not delete a signed-in cloud copy.</p>
    </LegalPage>
  ),
});
