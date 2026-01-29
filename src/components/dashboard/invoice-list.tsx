'use client'

import { useState } from 'react'
import { updateInvoiceStatus } from '@/actions/invoices'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import {
  Receipt,
  MoreVertical,
  Send,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  Copy,
} from 'lucide-react'
import { format } from 'date-fns'

interface Invoice {
  id: string
  invoice_number: string
  amount: number
  currency: string
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  due_date: string | null
  paid_at: string | null
  created_at: string
}

interface InvoiceListProps {
  invoices: Invoice[]
  onInvoiceChange?: () => void
}

const statusConfig: Record<
  Invoice['status'],
  { label: string; color: string; icon: typeof Receipt }
> = {
  draft: { label: 'Draft', color: 'bg-slate-100 text-slate-700', icon: Receipt },
  sent: { label: 'Sent', color: 'bg-blue-100 text-blue-700', icon: Send },
  paid: { label: 'Paid', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700', icon: Clock },
  cancelled: { label: 'Cancelled', color: 'bg-slate-100 text-slate-500', icon: XCircle },
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function InvoiceList({ invoices, onInvoiceChange }: InvoiceListProps) {
  const [updating, setUpdating] = useState<string | null>(null)

  async function handleStatusChange(invoiceId: string, status: Invoice['status']) {
    setUpdating(invoiceId)

    const result = await updateInvoiceStatus(invoiceId, status)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Invoice updated')
      onInvoiceChange?.()
    }

    setUpdating(null)
  }

  async function copyPaymentLink(invoiceId: string) {
    const link = `${window.location.origin}/pay/${invoiceId}`
    await navigator.clipboard.writeText(link)
    toast.success('Payment link copied')
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-12">
        <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
        <p className="text-slate-500">No invoices yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {invoices.map((invoice) => {
        const config = statusConfig[invoice.status]
        const StatusIcon = config.icon

        return (
          <div
            key={invoice.id}
            className="flex items-center gap-4 p-4 border rounded-lg hover:bg-slate-50"
          >
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-5 h-5 text-slate-600" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium">{invoice.invoice_number}</span>
                <Badge className={config.color}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {config.label}
                </Badge>
              </div>
              <p className="text-sm text-slate-500">
                {invoice.due_date
                  ? `Due ${format(new Date(invoice.due_date), 'MMM d, yyyy')}`
                  : `Created ${format(new Date(invoice.created_at), 'MMM d, yyyy')}`}
              </p>
            </div>

            <div className="text-right">
              <p className="font-semibold">
                {formatCurrency(invoice.amount, invoice.currency)}
              </p>
              {invoice.paid_at && (
                <p className="text-sm text-green-600">
                  Paid {format(new Date(invoice.paid_at), 'MMM d')}
                </p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" disabled={updating === invoice.id}>
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {invoice.status === 'draft' && (
                  <DropdownMenuItem
                    onClick={() => handleStatusChange(invoice.id, 'sent')}
                  >
                    <Send className="mr-2 w-4 h-4" />
                    Mark as Sent
                  </DropdownMenuItem>
                )}
                {(invoice.status === 'sent' || invoice.status === 'overdue') && (
                  <>
                    <DropdownMenuItem
                      onClick={() => handleStatusChange(invoice.id, 'paid')}
                    >
                      <CheckCircle2 className="mr-2 w-4 h-4" />
                      Mark as Paid
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => copyPaymentLink(invoice.id)}>
                      <Copy className="mr-2 w-4 h-4" />
                      Copy Payment Link
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem>
                  <ExternalLink className="mr-2 w-4 h-4" />
                  View Invoice
                </DropdownMenuItem>
                {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                  <DropdownMenuItem
                    onClick={() => handleStatusChange(invoice.id, 'cancelled')}
                    className="text-red-600"
                  >
                    <XCircle className="mr-2 w-4 h-4" />
                    Cancel Invoice
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      })}
    </div>
  )
}
