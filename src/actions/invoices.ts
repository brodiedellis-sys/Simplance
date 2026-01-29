'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'

export async function getProjectInvoices(projectId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function getInvoice(invoiceId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('invoices')
    .select(`
      *,
      client:clients (*),
      project:projects (*)
    `)
    .eq('id', invoiceId)
    .eq('freelancer_id', profile.id)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data }
}

export async function createInvoice(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const projectId = formData.get('projectId') as string
  const clientId = formData.get('clientId') as string
  const lineItemsJson = formData.get('lineItems') as string
  const lineItems = JSON.parse(lineItemsJson || '[]')

  // Calculate total
  const amount = lineItems.reduce(
    (sum: number, item: { quantity: number; unit_price: number }) =>
      sum + item.quantity * item.unit_price,
    0
  )

  // Generate invoice number
  const { count } = await supabase
    .from('invoices')
    .select('*', { count: 'exact', head: true })
    .eq('freelancer_id', profile.id)

  const invoiceNumber = `INV-${String((count || 0) + 1).padStart(4, '0')}`

  const invoiceData = {
    project_id: projectId,
    freelancer_id: profile.id,
    client_id: clientId,
    invoice_number: invoiceNumber,
    amount,
    currency: (formData.get('currency') as string) || 'USD',
    status: 'draft' as const,
    due_date: (formData.get('dueDate') as string) || null,
    line_items: lineItems,
    notes: (formData.get('notes') as string) || null,
  }

  const { data: invoice, error } = await supabase
    .from('invoices')
    .insert(invoiceData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null, invoiceId: invoice.id }
}

export async function updateInvoiceStatus(
  invoiceId: string,
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const updateData: Record<string, unknown> = { status }
  if (status === 'paid') {
    updateData.paid_at = new Date().toISOString()
  }

  const { error } = await supabase
    .from('invoices')
    .update(updateData)
    .eq('id', invoiceId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}

export async function deleteInvoice(invoiceId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', invoiceId)
    .eq('freelancer_id', profile.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}

// Generate Paddle payment link for an invoice
export async function generatePaymentLink(invoiceId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const { data: invoice } = await supabase
    .from('invoices')
    .select(`
      *,
      client:clients (email, full_name)
    `)
    .eq('id', invoiceId)
    .eq('freelancer_id', profile.id)
    .single()

  if (!invoice) {
    return { error: 'Invoice not found' }
  }

  // TODO: Implement Paddle API call to create transaction
  // For now, return a placeholder
  const paymentLink = `${process.env.NEXT_PUBLIC_APP_URL}/pay/${invoiceId}`

  return { error: null, paymentLink }
}
