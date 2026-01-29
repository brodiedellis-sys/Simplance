import Link from 'next/link'
import { getWorkflowTemplates } from '@/actions/workflows'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, GitBranch, ChevronRight, CheckCircle2 } from 'lucide-react'

export default async function WorkflowsPage() {
  const { data: templates, error } = await getWorkflowTemplates()

  if (error) {
    return (
      <div className="p-6">
        <div className="text-red-500">Error loading workflows: {error}</div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Workflow Templates</h1>
          <p className="text-slate-600 mt-1">
            Create reusable checklists for your client projects
          </p>
        </div>
        <Link href="/workflows/new">
          <Button>
            <Plus className="mr-2 w-4 h-4" />
            New Template
          </Button>
        </Link>
      </div>

      {/* Templates List */}
      {templates?.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <GitBranch className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No workflow templates yet
            </h3>
            <p className="text-slate-500 mb-4">
              Create a workflow template to streamline your client onboarding
            </p>
            <Link href="/workflows/new">
              <Button>
                <Plus className="mr-2 w-4 h-4" />
                Create Your First Template
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {templates?.map((template) => (
            <Link key={template.id} href={`/workflows/${template.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <GitBranch className="w-5 h-5 text-indigo-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {template.name}
                        </h3>
                        {template.is_default && (
                          <Badge variant="secondary">Default</Badge>
                        )}
                      </div>
                      {template.description && (
                        <p className="text-sm text-slate-500 truncate">
                          {template.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 mt-1 text-sm text-slate-400">
                        <CheckCircle2 className="w-3 h-3" />
                        {template.steps?.length || 0} steps
                      </div>
                    </div>

                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Example Templates Suggestion */}
      {templates?.length === 0 && (
        <Card className="mt-8 border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Need inspiration?</CardTitle>
            <CardDescription>
              Here are some common workflow templates freelancers use:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <strong>Standard Onboarding:</strong> Contract → Deposit → Questionnaire → Kickoff Call
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <strong>Website Project:</strong> Discovery → Design → Development → Review → Launch
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <strong>Retainer Setup:</strong> Proposal → Contract → Payment Setup → Access Granted
              </li>
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
