'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createProject } from '@/actions/projects'
import { getWorkflowTemplates } from '@/actions/workflows'
import { getQuestionnaireTemplates } from '@/actions/questionnaires'
import { getClient } from '@/actions/clients'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { ArrowLeft, Loader2, GitBranch, FileQuestion } from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string }>
}

interface Template {
  id: string
  name: string
  is_default: boolean
}

export default function NewProjectPage({ params }: PageProps) {
  const { id: clientId } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [client, setClient] = useState<{ full_name: string } | null>(null)
  const [workflowTemplates, setWorkflowTemplates] = useState<Template[]>([])
  const [questionnaireTemplates, setQuestionnaireTemplates] = useState<Template[]>([])
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>('')
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<string>('')

  useEffect(() => {
    async function load() {
      const [clientResult, workflowsResult, questionnairesResult] = await Promise.all([
        getClient(clientId),
        getWorkflowTemplates(),
        getQuestionnaireTemplates(),
      ])

      if (clientResult.error || !clientResult.data) {
        toast.error('Client not found')
        router.push('/clients')
        return
      }

      setClient(clientResult.data)
      setWorkflowTemplates(workflowsResult.data || [])
      setQuestionnaireTemplates(questionnairesResult.data || [])

      // Auto-select defaults
      const defaultWorkflow = workflowsResult.data?.find((t) => t.is_default)
      const defaultQuestionnaire = questionnairesResult.data?.find((t) => t.is_default)
      if (defaultWorkflow) setSelectedWorkflow(defaultWorkflow.id)
      if (defaultQuestionnaire) setSelectedQuestionnaire(defaultQuestionnaire.id)

      setLoading(false)
    }
    load()
  }, [clientId, router])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)

    const formData = new FormData(e.currentTarget)
    formData.set('clientId', clientId)
    if (selectedWorkflow) {
      formData.set('workflowTemplateId', selectedWorkflow)
    }

    const result = await createProject(formData)

    if (result.error) {
      toast.error(result.error)
      setSubmitting(false)
      return
    }

    toast.success('Project created')
    router.push(`/clients/${clientId}`)
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link
        href={`/clients/${clientId}`}
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to {client?.full_name}
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New Project</CardTitle>
          <CardDescription>
            Create a new project for {client?.full_name}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Project Details */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g., Website Redesign"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Brief description of the project..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input id="startDate" name="startDate" type="date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input id="endDate" name="endDate" type="date" />
                </div>
              </div>
            </div>

            {/* Workflow Template */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <GitBranch className="w-4 h-4" />
                Workflow Template
              </Label>
              <Select value={selectedWorkflow} onValueChange={setSelectedWorkflow}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a workflow (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No workflow</SelectItem>
                  {workflowTemplates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name} {template.is_default && '(Default)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                The workflow checklist will be applied to track project progress
              </p>
              {workflowTemplates.length === 0 && (
                <Link
                  href="/workflows/new"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Create your first workflow template
                </Link>
              )}
            </div>

            {/* Questionnaire Template */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FileQuestion className="w-4 h-4" />
                Questionnaire Template
              </Label>
              <Select
                value={selectedQuestionnaire}
                onValueChange={setSelectedQuestionnaire}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a questionnaire (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No questionnaire</SelectItem>
                  {questionnaireTemplates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name} {template.is_default && '(Default)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Send an intake form to collect project requirements from the client
              </p>
              {questionnaireTemplates.length === 0 && (
                <Link
                  href="/settings/questionnaires/new"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Create your first questionnaire
                </Link>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Project'}
              </Button>
              <Link href={`/clients/${clientId}`}>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
