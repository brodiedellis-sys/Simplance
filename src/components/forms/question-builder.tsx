'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { GripVertical, Trash2, Plus, X } from 'lucide-react'

export type QuestionType = 'text' | 'textarea' | 'select' | 'multiselect' | 'date' | 'file'

export interface Question {
  id: string
  question_text: string
  question_type: QuestionType
  options: string[] | null
  is_required: boolean
  order_index: number
  isNew?: boolean
  isModified?: boolean
}

interface QuestionBuilderProps {
  question: Question
  index: number
  onUpdate: (id: string, field: keyof Question, value: unknown) => void
  onDelete: (id: string) => void
  canDelete: boolean
}

const questionTypeLabels: Record<QuestionType, string> = {
  text: 'Short Text',
  textarea: 'Long Text',
  select: 'Dropdown (Single)',
  multiselect: 'Dropdown (Multiple)',
  date: 'Date',
  file: 'File Upload',
}

export function QuestionBuilder({
  question,
  index,
  onUpdate,
  onDelete,
  canDelete,
}: QuestionBuilderProps) {
  const needsOptions = question.question_type === 'select' || question.question_type === 'multiselect'

  function addOption() {
    const currentOptions = question.options || []
    onUpdate(question.id, 'options', [...currentOptions, ''])
  }

  function updateOption(optionIndex: number, value: string) {
    const currentOptions = [...(question.options || [])]
    currentOptions[optionIndex] = value
    onUpdate(question.id, 'options', currentOptions)
  }

  function removeOption(optionIndex: number) {
    const currentOptions = [...(question.options || [])]
    currentOptions.splice(optionIndex, 1)
    onUpdate(question.id, 'options', currentOptions)
  }

  return (
    <div className="flex gap-3 p-4 border rounded-lg bg-slate-50">
      <div className="flex items-start pt-2 text-slate-400 cursor-grab">
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="flex-1 space-y-4">
        {/* Question Header */}
        <div className="flex items-start gap-3">
          <span className="flex items-center justify-center w-6 h-6 bg-purple-100 text-purple-600 rounded-full text-sm font-medium mt-1">
            {index + 1}
          </span>
          <div className="flex-1 space-y-3">
            <Input
              placeholder="Enter your question..."
              value={question.question_text}
              onChange={(e) => onUpdate(question.id, 'question_text', e.target.value)}
              className="font-medium"
            />

            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Select
                  value={question.question_type}
                  onValueChange={(value) => {
                    onUpdate(question.id, 'question_type', value as QuestionType)
                    // Reset options when changing away from select types
                    if (value !== 'select' && value !== 'multiselect') {
                      onUpdate(question.id, 'options', null)
                    } else if (!question.options) {
                      onUpdate(question.id, 'options', [''])
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(questionTypeLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`required-${question.id}`}
                  checked={question.is_required}
                  onCheckedChange={(checked) =>
                    onUpdate(question.id, 'is_required', !!checked)
                  }
                />
                <Label htmlFor={`required-${question.id}`} className="text-sm font-normal">
                  Required
                </Label>
              </div>
            </div>
          </div>
        </div>

        {/* Options for select/multiselect */}
        {needsOptions && (
          <div className="ml-9 space-y-2">
            <Label className="text-sm text-slate-600">Options</Label>
            {(question.options || []).map((option, optionIndex) => (
              <div key={optionIndex} className="flex items-center gap-2">
                <Input
                  placeholder={`Option ${optionIndex + 1}`}
                  value={option}
                  onChange={(e) => updateOption(optionIndex, e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeOption(optionIndex)}
                  disabled={(question.options?.length || 0) <= 1}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOption}
              className="mt-2"
            >
              <Plus className="mr-1 w-3 h-3" />
              Add Option
            </Button>
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onDelete(question.id)}
        disabled={!canDelete}
        className="text-slate-400 hover:text-red-500"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  )
}
