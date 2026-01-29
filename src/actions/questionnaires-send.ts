'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'

export async function sendQuestionnaireToClient(
  projectId: string,
  templateId: string
) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  // Get the project and client
  const { data: project } = await supabase
    .from('projects')
    .select('*, client:clients (*)')
    .eq('id', projectId)
    .eq('freelancer_id', profile.id)
    .single()

  if (!project) {
    return { error: 'Project not found' }
  }

  // Check if there's already a pending response
  const { data: existingResponse } = await supabase
    .from('questionnaire_responses')
    .select('id')
    .eq('project_id', projectId)
    .eq('template_id', templateId)
    .is('submitted_at', null)
    .single()

  if (existingResponse) {
    return {
      error: null,
      responseId: existingResponse.id,
      link: `${process.env.NEXT_PUBLIC_APP_URL}/questionnaire/${existingResponse.id}`,
    }
  }

  // Create response record
  const { data: response, error } = await supabase
    .from('questionnaire_responses')
    .insert({
      project_id: projectId,
      client_id: project.client_id,
      template_id: templateId,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  const link = `${process.env.NEXT_PUBLIC_APP_URL}/questionnaire/${response.id}`

  revalidatePath('/clients')
  return { error: null, responseId: response.id, link }
}

export async function getProjectQuestionnaireStatus(projectId: string) {
  const supabase = await createClient()

  const { data: responses } = await supabase
    .from('questionnaire_responses')
    .select(`
      id,
      submitted_at,
      template:questionnaire_templates (name)
    `)
    .eq('project_id', projectId)

  return { data: responses || [] }
}
