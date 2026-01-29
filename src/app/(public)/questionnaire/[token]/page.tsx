'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, CheckCircle2, FileQuestion } from 'lucide-react'

interface Question {
  id: string
  question_text: string
  question_type: 'text' | 'textarea' | 'select' | 'multiselect' | 'date' | 'file'
  options: string[] | null
  is_required: boolean
  order_index: number
}

interface QuestionnaireData {
  template: {
    id: string
    name: string
    description: string | null
    questions: Question[]
  }
  project: {
    id: string
    name: string
  }
  freelancer: {
    business_name: string | null
    brand_color: string
    logo_url: string | null
  }
  response_id: string
}

interface PageProps {
  params: Promise<{ token: string }>
}

export default function QuestionnairePage({ params }: PageProps) {
  const { token } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [data, setData] = useState<QuestionnaireData | null>(null)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/questionnaire/${token}`)
        const result = await res.json()

        if (!res.ok) {
          setError(result.error || 'Questionnaire not found')
        } else {
          setData(result)
        }
      } catch {
        setError('Failed to load questionnaire')
      }
      setLoading(false)
    }
    load()
  }, [token])

  function updateAnswer(questionId: string, value: string | string[]) {
    setAnswers({ ...answers, [questionId]: value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    // Validate required fields
    const missingRequired = data?.template.questions.filter(
      (q) => q.is_required && !answers[q.id]
    )

    if (missingRequired && missingRequired.length > 0) {
      toast.error(`Please answer all required questions`)
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch(`/api/questionnaire/${token}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })

      if (!res.ok) {
        const result = await res.json()
        throw new Error(result.error || 'Failed to submit')
      }

      setSubmitted(true)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit')
    }

    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-6">
            <FileQuestion className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <h2 className="text-xl font-semibold mb-2">Questionnaire Not Found</h2>
            <p className="text-slate-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: data?.freelancer.brand_color }}
            >
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Thank You!</h2>
            <p className="text-slate-500">
              Your responses have been submitted successfully.{' '}
              {data?.freelancer.business_name || 'The freelancer'} will review them shortly.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          {data?.freelancer.logo_url ? (
            <img
              src={data.freelancer.logo_url}
              alt={data.freelancer.business_name || ''}
              className="h-12 mx-auto mb-4"
            />
          ) : (
            <div
              className="w-12 h-12 rounded-lg mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl"
              style={{ backgroundColor: data?.freelancer.brand_color }}
            >
              {data?.freelancer.business_name?.[0] || 'S'}
            </div>
          )}
          <h1 className="text-2xl font-bold text-slate-900">
            {data?.template.name}
          </h1>
          {data?.template.description && (
            <p className="text-slate-600 mt-2">{data.template.description}</p>
          )}
          <p className="text-sm text-slate-500 mt-4">
            Project: {data?.project.name}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Card>
            <CardContent className="pt-6 space-y-6">
              {data?.template.questions
                .sort((a, b) => a.order_index - b.order_index)
                .map((question, index) => (
                  <div key={question.id} className="space-y-2">
                    <Label className="flex items-start gap-1">
                      <span className="text-slate-400 text-sm">{index + 1}.</span>
                      <span>
                        {question.question_text}
                        {question.is_required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </span>
                    </Label>

                    {question.question_type === 'text' && (
                      <Input
                        value={(answers[question.id] as string) || ''}
                        onChange={(e) => updateAnswer(question.id, e.target.value)}
                        required={question.is_required}
                      />
                    )}

                    {question.question_type === 'textarea' && (
                      <Textarea
                        value={(answers[question.id] as string) || ''}
                        onChange={(e) => updateAnswer(question.id, e.target.value)}
                        rows={4}
                        required={question.is_required}
                      />
                    )}

                    {question.question_type === 'date' && (
                      <Input
                        type="date"
                        value={(answers[question.id] as string) || ''}
                        onChange={(e) => updateAnswer(question.id, e.target.value)}
                        required={question.is_required}
                      />
                    )}

                    {question.question_type === 'select' && (
                      <Select
                        value={(answers[question.id] as string) || ''}
                        onValueChange={(value) => updateAnswer(question.id, value)}
                        required={question.is_required}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select an option" />
                        </SelectTrigger>
                        <SelectContent>
                          {question.options?.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {question.question_type === 'multiselect' && (
                      <div className="space-y-2">
                        {question.options?.map((option) => {
                          const selected = (answers[question.id] as string[]) || []
                          return (
                            <div key={option} className="flex items-center space-x-2">
                              <Checkbox
                                id={`${question.id}-${option}`}
                                checked={selected.includes(option)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    updateAnswer(question.id, [...selected, option])
                                  } else {
                                    updateAnswer(
                                      question.id,
                                      selected.filter((s) => s !== option)
                                    )
                                  }
                                }}
                              />
                              <Label
                                htmlFor={`${question.id}-${option}`}
                                className="font-normal"
                              >
                                {option}
                              </Label>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {question.question_type === 'file' && (
                      <Input
                        type="file"
                        onChange={(e) => {
                          // TODO: Handle file upload
                          const file = e.target.files?.[0]
                          if (file) {
                            updateAnswer(question.id, file.name)
                          }
                        }}
                        required={question.is_required}
                      />
                    )}
                  </div>
                ))}

              <Button
                type="submit"
                className="w-full"
                disabled={submitting}
                style={{ backgroundColor: data?.freelancer.brand_color }}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Responses'
                )}
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  )
}
