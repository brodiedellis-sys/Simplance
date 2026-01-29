'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getFreelancerProfile } from '@/actions/auth'
import { updateBranding } from '@/actions/profile'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { ArrowLeft, Loader2, ExternalLink, Sparkles, Lock } from 'lucide-react'

export default function BrandingPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<{
    business_name: string | null
    brand_color: string
    subdomain: string | null
    logo_url: string | null
    subscription_tier: string
  } | null>(null)

  useEffect(() => {
    async function load() {
      const data = await getFreelancerProfile()
      setProfile(data)
      setLoading(false)
    }
    load()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)

    const formData = new FormData(e.currentTarget)
    const result = await updateBranding(formData)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Branding updated')
    }

    setSaving(false)
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    )
  }

  const portalUrl = profile?.subdomain
    ? `${process.env.NEXT_PUBLIC_APP_URL}/portal/${profile.subdomain}`
    : null

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link
        href="/settings"
        className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="mr-2 w-4 h-4" />
        Back to Settings
      </Link>

      <form onSubmit={handleSubmit}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Branding</CardTitle>
            <CardDescription>
              Customize how your client portal looks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                name="businessName"
                defaultValue={profile?.business_name || ''}
                placeholder="Your Business Name"
              />
              <p className="text-sm text-slate-500">
                Shown in your client portal header
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandColor">Brand Color</Label>
              <div className="flex gap-3">
                <Input
                  id="brandColor"
                  name="brandColor"
                  type="color"
                  defaultValue={profile?.brand_color || '#6366f1'}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  type="text"
                  defaultValue={profile?.brand_color || '#6366f1'}
                  placeholder="#6366f1"
                  className="flex-1 font-mono"
                  onChange={(e) => {
                    const colorInput = document.getElementById('brandColor') as HTMLInputElement
                    if (colorInput && /^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                      colorInput.value = e.target.value
                    }
                  }}
                />
              </div>
              <p className="text-sm text-slate-500">
                Used for buttons and accents in your portal
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subdomain">Portal Subdomain</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="subdomain"
                  name="subdomain"
                  defaultValue={profile?.subdomain || ''}
                  placeholder="yourname"
                  className="flex-1"
                />
                <span className="text-slate-500">.simplance.app</span>
              </div>
              <p className="text-sm text-slate-500">
                Your clients will access their portal at this URL
              </p>
              {portalUrl && (
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-indigo-600 hover:underline"
                >
                  <ExternalLink className="mr-1 w-3 h-3" />
                  Preview: {portalUrl}
                </a>
              )}
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>
      </form>

      {/* Pro Features Teaser */}
      <Card className="border-dashed">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <CardTitle className="text-base">Pro Features</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
            <Lock className="w-5 h-5 text-purple-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-slate-900">Custom Domain</h4>
              <p className="text-sm text-slate-600">
                Use your own domain (e.g., portal.yourbusiness.com) instead of a subdomain
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
            <Lock className="w-5 h-5 text-purple-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-slate-900">Remove Simplance Branding</h4>
              <p className="text-sm text-slate-600">
                Hide the &ldquo;Powered by Simplance&rdquo; footer from your client portal
              </p>
            </div>
          </div>
          {profile?.subscription_tier === 'free' && (
            <Link href="/settings/billing">
              <Button variant="outline" className="w-full">
                <Sparkles className="mr-2 w-4 h-4" />
                Upgrade to Pro
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
