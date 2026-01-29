'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  getQuestionnaireTemplate,
  updateQuestionnaireTemplate,
  deleteQuestionnaireTemplate,
  addQuestion,
  updateQuestion,
  deleteQuestion,
} from '@/actions/questionnaires'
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
import { QuestionBuilder, type Question } from '@/components/forms/question-builder'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Save, Loader2 } from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string }>
}

export default function EditQuestionnairePage({ params }: PageProps) {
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
  const [questions, setQuestions] = useState<Question[]>([])
  const [deletedQuestionIds, setDeletedQuestionIds] = useState<string[]>([])

  useEffect(() => {
    async function load() {
      const { data, error } = await getQuestionnaireTemplate(id)
      if (error || !data) {
        toast.error('Failed to load template')
        router.push('/settings/questionnaires')
        return
      }
      setTemplate({
        id: data.id,
        name: data.name,
        description: data.description,
        is_default: data.is_default,
      })
      setQuestions(
        data.questions?.map((q: Question) => ({
          ...q,
          options: q.options || null,
        })) || []
      )
      setLoading(false)
    }
    load()
  }, [id, router])

  function addNewQuestion() {
    setQuestions([
      ...questions,
      {
        id: `new-${Date.now()}`,
        question_text: '',
        question_type: 'text',
        options: null,
        is_required: false,
        order_index: questions.length,
        isNew: true,
      },
    ])
  }

  function updateQuestionLocal(questionId: string, field: keyof Question, value: unknown) {
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, [field]: value, isModified: !q.isNew } : q
      )
    )
  }

  function removeQuestion(questionId: string) {
    if (!questionId.startsWith('new-')) {
      setDeletedQuestionIds([...deletedQuestionIds, questionId])
    }
    setQuestions(questions.filter((q) => q.id !== questionId))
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

      const templateResult = await updateQuestionnaireTemplate(id, formData)
      if (templateResult.error) {
        toast.error(templateResult.error)
        setSaving(false)
        return
      }

      // Delete removed questions
      for (const questionId of deletedQuestionIds) {
        await deleteQuestion(questionId)
      }

      // Update/create questions
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i]
        if (!q.question_text.trim()) continue

        const cleanOptions = q.options?.filter((o) => o.trim()) || null

        if (q.isNew) {
          await addQuestion(id, {
            question_text: q.question_text,
            question_type: q.question_type,
            options: cleanOptions || undefined,
            is_required: q.is_required,
            order_index: i,
          })
        } else if (q.isModified || q.order_index !== i) {
          await updateQuestion(q.id, {
            question_text: q.question_text,
            question_type: q.question_type,
            options: cleanOptions,
            is_required: q.is_required,
            order_index: i,
          })
        }
      }

      toast.success('Template saved')
      router.push('/settings/questionnaires')
    } catch {
      toast.error('Failed to save template')
    }

    setSaving(false)
  }

  async function handleDelete() {
    setDeleting(true)
    const result = await deleteQuestionnaireTemplate(id)
    if (result.error) {
      toast.error(result.error)
      setDeleting(false)
      return
    }
    toast.success('Template deleted')
    router.push('/settings/questionnaires')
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
        href="/settings/questionnaires"
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to Questionnaires
      </Link>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Edit Questionnaire Template</CardTitle>
              <CardDescription>
                Modify questions and settings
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
              Set as default questionnaire for new projects
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Questions</CardTitle>
          <CardDescription>
            Add, edit, or remove questions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {questions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No questions yet. Add your first question below.
            </div>
          ) : (
            questions.map((question, index) => (
              <QuestionBuilder
                key={question.id}
                question={question}
                index={index}
                onUpdate={updateQuestionLocal}
                onDelete={removeQuestion}
                canDelete={true}
              />
            ))
          )}

          <Button
            type="button"
            variant="outline"
            onClick={addNewQuestion}
            className="w-full"
          >
            <Plus className="mr-2 w-4 h-4" />
            Add Question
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
                This will permanently delete this questionnaire template and all its
                questions. Client responses are preserved.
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
          <Link href="/settings/questionnaires">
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
