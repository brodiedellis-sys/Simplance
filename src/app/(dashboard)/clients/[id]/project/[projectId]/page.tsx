import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProject } from '@/actions/projects'
import { getProjectWorkflow } from '@/actions/workflows'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { WorkflowProgress } from '@/components/dashboard/workflow-progress'
import {
  ArrowLeft,
  GitBranch,
  MessageSquare,
  FileText,
  Receipt,
  PenTool,
  Sparkles,
  Calendar,
} from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string; projectId: string }>
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id: clientId, projectId } = await params
  const [projectResult, workflowResult] = await Promise.all([
    getProject(projectId),
    getProjectWorkflow(projectId),
  ])

  if (projectResult.error || !projectResult.data) {
    notFound()
  }

  const project = projectResult.data
  const workflow = workflowResult.data

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    on_hold: 'bg-yellow-100 text-yellow-700',
    cancelled: 'bg-red-100 text-red-700',
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Back Link */}
      <Link
        href={`/clients/${clientId}`}
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to {project.client?.full_name}
      </Link>

      {/* Project Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
            <Badge className={statusColors[project.status] || ''}>
              {project.status}
            </Badge>
          </div>
          {project.description && (
            <p className="text-slate-600 mb-2">{project.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-slate-500">
            {project.start_date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Started {new Date(project.start_date).toLocaleDateString()}
              </span>
            )}
            {project.end_date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Due {new Date(project.end_date).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Edit Project</Button>
        </div>
      </div>

      {/* AI Brief */}
      {project.ai_brief && (
        <Card className="mb-6 border-indigo-200 bg-indigo-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              AI-Generated Brief
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm max-w-none text-slate-700"
              dangerouslySetInnerHTML={{ __html: project.ai_brief.replace(/\n/g, '<br>') }}
            />
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="workflow" className="space-y-6">
        <TabsList>
          <TabsTrigger value="workflow">
            <GitBranch className="mr-2 w-4 h-4" />
            Workflow
          </TabsTrigger>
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
          <TabsTrigger value="signatures">
            <PenTool className="mr-2 w-4 h-4" />
            Signatures
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workflow">
          <Card>
            <CardHeader>
              <CardTitle>Project Progress</CardTitle>
              <CardDescription>
                Track the status of each step in the project workflow
              </CardDescription>
            </CardHeader>
            <CardContent>
              {workflow ? (
                <WorkflowProgress workflow={workflow} />
              ) : (
                <div className="text-center py-8">
                  <GitBranch className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500 mb-4">No workflow assigned</p>
                  <Button variant="outline">Apply Workflow Template</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages">
          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Communication with the client</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 mb-4">No messages yet</p>
                <Button>Start Conversation</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardHeader>
              <CardTitle>Files</CardTitle>
              <CardDescription>Shared project files</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 mb-4">No files uploaded</p>
                <Button>Upload File</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
              <CardDescription>Payment requests and history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 mb-4">No invoices created</p>
                <Button>Create Invoice</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatures">
          <Card>
            <CardHeader>
              <CardTitle>Signature Requests</CardTitle>
              <CardDescription>Documents requiring client signature</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <PenTool className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 mb-4">No signature requests</p>
                <Button>Request Signature</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
