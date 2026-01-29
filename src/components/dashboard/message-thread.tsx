'use client'

import { useState } from 'react'
import { sendMessage, getAISuggestedReply } from '@/actions/messages'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { toast } from 'sonner'
import { Send, Sparkles, Loader2, User, Users } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Message {
  id: string
  sender_type: 'freelancer' | 'client'
  subject: string | null
  content: string
  status: 'unread' | 'read'
  ai_suggested_reply: string | null
  created_at: string
}

interface MessageThreadProps {
  projectId: string
  messages: Message[]
  threadId?: string
  onMessageSent?: () => void
}

export function MessageThread({
  projectId,
  messages,
  threadId,
  onMessageSent,
}: MessageThreadProps) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingSuggestion, setLoadingSuggestion] = useState(false)

  async function handleSend() {
    if (!content.trim()) return
    setSending(true)

    const formData = new FormData()
    formData.set('projectId', projectId)
    formData.set('content', content)
    if (threadId) formData.set('parentId', threadId)

    const result = await sendMessage(formData)

    if (result.error) {
      toast.error(result.error)
    } else {
      setContent('')
      onMessageSent?.()
      toast.success('Message sent')
    }

    setSending(false)
  }

  async function handleGetSuggestion() {
    if (messages.length === 0) return

    const lastClientMessage = [...messages]
      .reverse()
      .find((m) => m.sender_type === 'client')

    if (!lastClientMessage) {
      toast.error('No client message to respond to')
      return
    }

    setLoadingSuggestion(true)

    const result = await getAISuggestedReply(lastClientMessage.id)

    if (result.error) {
      toast.error(result.error)
    } else if (result.suggestion) {
      setContent(result.suggestion)
      toast.success('AI suggestion generated')
    }

    setLoadingSuggestion(false)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map((message) => {
          const isFreelancer = message.sender_type === 'freelancer'

          return (
            <div
              key={message.id}
              className={`flex gap-3 ${isFreelancer ? 'flex-row-reverse' : ''}`}
            >
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarFallback
                  className={
                    isFreelancer
                      ? 'bg-indigo-100 text-indigo-600'
                      : 'bg-slate-100 text-slate-600'
                  }
                >
                  {isFreelancer ? <User className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                </AvatarFallback>
              </Avatar>

              <div
                className={`max-w-[70%] ${
                  isFreelancer ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`rounded-lg p-3 ${
                    isFreelancer
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-900'
                  }`}
                >
                  {message.subject && (
                    <p className="font-medium text-sm mb-1">{message.subject}</p>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                <p
                  className={`text-xs text-slate-400 mt-1 ${
                    isFreelancer ? 'text-right' : ''
                  }`}
                >
                  {formatDistanceToNow(new Date(message.created_at), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>
          )
        })}

        {messages.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            <p>No messages in this thread yet.</p>
            <p className="text-sm">Start the conversation below.</p>
          </div>
        )}
      </div>

      {/* Compose */}
      <div className="border-t p-4 space-y-3">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type your message..."
          rows={3}
          className="resize-none"
        />
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGetSuggestion}
            disabled={loadingSuggestion || messages.length === 0}
          >
            {loadingSuggestion ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 w-4 h-4" />
            )}
            AI Suggest Reply
          </Button>
          <Button onClick={handleSend} disabled={!content.trim() || sending}>
            {sending ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : (
              <Send className="mr-2 w-4 h-4" />
            )}
            Send
          </Button>
        </div>
      </div>
    </div>
  )
}
