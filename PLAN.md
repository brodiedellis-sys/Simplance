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
- [x] Project scaffolding (Next.js 15, Tailwind, Shadcn/UI)
- [x] Supabase client setup (browser, server, middleware)
- [x] Database schema with RLS policies
- [x] TypeScript types for all entities
- [x] Auth pages (login, signup, forgot password)
- [x] Auth server actions
- [x] Dashboard layout with sidebar
- [x] Clients list and create pages
- [x] Client detail page (shell)
- [x] Landing page
- [x] AI/OpenRouter integration (brief generation)

---

## Phase 1: Core Client Portal (MVP)

### 1.1 Complete Client Management
- [ ] Edit client form
- [ ] Delete client (with confirmation)
- [ ] Client avatar upload to Supabase Storage
- [ ] Client portal password setup

### 1.2 Projects
- [ ] Create project form (linked to client)
- [ ] Project detail page with tabs
- [ ] Project status management (active/completed/on-hold)
- [ ] AI-generated project brief from questionnaire

### 1.3 Questionnaire System
- [ ] Questionnaire template builder UI
  - Add/remove/reorder questions
  - Question types: text, textarea, select, multiselect, date, file
  - Mark required fields
- [ ] Default questionnaire template per freelancer
- [ ] Send questionnaire to client (generate unique link)
- [ ] Client-facing questionnaire form (public, token-based)
- [ ] Questionnaire response viewer
- [ ] AI brief generation from responses

### 1.4 Workflow/Checklist System
- [ ] Workflow template builder
  - Add/remove/reorder steps
  - Mark steps requiring client action
- [ ] Apply workflow template to project
- [ ] Update step status (pending/in_progress/completed)
- [ ] Real-time progress display for clients

---

## Phase 2: Communication & Files

### 2.1 Messaging (Async Threads)
- [ ] Message thread list per project
- [ ] Create new message thread
- [ ] Reply to thread
- [ ] Mark as read/unread
- [ ] AI-suggested replies (optional)
- [ ] Email notifications for new messages

### 2.2 File Sharing
- [ ] File upload to Supabase Storage
- [ ] File list per project
- [ ] Folder organization
- [ ] File preview (images, PDFs)
- [ ] Secure download links
- [ ] Upload from both freelancer and client sides

---

## Phase 3: E-Signatures & Payments

### 3.1 Dropbox Sign Integration
- [ ] Set up Dropbox Sign API client
- [ ] Create signature request from uploaded document
- [ ] Webhook handler for signature events
- [ ] Display signature status in project
- [ ] Store signed document

### 3.2 Paddle Integration
- [ ] Set up Paddle client
- [ ] Create invoice form
- [ ] Generate Paddle payment link
- [ ] Webhook handler for payment events
- [ ] Invoice status tracking
- [ ] Invoice list and detail views

---

## Phase 4: Client Portal

### 4.1 Portal Access
- [ ] Subdomain routing (client.simplance.app)
- [ ] Client login (email + password or magic link)
- [ ] Session management for clients (separate from freelancer auth)

### 4.2 Portal UI
- [ ] Branded header (logo + colors from freelancer profile)
- [ ] Dashboard showing active projects
- [ ] Project view with:
  - Workflow progress tracker
  - Messages tab
  - Files tab
  - Invoices tab
  - Questionnaire (if pending)
- [ ] Real-time status updates

### 4.3 Client Actions
- [ ] Fill out questionnaire
- [ ] Send messages
- [ ] Upload files
- [ ] View/pay invoices
- [ ] Sign documents

---

## Phase 5: Branding & Settings

### 5.1 Freelancer Profile
- [ ] Business name
- [ ] Logo upload
- [ ] Brand color picker
- [ ] Subdomain setup
- [ ] Email signature/footer

### 5.2 Settings Pages
- [ ] Profile settings
- [ ] Branding settings
- [ ] Questionnaire templates management
- [ ] Workflow templates management
- [ ] Billing/subscription (Paddle)
- [ ] Team members (future Pro feature)

---

## Phase 6: Subscription & Pro Features

### 6.1 Paddle Subscription
- [ ] Pricing page
- [ ] Checkout flow
- [ ] Subscription management (upgrade/downgrade/cancel)
- [ ] Webhook handlers for subscription events
- [ ] Feature gating based on tier

### 6.2 Pro Features (Teased in Free)
- [ ] Custom domains (pro only)
- [ ] Unlimited clients (free = 5 clients)
- [ ] Remove "Powered by Simplance" badge
- [ ] Priority support
- [ ] Advanced analytics

---

## Phase 7: Polish & Launch

### 7.1 Performance
- [ ] AI response caching in Postgres
- [ ] Image optimization
- [ ] Database query optimization
- [ ] Add loading states everywhere

### 7.2 Security Hardening
- [ ] Rate limiting on API routes
- [ ] Input validation on all forms (Zod)
- [ ] CSRF protection
- [ ] Secure headers

### 7.3 Email System
- [ ] Transactional emails (Resend or similar)
  - Welcome email
  - Questionnaire invitation
  - New message notification
  - Invoice sent
  - Payment received
  - Signature request

### 7.4 Final Polish
- [ ] Error boundaries
- [ ] 404/500 pages
- [ ] Empty states for all lists
- [ ] Mobile responsiveness audit
- [ ] Accessibility audit
- [ ] Analytics integration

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

## API Routes Needed

| Route | Purpose |
|-------|---------|
| POST /api/ai/brief | Generate project brief from questionnaire |
| POST /api/ai/suggest-reply | Generate reply suggestion |
| POST /api/webhooks/paddle | Handle payment events |
| POST /api/webhooks/dropbox-sign | Handle signature events |
| GET /api/portal/[slug]/auth | Client portal authentication |
| POST /api/files/upload | Handle file uploads |

---

## Environment Variables

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_APP_NAME=Simplance

# AI
OPENROUTER_API_KEY=
AI_MODEL=google/gemini-flash-1.5

# Dropbox Sign
DROPBOX_SIGN_API_KEY=
DROPBOX_SIGN_CLIENT_ID=

# Paddle
PADDLE_API_KEY=
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=
NEXT_PUBLIC_PADDLE_ENVIRONMENT=
PADDLE_WEBHOOK_SECRET=
PADDLE_PRO_MONTHLY_PRICE_ID=
PADDLE_PRO_YEARLY_PRICE_ID=
```

---

## Next Steps (Recommended Order)

1. **Set up Supabase project** - Create project, run migration, get keys
2. **Complete questionnaire system** - This is the core value prop
3. **Build workflow system** - Second key feature
4. **Client portal** - Allow clients to actually use the system
5. **File sharing** - Essential for real usage
6. **Messaging** - Complete the communication loop
7. **E-signatures** - Dropbox Sign integration
8. **Invoicing** - Paddle integration
9. **Subscription billing** - Monetization
10. **Polish and launch**

---

## Notes

- Keep it simple - resist feature creep
- Mobile-first for client portal (clients check on phones)
- Test with real freelancers early
- Focus on the <30 minute setup promise
