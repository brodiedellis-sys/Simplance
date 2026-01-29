'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createQuestionnaireTemplate, addQuestion } from '@/actions/questionnaires'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { QuestionBuilder, type Question, type QuestionType } from '@/components/forms/question-builder'
import { toast } from 'sonner'
import { ArrowLeft, Plus } from 'lucide-react'

export default function NewQuestionnairePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      question_text: '',
      question_type: 'text',
      options: null,
      is_required: false,
      order_index: 0,
      isNew: true,
    },
  ])

  function addNewQuestion() {
    setQuestions([
      ...questions,
      {
        id: Date.now().toString(),
        question_text: '',
        question_type: 'text',
        options: null,
        is_required: false,
        order_index: questions.length,
        isNew: true,
      },
    ])
  }

  function updateQuestion(id: string, field: keyof Question, value: unknown) {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    )
  }

  function deleteQuestion(id: string) {
    if (questions.length > 1) {
      setQuestions(questions.filter((q) => q.id !== id))
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    // Validate questions
    const validQuestions = questions.filter((q) => q.question_text.trim())
    if (validQuestions.length === 0) {
      toast.error('Add at least one question')
      setLoading(false)
      return
    }

    // Create template
    const result = await createQuestionnaireTemplate(formData)

    if (result.error) {
      toast.error(result.error)
      setLoading(false)
      return
    }

    // Add questions
    for (let i = 0; i < validQuestions.length; i++) {
      const q = validQuestions[i]
      await addQuestion(result.templateId!, {
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.options?.filter((o) => o.trim()) || undefined,
        is_required: q.is_required,
        order_index: i,
      })
    }

    toast.success('Questionnaire template created')
    router.push('/settings/questionnaires')
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link
        href="/settings/questionnaires"
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to Questionnaires
      </Link>

      <form onSubmit={handleSubmit}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create Questionnaire Template</CardTitle>
            <CardDescription>
              Build a form to collect information from clients during onboarding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Template Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Website Project Intake"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Briefly describe what this questionnaire is for..."
                rows={2}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="isDefault" name="isDefault" value="true" />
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
              Add questions you want clients to answer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((question, index) => (
              <QuestionBuilder
                key={question.id}
                question={question}
                index={index}
                onUpdate={updateQuestion}
                onDelete={deleteQuestion}
                canDelete={questions.length > 1}
              />
            ))}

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

        <div className="flex gap-3 mt-6">
          <Button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Template'}
          </Button>
          <Link href="/settings/questionnaires">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
