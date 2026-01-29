'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'

export async function getProjects() {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      client:clients (
        id,
        full_name,
        company_name,
        email
      )
    `)
    .eq('freelancer_id', profile.id)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function getProject(projectId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      client:clients (*),
      workflow:project_workflows (
        id,
        name,
        steps:project_workflow_steps (*)
      )
    `)
    .eq('id', projectId)
    .eq('freelancer_id', profile.id)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function createProject(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const projectData = {
    freelancer_id: profile.id,
    client_id: formData.get('clientId') as string,
    name: formData.get('name') as string,
    description: formData.get('description') as string || null,
    status: 'active' as const,
    start_date: formData.get('startDate') as string || null,
    end_date: formData.get('endDate') as string || null,
  }

  const { data: project, error } = await supabase
    .from('projects')
    .insert(projectData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // If a workflow template is selected, create workflow from it
  const templateId = formData.get('workflowTemplateId') as string
  if (templateId) {
    await createWorkflowFromTemplate(project.id, templateId)
  }

  revalidatePath('/clients')
  revalidatePath('/dashboard')
  return { error: null, projectId: project.id }
}

async function createWorkflowFromTemplate(projectId: string, templateId: string) {
  const supabase = await createClient()

  // Get template and its steps
  const { data: template } = await supabase
    .from('workflow_templates')
    .select(`
      *,
      steps:workflow_template_steps (*)
    `)
    .eq('id', templateId)
    .single()

  if (!template) return

  // Create project workflow
  const { data: workflow } = await supabase
    .from('project_workflows')
    .insert({
      project_id: projectId,
      template_id: templateId,
      name: template.name,
    })
    .select()
    .single()

  if (!workflow) return

  // Create workflow steps
  const steps = template.steps.map((step: {
    title: string
    description: string | null
    order_index: number
    requires_client_action: boolean
  }) => ({
    workflow_id: workflow.id,
    title: step.title,
    description: step.description,
    order_index: step.order_index,
    requires_client_action: step.requires_client_action,
    status: 'pending' as const,
  }))

  await supabase.from('project_workflow_steps').insert(steps)
}

export async function updateProject(projectId: string, formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const projectData = {
    name: formData.get('name') as string,
    description: formData.get('description') as string || null,
    status: formData.get('status') as string,
    start_date: formData.get('startDate') as string || null,
    end_date: formData.get('endDate') as string || null,
  }

  const { error } = await supabase
    .from('projects')
    .update(projectData)
    .eq('id', projectId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  revalidatePath('/dashboard')
  return { error: null }
}

export async function updateWorkflowStep(stepId: string, status: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const updateData: Record<string, unknown> = { status }
  if (status === 'completed') {
    updateData.completed_at = new Date().toISOString()
  }

  const { error } = await supabase
    .from('project_workflow_steps')
    .update(updateData)
    .eq('id', stepId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  revalidatePath('/dashboard')
  return { error: null }
}
