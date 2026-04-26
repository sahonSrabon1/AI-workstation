'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Zap } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { sidebarSections } from '@/config/sidebar'
import { useAuth } from '@/providers/auth-provider'

export function AdminSidebar() {
  const pathname = usePathname()
  const { user } = useAuth()

  return (
    <div className="w-64 h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary"><Zap className="h-5 w-5 text-primary-foreground" /></div>
          <div><h1 className="text-lg font-bold">AI Workstation</h1><p className="text-xs text-muted-foreground">Admin Panel v1.0</p></div>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <nav className="p-2 space-y-6">
          {sidebarSections.map(section => (
            <div key={section.title}>
              <p className="px-3 mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{section.title}</p>
              {section.items.map(item => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      isActive ? 'bg-accent text-accent-foreground font-medium' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />{item.label}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>
      </ScrollArea>
      {user && (
        <div className="p-3 border-t">
          <div className="flex items-center gap-2 p-2">
            <Avatar className="h-8 w-8"><AvatarFallback className="text-xs">{user.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback></Avatar>
            <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{user.name}</p><p className="text-xs text-muted-foreground truncate">{user.role}</p></div>
          </div>
        </div>
      )}
    </div>
  )
}
