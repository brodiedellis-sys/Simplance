'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getFreelancerProfile } from './auth'

export async function getProjectFiles(projectId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated', data: null }
  }

  const { data, error } = await supabase
    .from('files')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  // Group by folder
  const grouped: Record<string, typeof data> = { 'Root': [] }
  data.forEach((file) => {
    const folder = file.folder || 'Root'
    if (!grouped[folder]) grouped[folder] = []
    grouped[folder].push(file)
  })

  return { error: null, data: grouped }
}

export async function uploadFile(formData: FormData) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  const projectId = formData.get('projectId') as string
  const file = formData.get('file') as File
  const folder = formData.get('folder') as string | null

  if (!file || file.size === 0) {
    return { error: 'No file provided' }
  }

  // Validate file size (max 50MB)
  if (file.size > 50 * 1024 * 1024) {
    return { error: 'File must be less than 50MB' }
  }

  const fileExt = file.name.split('.').pop()
  const fileName = `${projectId}/${Date.now()}-${file.name}`

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from('project-files')
    .upload(fileName, file)

  if (uploadError) {
    return { error: uploadError.message }
  }

  const { data: { publicUrl } } = supabase.storage
    .from('project-files')
    .getPublicUrl(fileName)

  // Create file record
  const fileData = {
    project_id: projectId,
    uploaded_by: profile.user_id,
    uploaded_by_type: 'freelancer' as const,
    file_name: file.name,
    file_url: publicUrl,
    file_size: file.size,
    mime_type: file.type,
    folder: folder || null,
  }

  const { error: dbError } = await supabase.from('files').insert(fileData)

  if (dbError) {
    return { error: dbError.message }
  }

  revalidatePath('/clients')
  return { error: null, fileUrl: publicUrl }
}

export async function deleteFile(fileId: string) {
  const supabase = await createClient()
  const profile = await getFreelancerProfile()

  if (!profile) {
    return { error: 'Not authenticated' }
  }

  // Get file info first
  const { data: file } = await supabase
    .from('files')
    .select('file_url, project_id')
    .eq('id', fileId)
    .single()

  if (!file) {
    return { error: 'File not found' }
  }

  // Extract storage path from URL
  const urlParts = file.file_url.split('/project-files/')
  if (urlParts.length > 1) {
    const storagePath = urlParts[1]
    await supabase.storage.from('project-files').remove([storagePath])
  }

  // Delete database record
  const { error } = await supabase.from('files').delete().eq('id', fileId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/clients')
  return { error: null }
}

export async function createFolder(projectId: string, folderName: string) {
  // Folders are virtual - they're just a property on files
  // This is a placeholder for future folder management features
  return { error: null }
}
