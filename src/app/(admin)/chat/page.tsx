'use client'

import { useState } from 'react'
import { Bot, MessageSquare, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ChatPage() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return
    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsStreaming(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage], useRAG: true, stream: true }),
      })
      if (!response.ok) throw new Error('Chat request failed')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''
      setMessages(prev => [...prev, { role: 'assistant', content: '' }])

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value)
          for (const line of chunk.split('\n')) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))
                if (data.type === 'content' && data.content) {
                  assistantContent += data.content
                  setMessages(prev => { const updated = [...prev]; updated[updated.length - 1] = { role: 'assistant', content: assistantContent }; return updated })
                }
              } catch {}
            }
          }
        }
      }
      if (!assistantContent) {
        setMessages(prev => { const updated = [...prev]; updated[updated.length - 1] = { role: 'assistant', content: 'I received your message but could not generate a response. Please try again.' }; return updated })
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, there was an error processing your request. Please try again.' }])
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">AI Chat</h2><p className="text-muted-foreground">Interactive conversation with the AI system</p></div>
      <Card className="flex flex-col" style={{ height: 'calc(100vh - 220px)' }}>
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-3">
                <Bot className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-medium">Start a conversation</h3>
                <p className="text-sm text-muted-foreground max-w-md">Ask questions about your AI Workstation, manage resources, or get help with system configuration.</p>
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-lg p-3 text-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {m.content || <span className="inline-flex items-center gap-1"><RefreshCw className="h-3 w-3 animate-spin" /> Thinking...</span>}
              </div>
            </div>
          ))}
        </CardContent>
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input placeholder="Type a message..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }} disabled={isStreaming} />
            <Button onClick={handleSend} disabled={isStreaming || !input.trim()}><MessageSquare className="h-4 w-4" /></Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
