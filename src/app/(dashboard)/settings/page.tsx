import Link from 'next/link'
import { getUser, getFreelancerProfile } from '@/actions/auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  User,
  Palette,
  FileQuestion,
  CreditCard,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

const settingsLinks = [
  {
    title: 'Profile',
    description: 'Your account and business information',
    href: '/settings/profile',
    icon: User,
  },
  {
    title: 'Branding',
    description: 'Logo, colors, and portal customization',
    href: '/settings/branding',
    icon: Palette,
  },
  {
    title: 'Questionnaires',
    description: 'Templates for client onboarding forms',
    href: '/settings/questionnaires',
    icon: FileQuestion,
  },
  {
    title: 'Billing',
    description: 'Subscription and payment methods',
    href: '/settings/billing',
    icon: CreditCard,
  },
]

export default async function SettingsPage() {
  const user = await getUser()
  const profile = await getFreelancerProfile()

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600 mt-1">Manage your account and preferences</p>
      </div>

      {/* Current Plan */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">
                  {profile?.subscription_tier === 'free' ? 'Free Plan' : 'Pro Plan'}
                </h3>
                <p className="text-sm text-slate-500">
                  {profile?.subscription_tier === 'free'
                    ? 'Up to 5 clients, basic features'
                    : 'Unlimited clients, custom domains, priority support'}
                </p>
              </div>
            </div>
            {profile?.subscription_tier === 'free' && (
              <Link href="/settings/billing">
                <Button>Upgrade to Pro</Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Settings Links */}
      <div className="grid gap-4">
        {settingsLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                    <link.icon className="w-5 h-5 text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-slate-900">{link.title}</h3>
                    <p className="text-sm text-slate-500">{link.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Account Info */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Email</span>
            <span className="text-slate-900">{user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Member since</span>
            <span className="text-slate-900">
              {new Date(user?.created_at || '').toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
