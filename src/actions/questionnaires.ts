'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'
import { generateProjectBrief } from '@/lib/ai/openrouter'

export async function getQuestionnaireTemplates() {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('questionnaire_templates')
    .select(`
      *,
      questions:questionnaire_questions (*)
    `)
    .eq('freelancer_id', profile.id)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function getQuestionnaireTemplate(templateId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('questionnaire_templates')
    .select(`
      *,
      questions:questionnaire_questions (*)
    `)
    .eq('id', templateId)
    .eq('freelancer_id', profile.id)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  // Sort questions by order_index
  if (data?.questions) {
    data.questions.sort((a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index)
  }

  return { error: null, data }
}

export async function createQuestionnaireTemplate(formData: FormData) {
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
      .from('questionnaire_templates')
      .update({ is_default: false })
      .eq('freelancer_id', profile.id)
  }

  const { data: template, error } = await supabase
    .from('questionnaire_templates')
    .insert(templateData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/questionnaires')
  return { error: null, templateId: template.id }
}

export async function updateQuestionnaireTemplate(templateId: string, formData: FormData) {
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
      .from('questionnaire_templates')
      .update({ is_default: false })
      .eq('freelancer_id', profile.id)
      .neq('id', templateId)
  }

  const { error } = await supabase
    .from('questionnaire_templates')
    .update(templateData)
    .eq('id', templateId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/questionnaires')
  return { error: null }
}

export async function deleteQuestionnaireTemplate(templateId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('questionnaire_templates')
    .delete()
    .eq('id', templateId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/questionnaires')
  return { error: null }
}

// Question management
export async function addQuestion(templateId: string, questionData: {
  question_text: string
  question_type: string
  options?: string[]
  is_required: boolean
  order_index: number
}) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('questionnaire_questions')
    .insert({
      template_id: templateId,
      ...questionData,
      options: questionData.options ? questionData.options : null,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/questionnaires')
  return { error: null, question: data }
}

export async function updateQuestion(questionId: string, questionData: {
  question_text?: string
  question_type?: string
  options?: string[] | null
  is_required?: boolean
  order_index?: number
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('questionnaire_questions')
    .update(questionData)
    .eq('id', questionId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/questionnaires')
  return { error: null }
}

export async function deleteQuestion(questionId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('questionnaire_questions')
    .delete()
    .eq('id', questionId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings/questionnaires')
  return { error: null }
}

export async function reorderQuestions(questions: { id: string; order_index: number }[]) {
  const supabase = await createClient()

  const updates = questions.map((q) =>
    supabase
      .from('questionnaire_questions')
      .update({ order_index: q.order_index })
      .eq('id', q.id)
  )

  await Promise.all(updates)
  revalidatePath('/settings/questionnaires')
  return { error: null }
}

// Questionnaire responses
export async function getQuestionnaireResponse(responseId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('questionnaire_responses')
    .select(`
      *,
      answers:questionnaire_answers (
        *,
        question:questionnaire_questions (*)
      ),
      template:questionnaire_templates (*)
    `)
    .eq('id', responseId)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function generateBriefFromResponse(responseId: string) {
  const supabase = await createClient()

  // Get the response with answers
  const { data: response } = await supabase
    .from('questionnaire_responses')
    .select(`
      *,
      answers:questionnaire_answers (
        answer_text,
        question:questionnaire_questions (question_text)
      )
    `)
    .eq('id', responseId)
    .single()

  if (!response) {
    return { error: 'Response not found' }
  }

  // Format for AI
  const qaData = response.answers.map((a: {
    question: { question_text: string }
    answer_text: string
  }) => ({
    question: a.question.question_text,
    answer: a.answer_text || '',
  }))

  try {
    const brief = await generateProjectBrief(qaData)

    // Update project with AI brief
    await supabase
      .from('projects')
      .update({ ai_brief: brief })
      .eq('id', response.project_id)

    revalidatePath('/clients')
    return { error: null, brief }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to generate brief' }
  }
}
