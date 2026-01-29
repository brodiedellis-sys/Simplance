'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  FolderKanban,
  MessageSquare,
  FileText,
  Receipt,
  CheckCircle2,
  Circle,
  Clock,
  LogOut,
} from 'lucide-react'

interface Project {
  id: string
  name: string
  status: string
  workflow?: {
    steps: {
      id: string
      title: string
      status: string
      requires_client_action: boolean
    }[]
  }
}

interface PortalDashboardProps {
  client: {
    id: string
    full_name: string
    email: string
    projects: Project[]
  }
  freelancerName: string
  logoUrl: string | null
  brandColor: string
  slug: string
}

export function PortalDashboard({
  client,
  freelancerName,
  logoUrl,
  brandColor,
  slug,
}: PortalDashboardProps) {
  const [activeProject, setActiveProject] = useState<Project | null>(
    client.projects?.[0] || null
  )

  const initials = client.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  async function handleLogout() {
    await fetch(`/api/portal/${slug}/logout`, { method: 'POST' })
    window.location.reload()
  }

  const workflow = activeProject?.workflow
  const completedSteps = workflow?.steps.filter((s) => s.status === 'completed').length || 0
  const totalSteps = workflow?.steps.length || 0
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt={freelancerName} className="h-8 object-contain" />
            ) : (
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: brandColor }}
              >
                {freelancerName[0]}
              </div>
            )}
            <span className="font-semibold">{freelancerName}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                <AvatarFallback style={{ backgroundColor: brandColor }} className="text-white text-sm">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{client.full_name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {client.full_name.split(' ')[0]}!
          </h1>
          <p className="text-slate-600">
            Track your project progress and communicate with {freelancerName}.
          </p>
        </div>

        {/* Project Selector */}
        {client.projects.length > 1 && (
          <div className="mb-6">
            <label className="text-sm font-medium text-slate-700 mb-2 block">
              Select Project
            </label>
            <div className="flex gap-2 flex-wrap">
              {client.projects.map((project) => (
                <Button
                  key={project.id}
                  variant={activeProject?.id === project.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveProject(project)}
                  style={
                    activeProject?.id === project.id
                      ? { backgroundColor: brandColor }
                      : {}
                  }
                >
                  {project.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {activeProject ? (
          <>
            {/* Project Progress */}
            {workflow && (
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{activeProject.name}</CardTitle>
                      <CardDescription>Project Progress</CardDescription>
                    </div>
                    <Badge
                      variant={activeProject.status === 'active' ? 'default' : 'secondary'}
                      style={
                        activeProject.status === 'active'
                          ? { backgroundColor: brandColor }
                          : {}
                      }
                    >
                      {activeProject.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">
                        {completedSteps} of {totalSteps} steps completed
                      </span>
                      <span className="font-medium">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${progress}%`, backgroundColor: brandColor }}
                      />
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="space-y-3">
                    {workflow.steps.map((step, index) => {
                      const isCompleted = step.status === 'completed'
                      const isInProgress = step.status === 'in_progress'

                      return (
                        <div
                          key={step.id}
                          className={`flex items-center gap-3 p-3 rounded-lg ${
                            isCompleted
                              ? 'bg-green-50'
                              : isInProgress
                              ? 'bg-blue-50'
                              : 'bg-slate-50'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              isCompleted
                                ? 'bg-green-500 text-white'
                                : isInProgress
                                ? 'bg-blue-500 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : isInProgress ? (
                              <Clock className="w-4 h-4" />
                            ) : (
                              <span className="text-xs font-medium">{index + 1}</span>
                            )}
                          </div>
                          <span
                            className={`flex-1 ${
                              isCompleted
                                ? 'text-green-700'
                                : isInProgress
                                ? 'text-blue-700'
                                : 'text-slate-600'
                            }`}
                          >
                            {step.title}
                          </span>
                          {step.requires_client_action && !isCompleted && (
                            <Badge variant="outline" className="text-xs">
                              Your action needed
                            </Badge>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tabs */}
            <Tabs defaultValue="messages">
              <TabsList>
                <TabsTrigger value="messages">
                  <MessageSquare className="mr-2 w-4 h-4" />
                  Messages
                </TabsTrigger>
                <TabsTrigger value="files">
                  <FileText className="mr-2 w-4 h-4" />
                  Files
                </TabsTrigger>
                <TabsTrigger value="invoices">
                  <Receipt className="mr-2 w-4 h-4" />
                  Invoices
                </TabsTrigger>
              </TabsList>

              <TabsContent value="messages" className="mt-6">
                <Card>
                  <CardContent className="text-center py-12">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500">No messages yet</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="files" className="mt-6">
                <Card>
                  <CardContent className="text-center py-12">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500">No shared files yet</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="invoices" className="mt-6">
                <Card>
                  <CardContent className="text-center py-12">
                    <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500">No invoices yet</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <FolderKanban className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500">No projects yet</p>
              <p className="text-sm text-slate-400 mt-1">
                Your freelancer will add projects here when ready.
              </p>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 py-6 text-center text-sm text-slate-500">
        Powered by{' '}
        <Link href="/" className="text-indigo-600 hover:underline">
          Simplance
        </Link>
      </footer>
    </div>
  )
}
