import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const type = requestUrl.searchParams.get('type')

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  // If this is a password recovery, redirect to password update page
  if (type === 'recovery') {
    return NextResponse.redirect(new URL('/settings/password', requestUrl.origin))
  }

  // Otherwise redirect to dashboard
  return NextResponse.redirect(new URL('/dashboard', requestUrl.origin))
}
