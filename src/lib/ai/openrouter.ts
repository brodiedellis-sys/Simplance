import { createClient } from '@/lib/supabase/server'

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'

interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface AIResponse {
  content: string
  cached: boolean
}

// Generate a cache key from input
function generateCacheKey(messages: AIMessage[], model: string): string {
  const input = JSON.stringify({ messages, model })
  // Simple hash function for cache key
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return `ai_cache_${Math.abs(hash)}`
}

// Check cache for existing response
async function checkCache(cacheKey: string): Promise<string | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('ai_cache')
    .select('output_text')
    .eq('cache_key', cacheKey)
    .gt('expires_at', new Date().toISOString())
    .single()

  return data?.output_text || null
}

// Store response in cache
async function storeCache(
  cacheKey: string,
  inputText: string,
  outputText: string,
  model: string
): Promise<void> {
  const supabase = await createClient()
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 24) // Cache for 24 hours

  await supabase.from('ai_cache').upsert({
    cache_key: cacheKey,
    input_text: inputText,
    output_text: outputText,
    model_used: model,
    expires_at: expiresAt.toISOString(),
  })
}

export async function generateAIResponse(
  messages: AIMessage[],
  options: {
    useCache?: boolean
    maxTokens?: number
  } = {}
): Promise<AIResponse> {
  const { useCache = true, maxTokens = 1000 } = options
  const model = process.env.AI_MODEL || 'google/gemini-flash-1.5'

  // Check cache first
  if (useCache) {
    const cacheKey = generateCacheKey(messages, model)
    const cached = await checkCache(cacheKey)
    if (cached) {
      return { content: cached, cached: true }
    }
  }

  // Call OpenRouter API
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Simplance',
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`AI API error: ${error}`)
  }

  const data = await response.json()
  const content = data.choices[0]?.message?.content || ''

  // Store in cache
  if (useCache) {
    const cacheKey = generateCacheKey(messages, model)
    await storeCache(cacheKey, JSON.stringify(messages), content, model)
  }

  return { content, cached: false }
}

// Specialized function for generating project briefs from questionnaire responses
export async function generateProjectBrief(
  questionnaireData: { question: string; answer: string }[]
): Promise<string> {
  const formattedResponses = questionnaireData
    .map((q) => `Q: ${q.question}\nA: ${q.answer}`)
    .join('\n\n')

  const messages: AIMessage[] = [
    {
      role: 'system',
      content: `You are a professional project manager. Summarize onboarding responses into a clear, actionable project brief with these sections:
- **Project Overview**: 1-2 sentence summary
- **Scope**: Bullet points of what's included
- **Deliverables**: Specific outputs expected
- **Timeline**: Key milestones or deadlines mentioned
- **Notes**: Any important constraints or preferences

Keep it concise and professional. Use markdown formatting.`,
    },
    {
      role: 'user',
      content: `Generate a project brief from these questionnaire responses:\n\n${formattedResponses}`,
    },
  ]

  const response = await generateAIResponse(messages, { maxTokens: 1500 })
  return response.content
}

// Generate suggested reply for client messages
export async function generateMessageSuggestion(
  messageContent: string,
  projectContext?: string
): Promise<string> {
  const messages: AIMessage[] = [
    {
      role: 'system',
      content: `You are a professional freelancer assistant. Generate a brief, helpful reply suggestion for a client message. Keep it friendly but professional. ${projectContext ? `Project context: ${projectContext}` : ''}`,
    },
    {
      role: 'user',
      content: `Suggest a reply for this client message:\n\n"${messageContent}"`,
    },
  ]

  const response = await generateAIResponse(messages, { maxTokens: 500 })
  return response.content
}
