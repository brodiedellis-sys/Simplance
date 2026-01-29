-- Simplance Database Schema
-- Initial migration

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types
CREATE TYPE user_role AS ENUM ('freelancer', 'client');
CREATE TYPE subscription_tier AS ENUM ('free', 'pro', 'enterprise');
CREATE TYPE workflow_step_status AS ENUM ('pending', 'in_progress', 'completed', 'skipped');
CREATE TYPE message_status AS ENUM ('unread', 'read');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');
CREATE TYPE signature_status AS ENUM ('pending', 'signed', 'declined', 'expired');
CREATE TYPE project_status AS ENUM ('active', 'completed', 'on_hold', 'cancelled');
CREATE TYPE question_type AS ENUM ('text', 'textarea', 'select', 'multiselect', 'date', 'file');
CREATE TYPE sender_type AS ENUM ('freelancer', 'client');

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'freelancer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Freelancer profiles
CREATE TABLE freelancer_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  business_name TEXT,
  logo_url TEXT,
  brand_color TEXT NOT NULL DEFAULT '#6366f1', -- indigo
  subdomain TEXT UNIQUE, -- for client.simplance.app
  subscription_tier subscription_tier NOT NULL DEFAULT 'free',
  paddle_customer_id TEXT,
  paddle_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Clients (invited by freelancers)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID NOT NULL REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  company_name TEXT,
  phone TEXT,
  portal_password_hash TEXT, -- for password-protected portals
  avatar_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(freelancer_id, email) -- one client email per freelancer
);

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status project_status NOT NULL DEFAULT 'active',
  ai_brief TEXT,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Workflow templates (reusable by freelancers)
CREATE TABLE workflow_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID NOT NULL REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Workflow template steps
CREATE TABLE workflow_template_steps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID NOT NULL REFERENCES workflow_templates(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL,
  requires_client_action BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Project workflows (instances of templates per project)
CREATE TABLE project_workflows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  template_id UUID REFERENCES workflow_templates(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Project workflow steps
CREATE TABLE project_workflow_steps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID NOT NULL REFERENCES project_workflows(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL,
  status workflow_step_status NOT NULL DEFAULT 'pending',
  requires_client_action BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Questionnaire templates
CREATE TABLE questionnaire_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freelancer_id UUID NOT NULL REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Questionnaire questions
CREATE TABLE questionnaire_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID NOT NULL REFERENCES questionnaire_templates(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type question_type NOT NULL DEFAULT 'text',
  options JSONB, -- for select/multiselect
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Questionnaire responses (submitted by clients)
CREATE TABLE questionnaire_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES questionnaire_templates(id) ON DELETE CASCADE,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Questionnaire answers
CREATE TABLE questionnaire_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID NOT NULL REFERENCES questionnaire_responses(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questionnaire_questions(id) ON DELETE CASCADE,
  answer_text TEXT,
  answer_files JSONB, -- array of file URLs
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Messages (async threading)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  sender_type sender_type NOT NULL,
  subject TEXT,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES messages(id) ON DELETE CASCADE,
  status message_status NOT NULL DEFAULT 'unread',
  ai_suggested_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Files
CREATE TABLE files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL,
  uploaded_by_type sender_type NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type TEXT NOT NULL,
  folder TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Invoices
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status invoice_status NOT NULL DEFAULT 'draft',
  due_date DATE,
  paid_at TIMESTAMPTZ,
  paddle_transaction_id TEXT,
  line_items JSONB NOT NULL DEFAULT '[]',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(freelancer_id, invoice_number)
);

-- Signature requests
CREATE TABLE signature_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  freelancer_id UUID NOT NULL REFERENCES freelancer_profiles(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  document_name TEXT NOT NULL,
  document_url TEXT NOT NULL,
  dropbox_sign_request_id TEXT,
  status signature_status NOT NULL DEFAULT 'pending',
  signed_document_url TEXT,
  signed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI response cache
CREATE TABLE ai_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cache_key TEXT NOT NULL UNIQUE,
  input_text TEXT NOT NULL,
  output_text TEXT NOT NULL,
  model_used TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_clients_freelancer ON clients(freelancer_id);
CREATE INDEX idx_projects_client ON projects(client_id);
CREATE INDEX idx_projects_freelancer ON projects(freelancer_id);
CREATE INDEX idx_messages_project ON messages(project_id);
CREATE INDEX idx_messages_parent ON messages(parent_id);
CREATE INDEX idx_files_project ON files(project_id);
CREATE INDEX idx_invoices_project ON invoices(project_id);
CREATE INDEX idx_invoices_freelancer ON invoices(freelancer_id);
CREATE INDEX idx_workflow_steps_workflow ON project_workflow_steps(workflow_id);
CREATE INDEX idx_questionnaire_questions_template ON questionnaire_questions(template_id);
CREATE INDEX idx_ai_cache_key ON ai_cache(cache_key);
CREATE INDEX idx_ai_cache_expires ON ai_cache(expires_at);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_freelancer_profiles_updated_at BEFORE UPDATE ON freelancer_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_templates_updated_at BEFORE UPDATE ON workflow_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_project_workflows_updated_at BEFORE UPDATE ON project_workflows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_questionnaire_templates_updated_at BEFORE UPDATE ON questionnaire_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_signature_requests_updated_at BEFORE UPDATE ON signature_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE freelancer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_template_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE signature_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_cache ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Freelancer profiles policies
CREATE POLICY "Freelancers can view own profile" ON freelancer_profiles FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Freelancers can update own profile" ON freelancer_profiles FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Freelancers can insert own profile" ON freelancer_profiles FOR INSERT WITH CHECK (user_id = auth.uid());

-- Clients policies
CREATE POLICY "Freelancers can view own clients" ON clients FOR SELECT
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Freelancers can insert clients" ON clients FOR INSERT
  WITH CHECK (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Freelancers can update own clients" ON clients FOR UPDATE
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Freelancers can delete own clients" ON clients FOR DELETE
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));

-- Projects policies
CREATE POLICY "Freelancers can view own projects" ON projects FOR SELECT
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Freelancers can insert projects" ON projects FOR INSERT
  WITH CHECK (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Freelancers can update own projects" ON projects FOR UPDATE
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Freelancers can delete own projects" ON projects FOR DELETE
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));

-- Workflow templates policies
CREATE POLICY "Freelancers can manage own workflow templates" ON workflow_templates FOR ALL
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));

-- Workflow template steps policies
CREATE POLICY "Freelancers can manage workflow template steps" ON workflow_template_steps FOR ALL
  USING (template_id IN (
    SELECT id FROM workflow_templates WHERE freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
  ));

-- Project workflows policies
CREATE POLICY "Freelancers can manage project workflows" ON project_workflows FOR ALL
  USING (project_id IN (
    SELECT id FROM projects WHERE freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
  ));

-- Project workflow steps policies
CREATE POLICY "Freelancers can manage project workflow steps" ON project_workflow_steps FOR ALL
  USING (workflow_id IN (
    SELECT id FROM project_workflows WHERE project_id IN (
      SELECT id FROM projects WHERE freelancer_id IN (
        SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
      )
    )
  ));

-- Questionnaire templates policies
CREATE POLICY "Freelancers can manage questionnaire templates" ON questionnaire_templates FOR ALL
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));

-- Questionnaire questions policies
CREATE POLICY "Freelancers can manage questionnaire questions" ON questionnaire_questions FOR ALL
  USING (template_id IN (
    SELECT id FROM questionnaire_templates WHERE freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
  ));

-- Questionnaire responses policies
CREATE POLICY "Freelancers can view questionnaire responses" ON questionnaire_responses FOR SELECT
  USING (project_id IN (
    SELECT id FROM projects WHERE freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
  ));

-- Questionnaire answers policies
CREATE POLICY "Freelancers can view questionnaire answers" ON questionnaire_answers FOR SELECT
  USING (response_id IN (
    SELECT id FROM questionnaire_responses WHERE project_id IN (
      SELECT id FROM projects WHERE freelancer_id IN (
        SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
      )
    )
  ));

-- Messages policies
CREATE POLICY "Freelancers can manage messages" ON messages FOR ALL
  USING (project_id IN (
    SELECT id FROM projects WHERE freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
  ));

-- Files policies
CREATE POLICY "Freelancers can manage files" ON files FOR ALL
  USING (project_id IN (
    SELECT id FROM projects WHERE freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
  ));

-- Invoices policies
CREATE POLICY "Freelancers can manage invoices" ON invoices FOR ALL
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));

-- Signature requests policies
CREATE POLICY "Freelancers can manage signature requests" ON signature_requests FOR ALL
  USING (freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()));

-- AI cache policies (service role only, no user access)
CREATE POLICY "Service role can manage ai_cache" ON ai_cache FOR ALL
  USING (auth.role() = 'service_role');

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );

  -- Create freelancer profile by default
  INSERT INTO public.freelancer_profiles (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
