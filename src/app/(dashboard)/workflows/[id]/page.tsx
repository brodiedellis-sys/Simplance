'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  getWorkflowTemplate,
  updateWorkflowTemplate,
  deleteWorkflowTemplate,
  addWorkflowStep,
  updateWorkflowStep,
  deleteWorkflowStep,
} from '@/actions/workflows'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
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
import { ArrowLeft, Plus, GripVertical, Trash2, Users, Save, Loader2 } from 'lucide-react'

interface Step {
  id: string
  title: string
  description: string | null
  order_index: number
  requires_client_action: boolean
  isNew?: boolean
  isModified?: boolean
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function EditWorkflowPage({ params }: PageProps) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [template, setTemplate] = useState<{
    id: string
    name: string
    description: string | null
    is_default: boolean
  } | null>(null)
  const [steps, setSteps] = useState<Step[]>([])
  const [deletedStepIds, setDeletedStepIds] = useState<string[]>([])

  useEffect(() => {
    async function load() {
      const { data, error } = await getWorkflowTemplate(id)
      if (error || !data) {
        toast.error('Failed to load template')
        router.push('/workflows')
        return
      }
      setTemplate({
        id: data.id,
        name: data.name,
        description: data.description,
        is_default: data.is_default,
      })
      setSteps(data.steps || [])
      setLoading(false)
    }
    load()
  }, [id, router])

  function addStep() {
    setSteps([
      ...steps,
      {
        id: `new-${Date.now()}`,
        title: '',
        description: null,
        order_index: steps.length,
        requires_client_action: false,
        isNew: true,
      },
    ])
  }

  function removeStep(stepId: string) {
    if (!stepId.startsWith('new-')) {
      setDeletedStepIds([...deletedStepIds, stepId])
    }
    setSteps(steps.filter((s) => s.id !== stepId))
  }

  function updateStepLocal(stepId: string, field: keyof Step, value: string | boolean | null) {
    setSteps(
      steps.map((s) =>
        s.id === stepId ? { ...s, [field]: value, isModified: !s.isNew } : s
      )
    )
  }

  async function handleSave() {
    if (!template) return
    setSaving(true)

    try {
      // Update template
      const formData = new FormData()
      formData.set('name', template.name)
      formData.set('description', template.description || '')
      formData.set('isDefault', template.is_default ? 'true' : 'false')

      const templateResult = await updateWorkflowTemplate(id, formData)
      if (templateResult.error) {
        toast.error(templateResult.error)
        setSaving(false)
        return
      }

      // Delete removed steps
      for (const stepId of deletedStepIds) {
        await deleteWorkflowStep(stepId)
      }

      // Update/create steps
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i]
        if (!step.title.trim()) continue

        if (step.isNew) {
          await addWorkflowStep(id, {
            title: step.title,
            description: step.description || undefined,
            order_index: i,
            requires_client_action: step.requires_client_action,
          })
        } else if (step.isModified || step.order_index !== i) {
          await updateWorkflowStep(step.id, {
            title: step.title,
            description: step.description || undefined,
            order_index: i,
            requires_client_action: step.requires_client_action,
          })
        }
      }

      toast.success('Template saved')
      router.push('/workflows')
    } catch {
      toast.error('Failed to save template')
    }

    setSaving(false)
  }

  async function handleDelete() {
    setDeleting(true)
    const result = await deleteWorkflowTemplate(id)
    if (result.error) {
      toast.error(result.error)
      setDeleting(false)
      return
    }
    toast.success('Template deleted')
    router.push('/workflows')
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!template) return null

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link
        href="/workflows"
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to Workflows
      </Link>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Edit Workflow Template</CardTitle>
              <CardDescription>
                Modify your workflow steps and settings
              </CardDescription>
            </div>
            {template.is_default && <Badge variant="secondary">Default</Badge>}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Template Name *</Label>
            <Input
              id="name"
              value={template.name}
              onChange={(e) => setTemplate({ ...template, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={template.description || ''}
              onChange={(e) => setTemplate({ ...template, description: e.target.value })}
              rows={2}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isDefault"
              checked={template.is_default}
              onCheckedChange={(checked) =>
                setTemplate({ ...template, is_default: !!checked })
              }
            />
            <Label htmlFor="isDefault" className="text-sm font-normal">
              Set as default template for new projects
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Workflow Steps</CardTitle>
          <CardDescription>
            Drag to reorder, or add/remove steps
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="flex gap-3 p-4 border rounded-lg bg-slate-50"
            >
              <div className="flex items-center text-slate-400 cursor-grab">
                <GripVertical className="w-5 h-5" />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full text-sm font-medium">
                    {index + 1}
                  </span>
                  <Input
                    placeholder="Step title"
                    value={step.title}
                    onChange={(e) => updateStepLocal(step.id, 'title', e.target.value)}
                    className="flex-1"
                  />
                </div>

                <Input
                  placeholder="Optional description..."
                  value={step.description || ''}
                  onChange={(e) => updateStepLocal(step.id, 'description', e.target.value)}
                  className="text-sm"
                />

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`client-${step.id}`}
                    checked={step.requires_client_action}
                    onCheckedChange={(checked) =>
                      updateStepLocal(step.id, 'requires_client_action', !!checked)
                    }
                  />
                  <Label
                    htmlFor={`client-${step.id}`}
                    className="text-sm font-normal flex items-center gap-1"
                  >
                    <Users className="w-3 h-3" />
                    Requires client action
                  </Label>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeStep(step.id)}
                className="text-slate-400 hover:text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}

          <Button type="button" variant="outline" onClick={addStep} className="w-full">
            <Plus className="mr-2 w-4 h-4" />
            Add Step
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between mt-6">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="text-red-600 hover:text-red-700">
              <Trash2 className="mr-2 w-4 h-4" />
              Delete Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Template?</DialogTitle>
              <DialogDescription>
                This will permanently delete this workflow template. Projects already
                using this template won&apos;t be affected.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline">Cancel</Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="flex gap-3">
          <Link href="/workflows">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 w-4 h-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
