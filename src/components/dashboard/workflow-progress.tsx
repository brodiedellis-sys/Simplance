'use client'

import { useState } from 'react'
import { updateProjectWorkflowStep } from '@/actions/workflows'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import {
  CheckCircle2,
  Circle,
  Clock,
  SkipForward,
  ChevronDown,
  Users,
} from 'lucide-react'

type StepStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

interface WorkflowStep {
  id: string
  title: string
  description: string | null
  order_index: number
  status: StepStatus
  requires_client_action: boolean
  completed_at: string | null
}

interface Workflow {
  id: string
  name: string
  steps: WorkflowStep[]
}

interface WorkflowProgressProps {
  workflow: Workflow
}

const statusConfig: Record<
  StepStatus,
  {
    icon: typeof CheckCircle2
    color: string
    bgColor: string
    label: string
  }
> = {
  pending: {
    icon: Circle,
    color: 'text-slate-400',
    bgColor: 'bg-slate-100',
    label: 'Pending',
  },
  in_progress: {
    icon: Clock,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    label: 'In Progress',
  },
  completed: {
    icon: CheckCircle2,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    label: 'Completed',
  },
  skipped: {
    icon: SkipForward,
    color: 'text-slate-400',
    bgColor: 'bg-slate-100',
    label: 'Skipped',
  },
}

export function WorkflowProgress({ workflow }: WorkflowProgressProps) {
  const [steps, setSteps] = useState(workflow.steps)
  const [updating, setUpdating] = useState<string | null>(null)

  async function handleStatusChange(stepId: string, newStatus: StepStatus) {
    setUpdating(stepId)

    const result = await updateProjectWorkflowStep(stepId, newStatus)

    if (result.error) {
      toast.error(result.error)
    } else {
      setSteps(
        steps.map((s) =>
          s.id === stepId
            ? {
                ...s,
                status: newStatus,
                completed_at:
                  newStatus === 'completed' ? new Date().toISOString() : null,
              }
            : s
        )
      )
      toast.success('Step updated')
    }

    setUpdating(null)
  }

  const completedCount = steps.filter((s) => s.status === 'completed').length
  const progress = steps.length > 0 ? (completedCount / steps.length) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600">
            {completedCount} of {steps.length} steps completed
          </span>
          <span className="font-medium text-slate-900">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step, index) => {
          const config = statusConfig[step.status]
          const Icon = config.icon

          return (
            <div
              key={step.id}
              className={`flex items-start gap-4 p-4 rounded-lg border transition-colors ${
                step.status === 'completed'
                  ? 'bg-green-50/50 border-green-200'
                  : step.status === 'in_progress'
                  ? 'bg-blue-50/50 border-blue-200'
                  : 'bg-white'
              }`}
            >
              {/* Step Number & Icon */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${config.bgColor}`}
                >
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-0.5 h-8 mt-2 ${
                      step.status === 'completed' ? 'bg-green-300' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-slate-900">{step.title}</h4>
                  {step.requires_client_action && (
                    <Badge variant="outline" className="text-xs">
                      <Users className="w-3 h-3 mr-1" />
                      Client
                    </Badge>
                  )}
                </div>
                {step.description && (
                  <p className="text-sm text-slate-500">{step.description}</p>
                )}
                {step.completed_at && (
                  <p className="text-xs text-slate-400 mt-1">
                    Completed {new Date(step.completed_at).toLocaleDateString()}
                  </p>
                )}
              </div>

              {/* Status Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={updating === step.id}
                    className={`${config.color}`}
                  >
                    {updating === step.id ? 'Updating...' : config.label}
                    <ChevronDown className="ml-2 w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => handleStatusChange(step.id, 'pending')}
                    disabled={step.status === 'pending'}
                  >
                    <Circle className="mr-2 w-4 h-4 text-slate-400" />
                    Mark as Pending
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusChange(step.id, 'in_progress')}
                    disabled={step.status === 'in_progress'}
                  >
                    <Clock className="mr-2 w-4 h-4 text-blue-600" />
                    Mark as In Progress
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusChange(step.id, 'completed')}
                    disabled={step.status === 'completed'}
                  >
                    <CheckCircle2 className="mr-2 w-4 h-4 text-green-600" />
                    Mark as Completed
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusChange(step.id, 'skipped')}
                    disabled={step.status === 'skipped'}
                  >
                    <SkipForward className="mr-2 w-4 h-4 text-slate-400" />
                    Skip Step
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        })}
      </div>
    </div>
  )
}
