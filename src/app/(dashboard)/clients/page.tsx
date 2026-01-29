import Link from 'next/link'
import { getClients } from '@/actions/clients'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Plus, Users, Mail, Building2, ChevronRight } from 'lucide-react'

export default async function ClientsPage() {
  const { data: clients, error } = await getClients()

  if (error) {
    return (
      <div className="p-6">
        <div className="text-red-500">Error loading clients: {error}</div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Clients</h1>
          <p className="text-slate-600 mt-1">Manage your client relationships</p>
        </div>
        <Link href="/clients/new">
          <Button>
            <Plus className="mr-2 w-4 h-4" />
            Add Client
          </Button>
        </Link>
      </div>

      {/* Clients List */}
      {clients?.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No clients yet</h3>
            <p className="text-slate-500 mb-4">Add your first client to get started</p>
            <Link href="/clients/new">
              <Button>
                <Plus className="mr-2 w-4 h-4" />
                Add Client
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {clients?.map((client) => {
            const initials = client.full_name
              .split(' ')
              .map((n: string) => n[0])
              .join('')
              .toUpperCase()

            return (
              <Link key={client.id} href={`/clients/${client.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={client.avatar_url || undefined} />
                        <AvatarFallback className="bg-indigo-100 text-indigo-600">
                          {initials}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">
                          {client.full_name}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3" />
                            {client.email}
                          </span>
                          {client.company_name && (
                            <span className="flex items-center gap-1 truncate">
                              <Building2 className="w-3 h-3" />
                              {client.company_name}
                            </span>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
