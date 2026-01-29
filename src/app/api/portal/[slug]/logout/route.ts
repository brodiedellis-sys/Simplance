import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const cookieStore = await cookies()

  cookieStore.delete(`portal_${slug}_token`)

  return NextResponse.json({ success: true })
}
