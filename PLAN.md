# Simplance - Implementation Plan

## Project Overview
Simplance is a client onboarding hub for solo freelancers and small dev teams. The goal is a no-bloat, easy-to-setup platform where freelancers can onboard clients in <30 minutes.

## Tech Stack
- **Frontend:** Next.js 15 (App Router) + TailwindCSS + Shadcn/UI
- **Backend:** Next.js Server Actions + API routes
- **Database:** PostgreSQL via Supabase
- **Auth:** Supabase Auth
- **AI:** OpenRouter (Gemini 1.5 Flash or Grok-3 mini)
- **Payments:** Paddle
- **E-signatures:** Dropbox Sign (HelloSign)
- **File Storage:** Supabase Storage
- **Hosting:** Vercel

---

## Current Status (Completed)

### Foundation
- [x] Project scaffolding (Next.js 15, Tailwind, Shadcn/UI)
- [x] Supabase client setup (browser, server, middleware)
- [x] Database schema with RLS policies
- [x] TypeScript types for all entities
- [x] Auth pages (login, signup, forgot password)
- [x] Auth server actions
- [x] Dashboard layout with sidebar
- [x] Landing page

### Phase 1: Core Client Portal
- [x] Clients list and create pages
- [x] Client detail page with tabs
- [x] Create project form (linked to client + workflow/questionnaire selection)
- [x] Project detail page with tabs
- [x] AI-generated project brief from questionnaire

### Questionnaire System
- [x] Questionnaire template builder UI (add/remove/reorder questions)
- [x] Question types: text, textarea, select, multiselect, date, file
- [x] Mark required fields
- [x] Default questionnaire template per freelancer
- [x] Send questionnaire to client (generate unique link)
- [x] Client-facing questionnaire form (public, token-based)
- [x] AI brief generation from responses

### Workflow/Checklist System
- [x] Workflow template builder (add/remove/reorder steps)
- [x] Mark steps requiring client action
- [x] Apply workflow template to project
- [x] Update step status (pending/in_progress/completed/skipped)
- [x] Visual progress tracker component

### Client Portal
- [x] Portal routing at /portal/[subdomain]
- [x] Client login with email + password
- [x] Branded header (logo + colors from freelancer profile)
- [x] Dashboard showing active projects
- [x] Workflow progress tracker (real-time view)
- [x] Session management for clients

### Communication & Files
- [x] Message thread component with send functionality
- [x] AI-suggested replies
- [x] File upload component to Supabase Storage
- [x] File list with folder organization
- [x] Secure download links

### Invoicing
- [x] Invoice actions (create, update status, delete)
- [x] Invoice list component with status management
- [x] Payment link generation (placeholder)

### Settings
- [x] Settings overview page
- [x] Branding settings (business name, color, subdomain)
- [x] Questionnaire templates management
- [x] Pro features teaser

---

## Still To Do

### Phase 2: Polish Core Features
- [ ] Edit client form
- [ ] Delete client (with confirmation)
- [ ] Client avatar upload
- [ ] Client portal password setup UI
- [ ] Invoice creation form UI
- [ ] Profile settings page

### Phase 3: E-Signatures (Dropbox Sign)
- [ ] Set up Dropbox Sign API client
- [ ] Create signature request from uploaded document
- [ ] Webhook handler for signature events
- [ ] Display signature status in project
- [ ] Store signed document

### Phase 4: Payments (Paddle)
- [ ] Set up Paddle client
- [ ] Connect invoice to Paddle transaction
- [ ] Webhook handler for payment events
- [ ] Subscription billing for Pro plan
- [ ] Pricing page

### Phase 5: Polish & Launch
- [ ] Email notifications (Resend)
  - Welcome email
  - Questionnaire invitation
  - New message notification
  - Invoice sent
  - Payment received
- [ ] Rate limiting on API routes
- [ ] Input validation with Zod
- [ ] Error boundaries
- [ ] 404/500 pages
- [ ] Mobile responsiveness audit

---

## Database Schema Summary

| Table | Purpose |
|-------|---------|
| users | Extended auth.users with role |
| freelancer_profiles | Business info, branding, subscription |
| clients | Freelancer's clients |
| projects | Client projects |
| workflow_templates | Reusable workflow templates |
| workflow_template_steps | Steps in templates |
| project_workflows | Workflow instance per project |
| project_workflow_steps | Step instances with status |
| questionnaire_templates | Reusable questionnaire templates |
| questionnaire_questions | Questions in templates |
| questionnaire_responses | Client responses |
| questionnaire_answers | Individual answers |
| messages | Async message threads |
| files | Uploaded files |
| invoices | Payment tracking |
| signature_requests | E-signature tracking |
| ai_cache | Cached AI responses |

---

## Getting Started

1. **Set up Supabase project**
   - Create a new project at supabase.com
   - Run the migration: `supabase/migrations/00001_initial_schema.sql`
   - Get your project URL and anon key

2. **Configure environment**
   - Copy `.env.example` to `.env.local`
   - Fill in your Supabase credentials
   - Add OpenRouter API key for AI features

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Create Supabase Storage buckets**
   - `logos` - for freelancer logos
   - `project-files` - for file uploads

---

## Notes

- Keep it simple - resist feature creep
- Mobile-first for client portal (clients check on phones)
- Test with real freelancers early
- Focus on the <30 minute setup promise
