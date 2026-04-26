'use client'

import { useState } from 'react'
import { Activity, ChevronDown } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

export function AdminLogsPanel() {
  const [logsOpen, setLogsOpen] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString()
    setLogs(prev => [`[${time}] ${msg}`, ...prev].slice(0, 50))
  }

  return (
    <Collapsible open={logsOpen} onOpenChange={setLogsOpen}>
      <div className="border-t bg-card">
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <span className="flex items-center gap-2"><Activity className="h-3.5 w-3.5" />Logs ({logs.length})</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${logsOpen ? 'rotate-180' : ''}`} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t px-4 py-2 max-h-40 overflow-y-auto bg-muted/30">
            {logs.length === 0 ? <p className="text-xs text-muted-foreground">No logs yet</p>
            : logs.map((log, i) => <p key={i} className="text-xs font-mono text-muted-foreground py-0.5">{log}</p>)}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}
