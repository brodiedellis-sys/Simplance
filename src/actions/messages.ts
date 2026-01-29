'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'
import { generateMessageSuggestion } from '@/lib/ai/openrouter'

export async function getProjectMessages(projectId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) {
    return { error: error.message, data: null }
  }

  // Group into threads
  const threads: Record<string, typeof data> = {}
  const rootMessages = data.filter((m) => !m.parent_id)

  rootMessages.forEach((msg) => {
    threads[msg.id] = [msg, ...data.filter((m) => m.parent_id === msg.id)]
  })

  return { error: null, data: threads }
}

export async function sendMessage(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const projectId = formData.get('projectId') as string
  const content = formData.get('content') as string
  const subject = formData.get('subject') as string | null
  const parentId = formData.get('parentId') as string | null

  if (!content?.trim()) {
    return { error: 'Message content is required' }
  }

  const messageData = {
    project_id: projectId,
    sender_id: profile.user_id,
    sender_type: 'freelancer' as const,
    subject: subject || null,
    content: content.trim(),
    parent_id: parentId || null,
    status: 'unread' as const,
  }

  const { error } = await supabase.from('messages').insert(messageData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}

export async function markMessageRead(messageId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('messages')
    .update({ status: 'read' })
    .eq('id', messageId)

  if (error) {
    return { error: error.message }
  }

  return { error: null }
}

export async function getAISuggestedReply(messageId: string) {
  const supabase = await createClient()

  // Get the message
  const { data: message } = await supabase
    .from('messages')
    .select(`
      *,
      project:projects (name, description)
    `)
    .eq('id', messageId)
    .single()

  if (!message) {
    return { error: 'Message not found', suggestion: null }
  }

  // Check if we already have a cached suggestion
  if (message.ai_suggested_reply) {
    return { error: null, suggestion: message.ai_suggested_reply }
  }

  try {
    const projectContext = message.project
      ? `Project: ${message.project.name}. ${message.project.description || ''}`
      : undefined

    const suggestion = await generateMessageSuggestion(message.content, projectContext)

    // Cache the suggestion
    await supabase
      .from('messages')
      .update({ ai_suggested_reply: suggestion })
      .eq('id', messageId)

    return { error: null, suggestion }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to generate suggestion', suggestion: null }
  }
}
