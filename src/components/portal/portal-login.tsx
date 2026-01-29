'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

interface PortalLoginProps {
  freelancerName: string
  logoUrl: string | null
  brandColor: string
  slug: string
  error?: string
}

export function PortalLogin({
  freelancerName,
  logoUrl,
  brandColor,
  slug,
  error,
}: PortalLoginProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch(`/api/portal/${slug}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Invalid credentials')
        setLoading(false)
        return
      }

      toast.success('Welcome back!')
      router.refresh()
    } catch {
      toast.error('Something went wrong')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={freelancerName}
              className="h-12 mx-auto mb-4 object-contain"
            />
          ) : (
            <div
              className="w-12 h-12 rounded-lg mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl"
              style={{ backgroundColor: brandColor }}
            >
              {freelancerName[0]}
            </div>
          )}
          <CardTitle className="text-2xl">Client Portal</CardTitle>
          <CardDescription>
            Sign in to view your projects with {freelancerName}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Portal Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your portal password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                Your freelancer should have provided you with a portal password.
              </p>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              style={{ backgroundColor: brandColor }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
