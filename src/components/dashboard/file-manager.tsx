'use client'

import { useState, useRef } from 'react'
import { uploadFile, deleteFile } from '@/actions/files'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  Upload,
  File,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  Trash2,
  Download,
  Loader2,
  Folder,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface FileItem {
  id: string
  file_name: string
  file_url: string
  file_size: number
  mime_type: string
  folder: string | null
  uploaded_by_type: 'freelancer' | 'client'
  created_at: string
}

interface FileManagerProps {
  projectId: string
  files: Record<string, FileItem[]>
  onFileChange?: () => void
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return FileImage
  if (mimeType.startsWith('video/')) return FileVideo
  if (mimeType.startsWith('audio/')) return FileAudio
  if (mimeType.includes('pdf') || mimeType.includes('document')) return FileText
  return File
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileManager({ projectId, files, onFileChange }: FileManagerProps) {
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)

    const formData = new FormData()
    formData.set('projectId', projectId)
    formData.set('file', file)

    const result = await uploadFile(formData)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('File uploaded')
      onFileChange?.()
    }

    setUploading(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleDelete(fileId: string) {
    setDeleting(fileId)

    const result = await deleteFile(fileId)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('File deleted')
      onFileChange?.()
    }

    setDeleting(null)
  }

  const allFiles = Object.values(files).flat()

  return (
    <div className="space-y-6">
      {/* Upload Button */}
      <div className="flex items-center gap-4">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleUpload}
          className="hidden"
          id="file-upload"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 className="mr-2 w-4 h-4 animate-spin" />
          ) : (
            <Upload className="mr-2 w-4 h-4" />
          )}
          Upload File
        </Button>
        <span className="text-sm text-slate-500">Max 50MB per file</span>
      </div>

      {/* Files List */}
      {allFiles.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <File className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="text-slate-500">No files uploaded yet</p>
          <p className="text-sm text-slate-400">
            Drag and drop or click upload to add files
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(files).map(([folder, folderFiles]) => (
            <div key={folder}>
              {folder !== 'Root' && (
                <div className="flex items-center gap-2 mb-2 text-sm font-medium text-slate-700">
                  <Folder className="w-4 h-4" />
                  {folder}
                </div>
              )}
              <div className="grid gap-2">
                {folderFiles.map((file) => {
                  const FileIcon = getFileIcon(file.mime_type)

                  return (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-slate-50"
                    >
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                        <FileIcon className="w-5 h-5 text-slate-600" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 truncate">
                          {file.file_name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {formatFileSize(file.file_size)} •{' '}
                          {formatDistanceToNow(new Date(file.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={file.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                        >
                          <Button variant="ghost" size="icon">
                            <Download className="w-4 h-4" />
                          </Button>
                        </a>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete File?</DialogTitle>
                              <DialogDescription>
                                This will permanently delete &quot;{file.file_name}&quot;.
                                This action cannot be undone.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <Button variant="outline">Cancel</Button>
                              <Button
                                variant="destructive"
                                onClick={() => handleDelete(file.id)}
                                disabled={deleting === file.id}
                              >
                                {deleting === file.id ? 'Deleting...' : 'Delete'}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
