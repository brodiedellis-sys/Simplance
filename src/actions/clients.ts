'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'

export async function getClients() {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('freelancer_id', profile.id)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function getClient(clientId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('clients')
    .select(`
      *,
      projects (
        id,
        name,
        status,
        created_at
      )
    `)
    .eq('id', clientId)
    .eq('freelancer_id', profile.id)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function createClient(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const clientData = {
    freelancer_id: profile.id,
    email: formData.get('email') as string,
    full_name: formData.get('fullName') as string,
    company_name: formData.get('companyName') as string || null,
    phone: formData.get('phone') as string || null,
    notes: formData.get('notes') as string || null,
  }

  const { error } = await supabase.from('clients').insert(clientData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}

export async function updateClient(clientId: string, formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const clientData = {
    email: formData.get('email') as string,
    full_name: formData.get('fullName') as string,
    company_name: formData.get('companyName') as string || null,
    phone: formData.get('phone') as string || null,
    notes: formData.get('notes') as string || null,
  }

  const { error } = await supabase
    .from('clients')
    .update(clientData)
    .eq('id', clientId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  revalidatePath(`/clients/${clientId}`)
  return { error: null }
}

export async function deleteClient(clientId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', clientId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}
