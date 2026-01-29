import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const { email, password } = await request.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 })
  }

  const supabase = await createClient()

  // Find freelancer by subdomain
  const { data: profile } = await supabase
    .from('freelancer_profiles')
    .select('id')
    .eq('subdomain', slug)
    .single()

  if (!profile) {
    return NextResponse.json({ error: 'Portal not found' }, { status: 404 })
  }

  // Find client by email and verify password
  const { data: client } = await supabase
    .from('clients')
    .select('id, portal_password_hash')
    .eq('freelancer_id', profile.id)
    .eq('email', email.toLowerCase())
    .single()

  if (!client) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }

  // For MVP, we'll use a simple password comparison
  // In production, use bcrypt: await bcrypt.compare(password, client.portal_password_hash)
  if (client.portal_password_hash !== password) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }

  // Set client session cookie
  const cookieStore = await cookies()
  cookieStore.set(`portal_${slug}_token`, client.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })

  return NextResponse.json({ success: true })
}
