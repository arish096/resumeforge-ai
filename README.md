# 🚀 ResumeForge AI

### Build. Tailor. Get Hired.

**AI-powered resume builder for students, freshers, and professionals.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ResumeForge%20AI-6C63FF?style=for-the-badge&logo=google-chrome&logoColor=white)](https://resumeforge-studio.lovable.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/arish096/resumeforge-ai)
[![YouTube Demo](https://img.shields.io/badge/YouTube-Demo-red?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/2JGMfXsVu0A)

![Stars](https://img.shields.io/github/stars/arish096/resumeforge-ai?style=flat-square&logo=github)
![Forks](https://img.shields.io/github/forks/arish096/resumeforge-ai?style=flat-square&logo=github)
![Issues](https://img.shields.io/github/issues/arish096/resumeforge-ai?style=flat-square)
![Last Commit](https://img.shields.io/github/last-commit/arish096/resumeforge-ai?style=flat-square)

> 🚧 **MVP / In Development** — ResumeForge AI is being developed into a complete AI-powered resume creation and optimization platform.

---

## ✨ Overview

**ResumeForge AI** is a modern resume-building platform designed to make professional resume creation faster, simpler, and more structured.

Instead of starting with a blank document, users can organize their information, work with professional templates, preview their resume, and prepare their resume for specific job opportunities.

### 🎯 Core Vision

> **Turn your information into a professional, structured, job-ready resume — without starting from scratch.**

ResumeForge AI is designed for:

- 🎓 Students
- 🌱 Freshers
- 💼 Experienced professionals
- 💻 Developers & engineers
- 📈 Business & MBA candidates
- 💰 Finance professionals
- 📣 Marketing professionals
- 🏥 Healthcare professionals
- 🎨 Designers
- 📚 Educators
- ⚖️ Law professionals

---

## ⚡ Key Features

### 👤 Fresher & Experienced Resume Modes

Create a resume based on your career stage.

**For Students & Freshers**
- Education
- Projects
- Skills
- Certifications
- Achievements
- Internships
- Extracurricular activities

**For Experienced Professionals**
- Professional Summary
- Work Experience
- Skills
- Projects
- Education
- Certifications
- Achievements

---

### 🤖 AI-Assisted Resume Creation

ResumeForge AI is designed to help transform user-provided information into clear, professional resume content.

The core principle is:

> **AI should improve your information — not invent it.**

The system is designed to avoid fabricating:

- Companies
- Job titles
- Skills
- Certifications
- Achievements
- Work experience
- Metrics or statistics

---

### 🎨 Professional Resume Templates

ResumeForge AI uses a template-based architecture so the same resume data can be presented through different designs.

Planned template styles include:

- **ATS Simple**
- **Modern Professional**
- **Minimal**
- **Classic**
- **Developer**

The architecture can be extended with specialized templates for areas such as technology, finance, business, marketing, healthcare, and creative roles.

---

### 👀 Live Resume Preview

Edit your resume information while viewing the structure of the final document.

The intended workflow is:

**Input → Edit → Preview → Export**

---

### 📄 PDF Export

Generate a professional PDF version of your completed resume while maintaining a clean and readable structure.

---

### 📊 ATS Analysis

ResumeForge AI is designed to provide an ATS-style analysis based on factors such as:

- Relevant keywords
- Resume structure
- Section completeness
- Job-description alignment
- Formatting considerations

> ⚠️ ATS scores are estimates and do not guarantee that a resume will pass a real Applicant Tracking System.

---

### 🎯 Job-Specific Resume Tailoring

Users can provide a job description and adapt their resume toward the requirements of a particular role.

The system is designed to improve:

- Keyword relevance
- Skill alignment
- Professional summary
- Project descriptions
- Experience descriptions

---

### 📥 Resume Import

The existing import screen accepts PDF and image files up to 10 MB and sends them to the app's current server-side AI flow for structured extraction. It creates a new resume draft, so existing resumes are not overwritten. The upload review screen currently exposes contact details and summary for editing; other extracted sections are passed into the new draft.

The separate Patram document workflow is being prepared. Private Cloud storage and owner-protected document/page records are in place, but the Patram upload, extraction, and question-answering flow is not connected yet because no Patram inference endpoint is deployed.

---

### 🎨 Style-Inspired Resume Creation

ResumeForge AI can be extended to analyze the general design characteristics of an uploaded resume, such as:

- Typography
- Spacing
- Section hierarchy
- Layout
- Color approach

The objective is to create an **original design inspired by general visual characteristics**, rather than copying proprietary logos, assets, or templates.

---

## 🖥️ Product Workflow

```mermaid
flowchart TD
    A([User Information]) --> B[Resume Builder]
    B --> C[(Structured Resume Data)]
    C --> D[AI Assistance]
    C --> E[Template Engine]
    D --> F[Live Resume Preview]
    E --> F
    F --> G[ATS Analysis]
    F --> H[Job-Specific Tailoring]
    G --> I[Review & Improve]
    H --> I
    I --> J([PDF Export])

    classDef startEnd fill:#172554,stroke:#60A5FA,color:#FFFFFF,stroke-width:2px
    classDef core fill:#312E81,stroke:#A78BFA,color:#FFFFFF,stroke-width:1.5px
    classDef output fill:#164E63,stroke:#38BDF8,color:#FFFFFF,stroke-width:2px
    class A,J startEnd
    class B,C,D,E,F,G,H,I core
```

---

## 🧱 Structured Resume Architecture

ResumeForge AI is designed around structured resume data rather than storing information only as visual text.

```json
{
  "personalInfo": {},
  "summary": "",
  "education": [],
  "experience": [],
  "projects": [],
  "skills": [],
  "certifications": [],
  "achievements": [],
  "languages": []
}
```

A structured approach makes it easier to:

- 🔄 Switch between templates
- ✏️ Edit individual sections
- 📄 Generate PDFs
- 📊 Perform ATS analysis
- 🎯 Tailor resumes to jobs
- 🤖 Add future AI capabilities

---

## 🛠️ Tech Stack

### Frontend

- ⚛️ React
- 🟦 TypeScript
- 🎨 Modern CSS
- 📱 Responsive UI

### Backend & Services

- Lovable Cloud for sign-in, user-owned resume records, and database access policies
- A private `resume-documents` file bucket (PDF only, up to 10 MB) and owner-scoped document/page tables for the planned Patram workflow
- TanStack Start server functions for server-side model calls

### AI Layer

Current AI features use the Lovable AI Gateway for:

- Resume content generation
- Resume improvement
- ATS analysis
- Job-specific tailoring

#### BharatGen Patram 1.5 status

Patram 1.5 is the requested document-understanding model. Its Hugging Face model page currently requires access, and public model metadata did not show a serverless Inference Provider mapping when checked. A private Hugging Face Inference Endpoint must be deployed and successfully tested before ResumeForge can call Patram. ResumeForge does not currently have that endpoint or its credentials, and no Patram inference has been tested. See the [Patram model page](https://huggingface.co/bharatgenai/Patram1.5-7B) and [Hugging Face Inference Endpoints](https://huggingface.co/docs/inference-endpoints/quick_start).

After the endpoint is deployed, the server-side integration will need the endpoint URL (`PATRAM_ENDPOINT_URL`) and a narrowly scoped Hugging Face token (`HF_TOKEN`). Do not put either value in browser code or commit credentials. The model's actual request format must be confirmed against a successful endpoint test before the adapter is finalized.

---

## Current Architecture

```mermaid
flowchart TB
    UI[React UI<br/>TanStack Start]
    DATA[(Shared ResumeData)]
    TPL[Modular Resume Templates]
    PREVIEW[Live Preview / Print-to-PDF]
    DRAFT[Browser Draft Store]
    CLOUD[(Lovable Cloud<br/>User-owned Resume Records)]
    SERVER[TanStack Server Functions]
    AI[Lovable AI Gateway<br/>Current AI Features]
    DOCS[(Private PDF Bucket<br/>Owner-only Document / Page Records)]
    PATRAM[Patram 1.5 Inference<br/>Extraction + Evidence-grounded Q&A]

    UI --> DATA
    DATA --> TPL --> PREVIEW
    UI <--> DRAFT
    DRAFT <--> CLOUD
    UI --> SERVER --> AI
    UI -. Planned document workflow .-> DOCS
    DOCS -. Awaiting deployed and tested endpoint .-> PATRAM

    classDef active fill:#172554,stroke:#60A5FA,color:#FFFFFF,stroke-width:1.5px
    classDef storage fill:#164E63,stroke:#38BDF8,color:#FFFFFF,stroke-width:1.5px
    classDef pending fill:#3F2B13,stroke:#F59E0B,color:#FFFFFF,stroke-dasharray:5 5
    class UI,DATA,TPL,PREVIEW,SERVER,AI active
    class DRAFT,CLOUD,DOCS storage
    class PATRAM pending
```

The deployed web application runs on Cloudflare Workers. It can call a separately hosted inference service from a server function, but it does not host Patram's model weights itself. The shared `ResumeData` shape remains the editor and template source of truth. User documents and supporting page records are separate from resumes and scoped to their owner.

## Setup and Evaluation

Install the project's dependencies with `bun install`, then start the app with `bun run dev` (the preview uses port 8080). `bun run build` runs the production build. Existing Lovable Cloud and AI Gateway connections are managed by the project; do not copy credentials into source files.

The reproducible Patram evaluator accepts manually verified reference fixtures and model predictions:

```bash
bun run eval:patram -- --self-test
bun run eval:patram -- --predictions ./patram-predictions.json
```

Fixtures cover known values, missing fields, uncertain fields, supported page citations, and questions whose answer is absent. The report includes field-level value/status accuracy, exact answer accuracy, citation grounding, and abstention accuracy. `--self-test` checks the metric calculations using the fixture answers; it is not an inference result or a Patram quality score. No real Patram evaluation results exist yet. Replace the synthetic examples with manually verified, permission-cleared resumes before reporting model performance.

---

## 🗺️ Roadmap

### ✅ Foundation

- [x] Resume builder foundation
- [x] Professional UI
- [x] Resume creation workflow
- [x] Template-based architecture
- [x] Live resume preview
- [x] PDF-oriented resume generation
- [x] Lovable Cloud sign-in and resume synchronization
- [x] Private document bucket and owner-protected document/page records (infrastructure only)

### 🔨 In Development

- [ ] Advanced AI resume generation
- [ ] ATS analyzer
- [ ] Job-specific resume tailoring
- [x] Existing AI-assisted PDF/image resume import
- [ ] Patram 1.5 document extraction and page-grounded Q&A (awaiting a deployed/tested endpoint)
- [ ] Additional professional templates
- [ ] Improved dashboard

### 🚀 Future

- [ ] AI-powered job matching
- [ ] Advanced resume scoring
- [ ] Job application tracking
- [ ] Premium templates
- [ ] Custom branding
- [ ] Payment & subscription system
- [ ] Advanced analytics

---

## 🎨 Design Philosophy

ResumeForge AI is built around three principles:

### 1. Professional

Resumes should look appropriate for real applications, internships, and professional opportunities.

### 2. Simple

Creating a resume should not require learning a complicated document editor.

### 3. Flexible

Structured resume data should work across multiple templates and future AI-powered features.

---

## 🔐 Product Principles

ResumeForge AI follows a few core principles:

- **User-controlled information**
- **No fabricated achievements**
- **Original template designs**
- **Readable professional formatting**
- **ATS-aware structure**
- **Transparent AI assistance**
- **Privacy-conscious architecture**

---

## 📈 Project Status

**🚧 ResumeForge AI — MVP / In Development**

Resume building, templates, PDF export, existing AI writing/analysis, email/Google sign-in, and user-owned resume synchronization are present. Private Patram document storage infrastructure has been provisioned, but the Patram integration and evaluation against real model outputs remain incomplete until a private inference endpoint is deployed and successfully exercised.

---

## 🌐 Project Links
### 🚀 Live Demo

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ResumeForge%20AI-6C63FF?style=for-the-badge&logo=google-chrome&logoColor=white)](https://resumeforge-studio.lovable.app/)

### 💻 GitHub Repository

[![GitHub Repository](https://img.shields.io/badge/GitHub%20Repository-ResumeForge%20AI-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/arish096/resumeforge-ai)

### ▶️ Demo Video

[![Watch Demo](https://img.shields.io/badge/Watch%20Demo-YouTube-red?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/2JGMfXsVu0A)
---

## 👨‍💻 Creator

### Arish Islam

ResumeForge AI is an independent project exploring the intersection of:

**AI × Web Development × Resume Automation**

Built with a focus on creating practical, useful, and scalable AI-powered web applications.

---

## ⭐ Support the Project

If you find ResumeForge AI interesting:

- ⭐ Star the repository
- 🍴 Fork the project
- 🐛 Report bugs or issues
- 💡 Suggest improvements
- 🔧 Contribute ideas

---

<div align="center">

### 🚀 ResumeForge AI

**Build. Tailor. Get Hired.**

Made with 💜 by **Arish Islam**

</div>
