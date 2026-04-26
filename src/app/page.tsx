'use client'

import Link from 'next/link'
import { Zap, FileText, Server, Plug, Bot, BookOpen, MessageSquare, Sparkles, LogIn, UserPlus, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">AI Workstation</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Home</Link>
            <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Dashboard</Link>
            <Link href="/chat" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Chat</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login"><LogIn className="h-4 w-4 mr-2" /> Sign In</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register"><UserPlus className="h-4 w-4 mr-2" /> Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex items-center">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              Next-Gen AI Administration Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
              Manage Your AI Infrastructure with{' '}
              <span className="text-primary">Precision</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              A comprehensive admin panel for managing AI models, servers, providers, agents, and knowledge bases. 
              Built for teams that need full control over their AI workstation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" className="text-base px-8" asChild>
                <Link href="/register">Get Started <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8" asChild>
                <Link href="/login">Sign In to Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Everything You Need</h2>
            <p className="text-muted-foreground mt-2">Powerful tools to manage your entire AI infrastructure</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: FileText, title: 'Model Management', desc: 'Configure and monitor AI models from multiple providers with version control and status tracking.', color: 'text-violet-600 bg-violet-50' },
              { icon: Server, title: 'Server Monitoring', desc: 'Real-time health checks, CPU/memory tracking, and automated alerting for all your servers.', color: 'text-emerald-600 bg-emerald-50' },
              { icon: Plug, title: 'Provider Integration', desc: 'Connect and manage API providers with secure credential management and connection testing.', color: 'text-amber-600 bg-amber-50' },
              { icon: Bot, title: 'Agent Orchestration', desc: 'Deploy and manage AI agents with custom configurations, training status, and performance metrics.', color: 'text-sky-600 bg-sky-50' },
              { icon: BookOpen, title: 'Knowledge Base', desc: 'Upload, process, and index documents for RAG-powered conversations with chunk management.', color: 'text-rose-600 bg-rose-50' },
              { icon: MessageSquare, title: 'AI Chat', desc: 'Interactive conversation interface with streaming responses and RAG integration.', color: 'text-primary bg-primary/10' },
            ].map((f, i) => (
              <Card key={i} className="border shadow-sm hover:shadow-md transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className={`p-3 rounded-xl w-fit ${f.color} mb-4 group-hover:scale-110 transition-transform`}>
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-t">
        <div className="container mx-auto px-4 py-16">
          <div className="grid gap-8 md:grid-cols-4 text-center">
            {[
              { value: '99.9%', label: 'Uptime Guarantee' },
              { value: '12+', label: 'AI Models Supported' },
              { value: '5ms', label: 'Avg Response Time' },
              { value: '256-bit', label: 'Encryption' },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-3xl md:text-4xl font-bold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-3xl font-bold">Ready to Take Control?</h2>
          <p className="mt-3 text-primary-foreground/80 max-w-lg mx-auto">
            Join thousands of teams using AI Workstation to manage their AI infrastructure efficiently.
          </p>
          <Button size="lg" variant="secondary" className="mt-6 text-base px-8" asChild>
            <Link href="/register">Start Free Today <ArrowRight className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-md bg-primary">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">AI Workstation</span>
            </div>
            <p className="text-sm text-muted-foreground">&copy; 2024 AI Workstation. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
