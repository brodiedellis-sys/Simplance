import Link from 'next/link'
import { getQuestionnaireTemplates } from '@/actions/questionnaires'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, FileQuestion, ChevronRight, HelpCircle } from 'lucide-react'

export default async function QuestionnairesPage() {
  const { data: templates, error } = await getQuestionnaireTemplates()

  if (error) {
    return (
      <div className="p-6">
        <div className="text-red-500">Error loading questionnaires: {error}</div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Questionnaire Templates</h1>
          <p className="text-slate-600 mt-1">
            Create forms to collect information from clients during onboarding
          </p>
        </div>
        <Link href="/settings/questionnaires/new">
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
            <FileQuestion className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No questionnaire templates yet
            </h3>
            <p className="text-slate-500 mb-4 max-w-md mx-auto">
              Create a questionnaire to collect project goals, timelines, and assets
              from your clients automatically.
            </p>
            <Link href="/settings/questionnaires/new">
              <Button>
                <Plus className="mr-2 w-4 h-4" />
                Create Your First Questionnaire
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {templates?.map((template) => (
            <Link key={template.id} href={`/settings/questionnaires/${template.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FileQuestion className="w-5 h-5 text-purple-600" />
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
                        <HelpCircle className="w-3 h-3" />
                        {template.questions?.length || 0} questions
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

      {/* Tips */}
      <Card className="mt-8 border-dashed">
        <CardHeader>
          <CardTitle className="text-base">Tips for great questionnaires</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>Keep it short - 5-10 questions is ideal for client completion rates</li>
            <li>Ask about goals first, then specifics (timeline, budget, assets)</li>
            <li>Use dropdown/multiselect for common answers to make analysis easier</li>
            <li>Mark truly essential questions as required, leave nice-to-haves optional</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
