import Link from 'next/link'
import { getUser } from '@/actions/auth'
import { getClients } from '@/actions/clients'
import { getProjects } from '@/actions/projects'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, FolderKanban, Clock, Plus, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const user = await getUser()
  const { data: clients } = await getClients()
  const { data: projects } = await getProjects()

  const activeProjects = projects?.filter((p) => p.status === 'active') || []
  const recentProjects = activeProjects.slice(0, 5)

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'there'

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Welcome back, {firstName}
        </h1>
        <p className="text-slate-600 mt-1">
          Here&apos;s what&apos;s happening with your clients.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Total Clients
            </CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{clients?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Active Projects
            </CardTitle>
            <FolderKanban className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeProjects.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              This Month
            </CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {projects?.filter(
                (p) =>
                  new Date(p.created_at).getMonth() === new Date().getMonth()
              ).length || 0}
            </div>
            <p className="text-xs text-slate-500">new projects</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with common tasks</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link href="/clients/new">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 w-4 h-4" />
                Add Client
              </Button>
            </Link>
            <Link href="/workflows/new">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 w-4 h-4" />
                New Workflow
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>Complete setup to onboard clients</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <SetupItem
                done={!!clients?.length}
                label="Add your first client"
                href="/clients/new"
              />
              <SetupItem
                done={false}
                label="Create a questionnaire template"
                href="/settings/questionnaires"
              />
              <SetupItem
                done={false}
                label="Set up your brand colors"
                href="/settings/branding"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Projects</CardTitle>
            <CardDescription>Your latest active work</CardDescription>
          </div>
          <Link href="/clients">
            <Button variant="ghost" size="sm">
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentProjects.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <FolderKanban className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No active projects yet</p>
              <p className="text-sm">Add a client to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/clients/${project.client_id}`}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-slate-500">
                      {project.client?.full_name}
                    </p>
                  </div>
                  <Badge variant="secondary">{project.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function SetupItem({
  done,
  label,
  href,
}: {
  done: boolean
  label: string
  href: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
    >
      <div
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
          done ? 'bg-green-500 border-green-500' : 'border-slate-300'
        }`}
      >
        {done && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </div>
      <span className={done ? 'text-slate-400 line-through' : 'text-slate-700'}>
        {label}
      </span>
    </Link>
  )
}
