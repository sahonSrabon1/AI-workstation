'use client'

import { Settings2, Activity } from 'lucide-react'
import { StatusBadge } from '@/components/admin/status-badge'
import { ResourcePage } from '@/components/admin/resource-page'

export default function McpPage() {
  return (
    <ResourcePage
      title="MCP Configuration" description="Manage Model Context Protocol settings" apiPath="/api/admin/mcp"
      columns={[
        { key: 'name', label: 'Name', render: (v) => <span className="font-medium">{v}</span> },
        { key: 'type', label: 'Type' },
        { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
        { key: 'endpoint', label: 'Endpoint', render: (v) => v ? <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{v}</code> : '-' },
        { key: 'description', label: 'Description', render: (v) => v || '-' },
      ]}
      statCards={[
        { title: 'Total Configs', getValue: (items) => items.length, subtitle: 'All configs', icon: Settings2, iconColor: 'bg-violet-50 text-violet-600' },
        { title: 'Active', getValue: (items) => items.filter(i => i.status === 'active').length, subtitle: 'Running', icon: Activity, iconColor: 'bg-emerald-50 text-emerald-600' },
      ]}
    />
  )
}
