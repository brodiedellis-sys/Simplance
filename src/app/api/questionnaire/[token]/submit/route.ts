import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { generateProjectBrief } from '@/lib/ai/openrouter'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const { answers } = await request.json()
  const supabase = await createClient()

  // Get the response record
  const { data: response, error } = await supabase
    .from('questionnaire_responses')
    .select(`
      id,
      project_id,
      submitted_at,
      template:questionnaire_templates (
        questions:questionnaire_questions (id, question_text)
      )
    `)
    .eq('id', token)
    .single()

  if (error || !response) {
    return NextResponse.json({ error: 'Questionnaire not found' }, { status: 404 })
  }

  if (response.submitted_at) {
    return NextResponse.json({ error: 'Already submitted' }, { status: 400 })
  }

  // Save answers
  const answerRecords = Object.entries(answers).map(([questionId, answerValue]) => ({
    response_id: token,
    question_id: questionId,
    answer_text: Array.isArray(answerValue) ? answerValue.join(', ') : answerValue,
  }))

  const { error: insertError } = await supabase
    .from('questionnaire_answers')
    .insert(answerRecords)

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  // Mark as submitted
  await supabase
    .from('questionnaire_responses')
    .update({ submitted_at: new Date().toISOString() })
    .eq('id', token)

  // Generate AI brief
  try {
    const template = response.template as unknown as { questions: { id: string; question_text: string }[] } | null
    const questions = template?.questions || []
    const qaData = questions.map((q) => ({
      question: q.question_text,
      answer: answers[q.id] || '',
    }))

    const brief = await generateProjectBrief(qaData)

    // Update project with brief
    await supabase
      .from('projects')
      .update({ ai_brief: brief })
      .eq('id', response.project_id)
  } catch (err) {
    console.error('Failed to generate AI brief:', err)
    // Don't fail the submission if AI fails
  }

  return NextResponse.json({ success: true })
}
