import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getClient } from '@/actions/clients'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Plus,
  FolderKanban,
  MessageSquare,
  FileText,
  Receipt,
  ExternalLink,
} from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ClientDetailPage({ params }: PageProps) {
  const { id } = await params
  const { data: client, error } = await getClient(id)

  if (error || !client) {
    notFound()
  }

  const initials = client.full_name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Back Link */}
      <Link
        href="/clients"
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to Clients
      </Link>

      {/* Client Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16">
            <AvatarImage src={client.avatar_url || undefined} />
            <AvatarFallback className="bg-indigo-100 text-indigo-600 text-xl">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{client.full_name}</h1>
            {client.company_name && (
              <p className="text-slate-600">{client.company_name}</p>
            )}
            <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
              <a
                href={`mailto:${client.email}`}
                className="flex items-center gap-1 hover:text-indigo-600"
              >
                <Mail className="w-3 h-3" />
                {client.email}
              </a>
              {client.phone && (
                <a
                  href={`tel:${client.phone}`}
                  className="flex items-center gap-1 hover:text-indigo-600"
                >
                  <Phone className="w-3 h-3" />
                  {client.phone}
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <ExternalLink className="mr-2 w-4 h-4" />
            View Portal
          </Button>
          <Link href={`/clients/${id}/project/new`}>
            <Button>
              <Plus className="mr-2 w-4 h-4" />
              New Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="projects" className="space-y-6">
        <TabsList>
          <TabsTrigger value="projects">
            <FolderKanban className="mr-2 w-4 h-4" />
            Projects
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
        </TabsList>

        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <CardTitle>Projects</CardTitle>
              <CardDescription>All projects for this client</CardDescription>
            </CardHeader>
            <CardContent>
              {client.projects?.length === 0 ? (
                <div className="text-center py-8">
                  <FolderKanban className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500 mb-4">No projects yet</p>
                  <Link href={`/clients/${id}/project/new`}>
                    <Button>
                      <Plus className="mr-2 w-4 h-4" />
                      Create Project
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {client.projects?.map((project: {
                    id: string
                    name: string
                    status: string
                    created_at: string
                  }) => (
                    <Link
                      key={project.id}
                      href={`/clients/${id}/project/${project.id}`}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-slate-50 transition-colors"
                    >
                      <div>
                        <h3 className="font-medium">{project.name}</h3>
                        <p className="text-sm text-slate-500">
                          Created {new Date(project.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={
                          project.status === 'active'
                            ? 'default'
                            : project.status === 'completed'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {project.status}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages">
          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Communication history with this client</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500">No messages yet</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardHeader>
              <CardTitle>Files</CardTitle>
              <CardDescription>Shared files with this client</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500">No files yet</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
              <CardDescription>Payment history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500">No invoices yet</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Notes Section */}
      {client.notes && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 whitespace-pre-wrap">{client.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
