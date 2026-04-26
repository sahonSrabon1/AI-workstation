'use client'

import { Wrench, Activity } from 'lucide-react'
import { StatusBadge } from '@/components/admin/status-badge'
import { ResourcePage } from '@/components/admin/resource-page'

export default function ToolsPage() {
  return (
    <ResourcePage
      title="Tools" description="Manage system tools and integrations" apiPath="/api/admin/tools"
      columns={[
        { key: 'name', label: 'Name', render: (v) => <span className="font-medium">{v}</span> },
        { key: 'type', label: 'Type' },
        { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
        { key: 'version', label: 'Version' },
        { key: 'description', label: 'Description', render: (v) => v ? <span className="text-muted-foreground text-xs truncate max-w-[200px] block">{v}</span> : '-' },
      ]}
      statCards={[
        { title: 'Total Tools', getValue: (items) => items.length, subtitle: 'All tools', icon: Wrench, iconColor: 'bg-amber-50 text-amber-600' },
        { title: 'Active', getValue: (items) => items.filter(i => i.status === 'active').length, subtitle: 'Available', icon: Activity, iconColor: 'bg-emerald-50 text-emerald-600' },
      ]}
    />
  )
}
