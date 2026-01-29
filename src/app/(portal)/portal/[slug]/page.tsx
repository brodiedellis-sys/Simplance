import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PortalLogin } from '@/components/portal/portal-login'
import { PortalDashboard } from '@/components/portal/portal-dashboard'
import { cookies } from 'next/headers'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ClientPortalPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  // Find freelancer by subdomain
  const { data: profile } = await supabase
    .from('freelancer_profiles')
    .select(`
      *,
      user:users (full_name, email)
    `)
    .eq('subdomain', slug)
    .single()

  if (!profile) {
    notFound()
  }

  // Check if client is authenticated via cookie
  const cookieStore = await cookies()
  const clientToken = cookieStore.get(`portal_${slug}_token`)?.value

  if (!clientToken) {
    return (
      <PortalLogin
        freelancerName={profile.business_name || profile.user?.full_name || 'Freelancer'}
        logoUrl={profile.logo_url}
        brandColor={profile.brand_color}
        slug={slug}
      />
    )
  }

  // Verify client token and get client data
  const { data: client } = await supabase
    .from('clients')
    .select(`
      *,
      projects (
        *,
        workflow:project_workflows (
          *,
          steps:project_workflow_steps (*)
        )
      )
    `)
    .eq('freelancer_id', profile.id)
    .eq('id', clientToken)
    .single()

  if (!client) {
    return (
      <PortalLogin
        freelancerName={profile.business_name || profile.user?.full_name || 'Freelancer'}
        logoUrl={profile.logo_url}
        brandColor={profile.brand_color}
        slug={slug}
        error="Session expired. Please log in again."
      />
    )
  }

  return (
    <PortalDashboard
      client={client}
      freelancerName={profile.business_name || profile.user?.full_name || 'Freelancer'}
      logoUrl={profile.logo_url}
      brandColor={profile.brand_color}
      slug={slug}
    />
  )
}
