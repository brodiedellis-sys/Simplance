'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createWorkflowTemplate, addWorkflowStep } from '@/actions/workflows'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { ArrowLeft, Plus, GripVertical, Trash2, Users } from 'lucide-react'

interface Step {
  id: string
  title: string
  description: string
  requires_client_action: boolean
}

export default function NewWorkflowPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [steps, setSteps] = useState<Step[]>([
    { id: '1', title: '', description: '', requires_client_action: false }
  ])

  function addStep() {
    setSteps([
      ...steps,
      { id: Date.now().toString(), title: '', description: '', requires_client_action: false }
    ])
  }

  function removeStep(id: string) {
    if (steps.length > 1) {
      setSteps(steps.filter(s => s.id !== id))
    }
  }

  function updateStep(id: string, field: keyof Step, value: string | boolean) {
    setSteps(steps.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    // Validate steps
    const validSteps = steps.filter(s => s.title.trim())
    if (validSteps.length === 0) {
      toast.error('Add at least one step with a title')
      setLoading(false)
      return
    }

    // Create template
    const result = await createWorkflowTemplate(formData)

    if (result.error) {
      toast.error(result.error)
      setLoading(false)
      return
    }

    // Add steps
    for (let i = 0; i < validSteps.length; i++) {
      const step = validSteps[i]
      await addWorkflowStep(result.templateId!, {
        title: step.title,
        description: step.description || undefined,
        order_index: i,
        requires_client_action: step.requires_client_action,
      })
    }

    toast.success('Workflow template created')
    router.push('/workflows')
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link
        href="/workflows"
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to Workflows
      </Link>

      <form onSubmit={handleSubmit}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create Workflow Template</CardTitle>
            <CardDescription>
              Define a reusable checklist for your client projects
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Template Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Standard Client Onboarding"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Briefly describe when to use this workflow..."
                rows={2}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="isDefault" name="isDefault" value="true" />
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
              Add steps in the order they should be completed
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
                      placeholder="Step title, e.g., Send Contract"
                      value={step.title}
                      onChange={(e) => updateStep(step.id, 'title', e.target.value)}
                      className="flex-1"
                    />
                  </div>

                  <Input
                    placeholder="Optional description..."
                    value={step.description}
                    onChange={(e) => updateStep(step.id, 'description', e.target.value)}
                    className="text-sm"
                  />

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`client-${step.id}`}
                      checked={step.requires_client_action}
                      onCheckedChange={(checked) =>
                        updateStep(step.id, 'requires_client_action', !!checked)
                      }
                    />
                    <Label htmlFor={`client-${step.id}`} className="text-sm font-normal flex items-center gap-1">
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
                  disabled={steps.length === 1}
                  className="text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={addStep}
              className="w-full"
            >
              <Plus className="mr-2 w-4 h-4" />
              Add Step
            </Button>
          </CardContent>
        </Card>

        <div className="flex gap-3 mt-6">
          <Button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Template'}
          </Button>
          <Link href="/workflows">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
