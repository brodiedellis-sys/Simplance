import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = await createClient()

  // Token is the questionnaire_response ID
  const { data: response, error } = await supabase
    .from('questionnaire_responses')
    .select(`
      id,
      submitted_at,
      template:questionnaire_templates (
        id,
        name,
        description,
        questions:questionnaire_questions (*)
      ),
      project:projects (
        id,
        name,
        freelancer_id
      )
    `)
    .eq('id', token)
    .single()

  if (error || !response) {
    return NextResponse.json({ error: 'Questionnaire not found' }, { status: 404 })
  }

  // Check if already submitted
  if (response.submitted_at) {
    return NextResponse.json({ error: 'This questionnaire has already been submitted' }, { status: 400 })
  }

  // Get freelancer branding
  const project = response.project as unknown as { id: string; name: string; freelancer_id: string }
  const { data: freelancer } = await supabase
    .from('freelancer_profiles')
    .select('business_name, brand_color, logo_url')
    .eq('id', project.freelancer_id)
    .single()

  return NextResponse.json({
    template: response.template,
    project,
    freelancer: freelancer || { brand_color: '#6366f1' },
    response_id: response.id,
  })
}
