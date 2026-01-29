'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'

export async function getWorkflowTemplates() {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('workflow_templates')
    .select(`
      *,
      steps:workflow_template_steps (*)
    `)
    .eq('freelancer_id', profile.id)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  // Sort steps by order_index
  data?.forEach((template) => {
    if (template.steps) {
      template.steps.sort((a: { order_index: number }, b: { order_index: number }) =>
        a.order_index - b.order_index
      )
    }
  })

  return { error: null, data }
}

export async function getWorkflowTemplate(templateId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('workflow_templates')
    .select(`
      *,
      steps:workflow_template_steps (*)
    `)
    .eq('id', templateId)
    .eq('freelancer_id', profile.id)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  // Sort steps by order_index
  if (data?.steps) {
    data.steps.sort((a: { order_index: number }, b: { order_index: number }) =>
      a.order_index - b.order_index
    )
  }

  return { error: null, data }
}

export async function createWorkflowTemplate(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const templateData = {
    freelancer_id: profile.id,
    name: formData.get('name') as string,
    description: formData.get('description') as string || null,
    is_default: formData.get('isDefault') === 'true',
  }

  // If setting as default, unset other defaults first
  if (templateData.is_default) {
    await supabase
      .from('workflow_templates')
      .update({ is_default: false })
      .eq('freelancer_id', profile.id)
  }

  const { data: template, error } = await supabase
    .from('workflow_templates')
    .insert(templateData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/workflows')
  return { error: null, templateId: template.id }
}

export async function updateWorkflowTemplate(templateId: string, formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const templateData = {
    name: formData.get('name') as string,
    description: formData.get('description') as string || null,
    is_default: formData.get('isDefault') === 'true',
  }

  // If setting as default, unset other defaults first
  if (templateData.is_default) {
    await supabase
      .from('workflow_templates')
      .update({ is_default: false })
      .eq('freelancer_id', profile.id)
      .neq('id', templateId)
  }

  const { error } = await supabase
    .from('workflow_templates')
    .update(templateData)
    .eq('id', templateId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/workflows')
  return { error: null }
}

export async function deleteWorkflowTemplate(templateId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('workflow_templates')
    .delete()
    .eq('id', templateId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/workflows')
  return { error: null }
}

// Step management
export async function addWorkflowStep(templateId: string, stepData: {
  title: string
  description?: string
  order_index: number
  requires_client_action: boolean
}) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('workflow_template_steps')
    .insert({
      template_id: templateId,
      ...stepData,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/workflows')
  return { error: null, step: data }
}

export async function updateWorkflowStep(stepId: string, stepData: {
  title?: string
  description?: string
  order_index?: number
  requires_client_action?: boolean
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('workflow_template_steps')
    .update(stepData)
    .eq('id', stepId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/workflows')
  return { error: null }
}

export async function deleteWorkflowStep(stepId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('workflow_template_steps')
    .delete()
    .eq('id', stepId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/workflows')
  return { error: null }
}

export async function reorderWorkflowSteps(steps: { id: string; order_index: number }[]) {
  const supabase = await createClient()

  const updates = steps.map((s) =>
    supabase
      .from('workflow_template_steps')
      .update({ order_index: s.order_index })
      .eq('id', s.id)
  )

  await Promise.all(updates)
  revalidatePath('/workflows')
  return { error: null }
}

// Project workflow management
export async function getProjectWorkflow(projectId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('project_workflows')
    .select(`
      *,
      steps:project_workflow_steps (*)
    `)
    .eq('project_id', projectId)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows
    return { error: error.message, data: null }
  }

  // Sort steps by order_index
  if (data?.steps) {
    data.steps.sort((a: { order_index: number }, b: { order_index: number }) =>
      a.order_index - b.order_index
    )
  }

  return { error: null, data }
}

export async function updateProjectWorkflowStep(stepId: string, status: 'pending' | 'in_progress' | 'completed' | 'skipped') {
  const supabase = await createClient()

  const updateData: Record<string, unknown> = { status }

  if (status === 'completed') {
    updateData.completed_at = new Date().toISOString()
  } else {
    updateData.completed_at = null
  }

  const { error } = await supabase
    .from('project_workflow_steps')
    .update(updateData)
    .eq('id', stepId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}

export async function applyWorkflowToProject(projectId: string, templateId: string) {
  const supabase = await createClient()

  // Get template with steps
  const { data: template } = await supabase
    .from('workflow_templates')
    .select(`
      *,
      steps:workflow_template_steps (*)
    `)
    .eq('id', templateId)
    .single()

  if (!template) {
    return { error: 'Template not found' }
  }

  // Check if project already has a workflow
  const { data: existingWorkflow } = await supabase
    .from('project_workflows')
    .select('id')
    .eq('project_id', projectId)
    .single()

  if (existingWorkflow) {
    // Delete existing workflow and steps
    await supabase
      .from('project_workflows')
      .delete()
      .eq('id', existingWorkflow.id)
  }

  // Create new project workflow
  const { data: workflow, error: workflowError } = await supabase
    .from('project_workflows')
    .insert({
      project_id: projectId,
      template_id: templateId,
      name: template.name,
    })
    .select()
    .single()

  if (workflowError) {
    return { error: workflowError.message }
  }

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

  if (steps.length > 0) {
    const { error: stepsError } = await supabase
      .from('project_workflow_steps')
      .insert(steps)

    if (stepsError) {
      return { error: stepsError.message }
    }
  }

  revalidatePath('/clients')
  return { error: null }
}
