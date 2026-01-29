'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile, getUser } from './auth'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const userData = {
    full_name: formData.get('fullName') as string,
  }

  const { error } = await supabase
    .from('users')
    .update(userData)
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings')
  return { error: null }
}

export async function updateBranding(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const subdomain = (formData.get('subdomain') as string)?.toLowerCase().replace(/[^a-z0-9-]/g, '')

  // Check if subdomain is taken (if changed)
  if (subdomain && subdomain !== profile.subdomain) {
    const { data: existing } = await supabase
      .from('freelancer_profiles')
      .select('id')
      .eq('subdomain', subdomain)
      .neq('id', profile.id)
      .single()

    if (existing) {
      return { error: 'This subdomain is already taken' }
    }
  }

  const profileData = {
    business_name: formData.get('businessName') as string || null,
    brand_color: formData.get('brandColor') as string || '#6366f1',
    subdomain: subdomain || null,
  }

  const { error } = await supabase
    .from('freelancer_profiles')
    .update(profileData)
    .eq('id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/settings')
  return { error: null }
}

export async function uploadLogo(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const file = formData.get('logo') as File
  if (!file || file.size === 0) {
    return { error: 'No file provided' }
  }

  // Validate file type
  if (!file.type.startsWith('image/')) {
    return { error: 'File must be an image' }
  }

  // Validate file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    return { error: 'File must be less than 2MB' }
  }

  const fileExt = file.name.split('.').pop()
  const fileName = `${profile.id}/logo.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from('logos')
    .upload(fileName, file, { upsert: true })

  if (uploadError) {
    return { error: uploadError.message }
  }

  const { data: { publicUrl } } = supabase.storage
    .from('logos')
    .getPublicUrl(fileName)

  // Update profile with logo URL
  const { error: updateError } = await supabase
    .from('freelancer_profiles')
    .update({ logo_url: publicUrl })
    .eq('id', profile.id)

  if (updateError) {
    return { error: updateError.message }
  }

  revalidatePath('/settings')
  return { error: null, logoUrl: publicUrl }
}

export async function setClientPortalPassword(clientId: string, password: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  // In production, hash the password: const hash = await bcrypt.hash(password, 10)
  const { error } = await supabase
    .from('clients')
    .update({ portal_password_hash: password })
    .eq('id', clientId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}
