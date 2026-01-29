// Database types for Simplance
// These types mirror the Supabase database schema

export type UserRole = 'freelancer' | 'client'
export type SubscriptionTier = 'free' | 'pro' | 'enterprise'
export type WorkflowStepStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'
export type MessageStatus = 'unread' | 'read'
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
export type SignatureStatus = 'pending' | 'signed' | 'declined' | 'expired'

export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface FreelancerProfile {
  id: string
  user_id: string
  business_name: string | null
  logo_url: string | null
  brand_color: string // hex color
  subdomain: string // unique subdomain for portal
  subscription_tier: SubscriptionTier
  paddle_customer_id: string | null
  paddle_subscription_id: string | null
  created_at: string
  updated_at: string
}

export interface Client {
  id: string
  freelancer_id: string
  email: string
  full_name: string
  company_name: string | null
  phone: string | null
  portal_password_hash: string | null // for password-protected portals
  avatar_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  client_id: string
  freelancer_id: string
  name: string
  description: string | null
  status: 'active' | 'completed' | 'on_hold' | 'cancelled'
  ai_brief: string | null // AI-generated brief from questionnaire
  start_date: string | null
  end_date: string | null
  created_at: string
  updated_at: string
}

export interface WorkflowTemplate {
  id: string
  freelancer_id: string
  name: string
  description: string | null
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface WorkflowTemplateStep {
  id: string
  template_id: string
  title: string
  description: string | null
  order_index: number
  requires_client_action: boolean // e.g., "client signs contract"
  created_at: string
}

export interface ProjectWorkflow {
  id: string
  project_id: string
  template_id: string | null
  name: string
  created_at: string
  updated_at: string
}

export interface ProjectWorkflowStep {
  id: string
  workflow_id: string
  title: string
  description: string | null
  order_index: number
  status: WorkflowStepStatus
  requires_client_action: boolean
  completed_at: string | null
  completed_by: string | null
  created_at: string
}

export interface QuestionnaireTemplate {
  id: string
  freelancer_id: string
  name: string
  description: string | null
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface QuestionnaireQuestion {
  id: string
  template_id: string
  question_text: string
  question_type: 'text' | 'textarea' | 'select' | 'multiselect' | 'date' | 'file'
  options: string[] | null // for select/multiselect
  is_required: boolean
  order_index: number
  created_at: string
}

export interface QuestionnaireResponse {
  id: string
  project_id: string
  client_id: string
  template_id: string
  submitted_at: string | null
  created_at: string
}

export interface QuestionnaireAnswer {
  id: string
  response_id: string
  question_id: string
  answer_text: string | null
  answer_files: string[] | null // file URLs
  created_at: string
}

export interface Message {
  id: string
  project_id: string
  sender_id: string
  sender_type: 'freelancer' | 'client'
  subject: string | null
  content: string
  parent_id: string | null // for threading
  status: MessageStatus
  ai_suggested_reply: string | null
  created_at: string
  updated_at: string
}

export interface File {
  id: string
  project_id: string
  uploaded_by: string
  uploaded_by_type: 'freelancer' | 'client'
  file_name: string
  file_url: string
  file_size: number
  mime_type: string
  folder: string | null
  created_at: string
}

export interface Invoice {
  id: string
  project_id: string
  freelancer_id: string
  client_id: string
  invoice_number: string
  amount: number
  currency: string
  status: InvoiceStatus
  due_date: string | null
  paid_at: string | null
  paddle_transaction_id: string | null
  line_items: InvoiceLineItem[]
  notes: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceLineItem {
  description: string
  quantity: number
  unit_price: number
  amount: number
}

export interface SignatureRequest {
  id: string
  project_id: string
  freelancer_id: string
  client_id: string
  document_name: string
  document_url: string
  dropbox_sign_request_id: string | null
  status: SignatureStatus
  signed_document_url: string | null
  signed_at: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface AICache {
  id: string
  cache_key: string // hash of input
  input_text: string
  output_text: string
  model_used: string
  created_at: string
  expires_at: string
}

// Joined types for convenience
export interface ProjectWithClient extends Project {
  client: Client
}

export interface ProjectWithWorkflow extends Project {
  workflow: ProjectWorkflow & {
    steps: ProjectWorkflowStep[]
  }
}

export interface MessageWithSender extends Message {
  sender: User | Client
}
