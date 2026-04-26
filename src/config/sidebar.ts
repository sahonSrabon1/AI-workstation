import {
  LayoutDashboard, FileText, Server, Plug, Bot, Wrench, Settings2,
  Users, BookOpen, FileCheck, Brain, MessageSquare,
} from 'lucide-react'

export interface SidebarItem {
  href: string
  label: string
  icon: React.ElementType
}

export interface SidebarSection {
  title: string
  items: SidebarItem[]
}

export const sidebarSections: SidebarSection[] = [
  {
    title: 'CORE',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/models', label: 'Models', icon: FileText },
      { href: '/servers', label: 'Servers', icon: Server },
      { href: '/providers', label: 'Providers', icon: Plug },
    ],
  },
  {
    title: 'RESOURCES',
    items: [
      { href: '/agents', label: 'Agents', icon: Bot },
      { href: '/tools', label: 'Tools', icon: Wrench },
      { href: '/mcp', label: 'MCP', icon: Settings2 },
      { href: '/users', label: 'Users', icon: Users },
    ],
  },
  {
    title: 'DATA MANAGEMENT',
    items: [
      { href: '/documents', label: 'Documents', icon: BookOpen },
      { href: '/document-status', label: 'Document Status', icon: FileCheck },
      { href: '/memory-viewer', label: 'Memory Viewer', icon: Brain },
    ],
  },
  {
    title: 'DEVELOPMENT',
    items: [
      { href: '/chat', label: 'Chat', icon: MessageSquare },
    ],
  },
]
