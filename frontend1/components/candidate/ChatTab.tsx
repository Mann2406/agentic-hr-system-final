'use client'

import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { Application } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, FieldLabel } from '@/components/ui/field'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import ChatMessage from './ChatMessage'
import { Skeleton } from '@/components/ui/skeleton'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'error'
  content: string
}

export default function ChatTab() {
  const [applications, setApplications] = useState<Application[]>([])
  const [selectedAppId, setSelectedAppId] = useState<string>('')
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    setIsLoading(true)
    try {
      const data = await apiFetch<Application[]>('/api/v1/my-applications')
      setApplications(data)
      if (data.length > 0) {
        setSelectedAppId(data[0].id)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load applications'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!inputValue.trim() || !selectedAppId) {
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsSending(true)

    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('http://localhost:8000/api/v1/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          message: userMessage.content,
          app_id: selectedAppId,
        }),
      })

      if (response.status === 401) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('role')
        window.location.href = '/login'
        return
      }

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('No response body')
      }

      let assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
      }

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')

        // Keep the last incomplete line in the buffer
        buffer = lines[lines.length - 1]

        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i].trim()
        
          if (line === '') continue
        
          // Every SSE line from the backend is "data: <content>"
          // Skip anything that isn't an SSE data line
          if (!line.startsWith('data: ')) continue
        
          // Strip the "data: " prefix (6 characters)
          const content = line.slice(6)
        
          if (content === '[DONE]') {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessage.id ? { ...msg, content: assistantMessage.content } : msg
              )
            )
            return
          }
        
          if (content.startsWith('[ERROR]')) {
            const errorMsg: Message = {
              id: (Date.now() + 2).toString(),
              role: 'error',
              content: content.replace('[ERROR]', '').trim() || 'An error occurred',
            }
            setMessages((prev) => [...prev, errorMsg])
            return
          }
        
          assistantMessage.content += content
        
          setMessages((prev) => {
            const existing = prev.find((msg) => msg.id === assistantMessage.id)
            if (existing) {
              return prev.map((msg) =>
                msg.id === assistantMessage.id ? { ...msg, content: assistantMessage.content } : msg
              )
            }
            return [...prev, { ...assistantMessage }]
          })
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message'
      const errorMsg: Message = {
        id: (Date.now() + 3).toString(),
        role: 'error',
        content: errorMessage,
      }
      setMessages((prev) => [...prev, errorMsg])
      toast.error(errorMessage)
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          No applications available. Apply for jobs first to use the AI chat.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle>AI Chat Assistant</CardTitle>
        <CardDescription>Chat about your applications</CardDescription>

        <div className="pt-4">
          <FieldGroup>
            <FieldLabel htmlFor="app-select">Select Application</FieldLabel>
            <Select value={selectedAppId} onValueChange={setSelectedAppId} disabled={isSending}>
              <SelectTrigger id="app-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {applications.map((app) => (
                  <SelectItem key={app.id} value={app.id}>
                    {app.job_id} - {app.status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Start a conversation by typing a message
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}
      </CardContent>

      <div className="border-t p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            placeholder="Ask me anything about your application..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isSending || !selectedAppId}
          />
          <Button type="submit" disabled={isSending || !selectedAppId || !inputValue.trim()}>
            {isSending ? 'Sending...' : 'Send'}
          </Button>
        </form>
      </div>
    </Card>
  )
}
