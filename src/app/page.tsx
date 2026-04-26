'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  LayoutDashboard, FileText, Server, Plug, Bot, Wrench, Settings2,
  Users, BookOpen, FileCheck, Brain, MessageSquare, Search, Bell,
  ChevronRight, Activity, Cpu, HardDrive, Clock, AlertTriangle,
  Eye, Trash2, ArrowUpRight, ArrowDownRight, Zap,
  RefreshCw, TrendingUp, Shield, Globe, Database, Layers,
  Menu, X, ChevronDown, Plus, LogOut, LogIn, UserPlus, Home as HomeIcon,
  Sparkles, Cpu as CpuIcon, Zap as ZapIcon, ArrowRight, Check,
  Mail, Lock, User, EyeOff
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { toast } from 'sonner'
import { StatusBadge } from '@/components/admin/status-badge'
import { RoleBadge } from '@/components/admin/role-badge'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/components/admin/api-fetch'

// ============ Hash Router ============
type Route = 
  | 'home'
  | 'login' 
  | 'register'
  | 'dashboard' | 'models' | 'servers' | 'providers' 
  | 'agents' | 'tools' | 'mcp' | 'users'
  | 'documents' | 'document-status' | 'memory-viewer' | 'chat'

function useHashRouter() {
  const [route, setRoute] = useState<Route>('home')

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.slice(2) || 'home'
      setRoute(hash as Route)
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  const navigate = useCallback((newRoute: Route) => {
    window.location.hash = `#/${newRoute}`
    setRoute(newRoute)
  }, [])

  return { route, navigate }
}

// ============ Auth State ============
interface AuthUser {
  id: string
  name: string
  email: string
  role: string
}

function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true
    try {
      const stored = localStorage.getItem('admin_user')
      if (stored) {
        const parsed = JSON.parse(stored)
        queueMicrotask(() => setUser(parsed))
      }
    } catch {}
    queueMicrotask(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ success: boolean; data: AuthUser }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const userData = res.data
    setUser(userData)
    localStorage.setItem('admin_user', JSON.stringify(userData))
    return userData
  }

  const register = async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ success: boolean; data: AuthUser }>('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const userData = res.data
    setUser(userData)
    localStorage.setItem('admin_user', JSON.stringify(userData))
    return userData
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('admin_user')
  }

  return { user, loading, login, register, logout }
}

// ============ Sidebar Navigation Config ============
interface SidebarItem {
  id: Route
  label: string
  icon: React.ElementType
}

interface SidebarSection {
  title: string
  items: SidebarItem[]
}

const sidebarSections: SidebarSection[] = [
  {
    title: 'CORE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'models', label: 'Models', icon: FileText },
      { id: 'servers', label: 'Servers', icon: Server },
      { id: 'providers', label: 'Providers', icon: Plug },
    ],
  },
  {
    title: 'RESOURCES',
    items: [
      { id: 'agents', label: 'Agents', icon: Bot },
      { id: 'tools', label: 'Tools', icon: Wrench },
      { id: 'mcp', label: 'MCP', icon: Settings2 },
      { id: 'users', label: 'Users', icon: Users },
    ],
  },
  {
    title: 'DATA MANAGEMENT',
    items: [
      { id: 'documents', label: 'Documents', icon: BookOpen },
      { id: 'document-status', label: 'Document Status', icon: FileCheck },
      { id: 'memory-viewer', label: 'Memory Viewer', icon: Brain },
    ],
  },
  {
    title: 'DEVELOPMENT',
    items: [
      { id: 'chat', label: 'Chat', icon: MessageSquare },
    ],
  },
]

// ============ Homepage / Landing Page ============
function HomePage({ navigate }: { navigate: (r: Route) => void }) {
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
            <button onClick={() => navigate('home')} className="text-sm font-medium text-foreground hover:text-primary transition-colors">Home</button>
            <button onClick={() => navigate('dashboard')} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Dashboard</button>
            <button onClick={() => navigate('chat')} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Chat</button>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('login')}>
              <LogIn className="h-4 w-4 mr-2" /> Sign In
            </Button>
            <Button size="sm" onClick={() => navigate('register')}>
              <UserPlus className="h-4 w-4 mr-2" /> Sign Up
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
              <Button size="lg" className="text-base px-8" onClick={() => navigate('register')}>
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8" onClick={() => navigate('login')}>
                Sign In to Dashboard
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
          <Button size="lg" variant="secondary" className="mt-6 text-base px-8" onClick={() => navigate('register')}>
            Start Free Today <ArrowRight className="ml-2 h-5 w-5" />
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

// ============ Login Page ============
function LoginPage({ navigate, login }: { navigate: (r: Route) => void; login: (email: string, password: string) => Promise<AuthUser> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      navigate('dashboard')
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary text-primary-foreground flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary-foreground/20">
            <Zap className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">AI Workstation</span>
        </div>
        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Welcome Back to Your AI Command Center
          </h1>
          <p className="text-lg text-primary-foreground/80">
            Sign in to manage your AI models, servers, agents, and knowledge base from one unified dashboard.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            {[
              { icon: Shield, text: 'Secure Access' },
              { icon: Activity, text: 'Real-time Monitoring' },
              { icon: ZapIcon, text: 'Instant Deployment' },
              { icon: Globe, text: 'Global Infrastructure' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-primary-foreground/10">
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-primary-foreground/60">&copy; 2024 AI Workstation. All rights reserved.</p>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="p-1.5 rounded-lg bg-primary">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">AI Workstation</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight">Sign in to your account</h2>
            <p className="text-muted-foreground mt-2">
              Enter your credentials to access the admin panel
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@aiworkstation.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button type="button" className="text-xs text-primary hover:underline">Forgot password?</button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <LogIn className="h-4 w-4 mr-2" />
              )}
              Sign In
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => { setEmail('admin@aiworkstation.com'); setPassword('admin123') }}>
              Demo Admin
            </Button>
            <Button variant="outline" onClick={() => { setEmail('user@aiworkstation.com'); setPassword('user123') }}>
              Demo User
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <button onClick={() => navigate('register')} className="text-primary hover:underline font-medium">
              Create one
            </button>
          </p>

          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
          >
            <ChevronRight className="h-3 w-3 rotate-180" /> Back to Homepage
          </button>
        </div>
      </div>
    </div>
  )
}

// ============ Registration Page ============
function RegisterPage({ navigate, register }: { navigate: (r: Route) => void; register: (name: string, email: string, password: string) => Promise<AuthUser> }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      await register(name, email, password)
      toast.success('Account created successfully!')
      navigate('dashboard')
    } catch (err: any) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = password.length === 0 ? 0 : password.length < 6 ? 25 : password.length < 10 ? 50 : password.length < 14 ? 75 : 100

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Side - Info */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/90 to-primary text-primary-foreground flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary-foreground/20">
            <Zap className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">AI Workstation</span>
        </div>
        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Start Managing Your AI Infrastructure Today
          </h1>
          <p className="text-lg text-primary-foreground/80">
            Create your account and get instant access to the most powerful AI administration platform.
          </p>
          <div className="space-y-4 pt-4">
            {[
              'Full access to model management & configuration',
              'Real-time server monitoring & alerting',
              'Agent deployment & orchestration tools',
              'Knowledge base with RAG-powered search',
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="p-1 rounded-full bg-primary-foreground/20">
                  <Check className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-primary-foreground/60">&copy; 2024 AI Workstation. All rights reserved.</p>
      </div>

      {/* Right Side - Registration Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="p-1.5 rounded-lg bg-primary">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">AI Workstation</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight">Create your account</h2>
            <p className="text-muted-foreground mt-2">
              Fill in the details below to get started
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[25, 50, 75, 100].map(level => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full ${
                          passwordStrength >= level
                            ? passwordStrength <= 25 ? 'bg-red-500'
                            : passwordStrength <= 50 ? 'bg-amber-500'
                            : passwordStrength <= 75 ? 'bg-sky-500'
                            : 'bg-emerald-500'
                            : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {passwordStrength <= 25 ? 'Weak' : passwordStrength <= 50 ? 'Fair' : passwordStrength <= 75 ? 'Good' : 'Strong'}
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
              {confirmPassword.length > 0 && password !== confirmPassword && (
                <p className="text-xs text-red-600">Passwords do not match</p>
              )}
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <UserPlus className="h-4 w-4 mr-2" />
              )}
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <button onClick={() => navigate('login')} className="text-primary hover:underline font-medium">
              Sign in
            </button>
          </p>

          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
          >
            <ChevronRight className="h-3 w-3 rotate-180" /> Back to Homepage
          </button>
        </div>
      </div>
    </div>
  )
}

// ============ Dashboard Page ============
function DashboardPage() {
  const [stats, setStats] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    apiFetch<{ data: Record<string, number> }>('/api/admin/system')
      .then(r => setStats(r.data || {}))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const metrics = [
    { label: 'Uptime', value: '45d 12h 30m', icon: Clock, color: 'text-emerald-600' },
    { label: 'Recent Errors', value: '2 (last 24h)', icon: AlertTriangle, color: 'text-amber-600' },
    { label: 'API Response Time', value: '142ms avg', icon: Activity, color: 'text-sky-600' },
    { label: 'Database Size', value: '112 KB', icon: Database, color: 'text-violet-600' },
  ]

  const activityData = [
    { action: 'New user registered', user: 'Carol White', time: '2 hours ago', type: 'user' },
    { action: 'Server health check passed', user: 'System', time: '4 hours ago', type: 'system' },
    { action: 'Model updated: GPT-4 Turbo', user: 'Alice Johnson', time: '6 hours ago', type: 'model' },
    { action: 'Provider connected: Google Vertex', user: 'System', time: '1 day ago', type: 'provider' },
    { action: 'Knowledge doc uploaded', user: 'Bob Smith', time: '2 days ago', type: 'document' },
  ]

  const systemStatusData = [
    { service: 'API Server', status: 'healthy', uptime: '99.98%', response: '45ms', icon: Globe },
    { service: 'Database', status: 'healthy', uptime: '99.99%', response: '8ms', icon: Database },
    { service: 'Vector DB', status: 'healthy', uptime: '99.95%', response: '120ms', icon: Layers },
    { service: 'Auth Service', status: 'healthy', uptime: '100%', response: '12ms', icon: Shield },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome to your AI Workstation admin panel</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active Users" value={stats.activeUsers ?? 24} subtitle="Live monitoring" icon={Users} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Servers" value={stats.servers ?? 5} subtitle="Live monitoring" icon={Server} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="AI Models" value={stats.models ?? 12} subtitle="Live monitoring" icon={FileText} iconColor="bg-violet-50 text-violet-600" />
        <StatCard title="System Health" value="98%" subtitle="Live monitoring" icon={Activity} iconColor="bg-emerald-50 text-emerald-600" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="system-status">System Status</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Overview</CardTitle>
              <CardDescription>Key metrics and performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {metrics.map(m => (
                  <div key={m.label} className="flex items-center gap-3 p-4 rounded-lg border bg-muted/30">
                    <m.icon className={`h-5 w-5 ${m.color}`} />
                    <div>
                      <p className="text-sm text-muted-foreground">{m.label}</p>
                      <p className="text-lg font-semibold">{m.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Total Conversations', value: '1,284', change: '+12%', up: true },
                  { label: 'Documents Processed', value: '856', change: '+8%', up: true },
                  { label: 'API Calls Today', value: '3,421', change: '+23%', up: true },
                  { label: 'Error Rate', value: '0.4%', change: '-15%', up: false },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{s.value}</span>
                      <span className={`text-xs flex items-center ${s.up ? 'text-emerald-600' : 'text-red-600'}`}>
                        {s.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {s.change}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Usage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'CPU Usage', value: 59 },
                  { label: 'Memory Usage', value: 74 },
                  { label: 'Disk Usage', value: 42 },
                  { label: 'Network I/O', value: 31 },
                ].map(r => (
                  <div key={r.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{r.label}</span>
                      <span className="font-medium">{r.value}%</span>
                    </div>
                    <Progress value={r.value} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest actions and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityData.map((a, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="p-2 rounded-full bg-muted">
                      {a.type === 'user' && <Users className="h-4 w-4 text-sky-600" />}
                      {a.type === 'system' && <Server className="h-4 w-4 text-emerald-600" />}
                      {a.type === 'model' && <FileText className="h-4 w-4 text-violet-600" />}
                      {a.type === 'provider' && <Plug className="h-4 w-4 text-amber-600" />}
                      {a.type === 'document' && <BookOpen className="h-4 w-4 text-rose-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{a.action}</p>
                      <p className="text-xs text-muted-foreground">by {a.user}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{a.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system-status" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Service Health</CardTitle>
              <CardDescription>Real-time status of all services</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemStatusData.map(s => (
                  <div key={s.service} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <s.icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{s.service}</p>
                        <p className="text-xs text-muted-foreground">Uptime: {s.uptime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">{s.response}</span>
                      <StatusBadge status={s.status} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ============ Models Page ============
function ModelsPage() {
  const [models, setModels] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editModel, setEditModel] = useState<any>(null)
  const [form, setForm] = useState({ name: '', provider: '', version: '', status: 'active', description: '' })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/models${search ? `?search=${search}` : ''}`)
      .then(r => setModels(r.data || []))
      .catch(() => toast.error('Failed to load models'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/models${search ? `?search=${search}` : ''}`)
      .then(r => setModels(r.data || []))
      .catch(() => toast.error('Failed to load models'))
      .finally(() => setLoading(false))
  }, [search])

  const handleSave = async () => {
    try {
      if (editModel) {
        await apiFetch('/api/admin/models', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editModel.id, ...form }) })
        toast.success('Model updated')
      } else {
        await apiFetch('/api/admin/models', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('Model created')
      }
      setShowDialog(false); setEditModel(null); setForm({ name: '', provider: '', version: '', status: 'active', description: '' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this model?')) return
    try { await apiFetch(`/api/admin/models?id=${id}`, { method: 'DELETE' }); toast.success('Model deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Manage AI models and their configurations</h2>
      <Card>
        <CardHeader><CardTitle>Available Models</CardTitle><CardDescription>View and manage all configured AI models</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search models..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Button onClick={() => { setEditModel(null); setForm({ name: '', provider: '', version: '', status: 'active', description: '' }); setShowDialog(true) }}>
              <Plus className="h-4 w-4 mr-1" /> Add Model
            </Button>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Provider</TableHead><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead>Last Updated</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : models.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No models found</TableCell></TableRow>
                : models.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell><TableCell>{m.provider}</TableCell><TableCell>{m.version}</TableCell>
                    <TableCell><StatusBadge status={m.status} /></TableCell><TableCell>{m.lastUpdated}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditModel(m); setForm({ name: m.name, provider: m.provider, version: m.version, status: m.status, description: m.description || '' }); setShowDialog(true) }}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editModel ? 'Edit Model' : 'Add Model'}</DialogTitle><DialogDescription>{editModel ? 'Update model configuration' : 'Add a new AI model to the system'}</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Provider</Label><Input value={form.provider} onChange={e => setForm(f => ({ ...f, provider: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Version</Label><Input value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="deprecated">Deprecated</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editModel ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Servers Page ============
function ServersPage() {
  const [servers, setServers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editServer, setEditServer] = useState<any>(null)
  const [form, setForm] = useState({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/servers${search ? `?search=${search}` : ''}`)
      .then(r => setServers(r.data || []))
      .catch(() => toast.error('Failed to load servers'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/servers${search ? `?search=${search}` : ''}`)
      .then(r => setServers(r.data || []))
      .catch(() => toast.error('Failed to load servers'))
      .finally(() => setLoading(false))
  }, [search])

  const onlineServers = servers.filter(s => s.status === 'online')
  const avgCpu = onlineServers.length ? Math.round(onlineServers.reduce((a, s) => a + s.cpu, 0) / onlineServers.length) : 0
  const avgMemory = onlineServers.length ? Math.round(onlineServers.reduce((a, s) => a + s.memory, 0) / onlineServers.length) : 0

  const handleSave = async () => {
    try {
      if (editServer) {
        await apiFetch('/api/admin/servers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editServer.id, ...form, health: Number(form.health), cpu: Number(form.cpu), memory: Number(form.memory) }) })
        toast.success('Server updated')
      } else {
        await apiFetch('/api/admin/servers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, health: Number(form.health), cpu: Number(form.cpu), memory: Number(form.memory) }) })
        toast.success('Server created')
      }
      setShowDialog(false); setEditServer(null); setForm({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server?')) return
    try { await apiFetch(`/api/admin/servers?id=${id}`, { method: 'DELETE' }); toast.success('Server deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Server Management</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Online Servers" value={`${onlineServers.length}`} subtitle={`Out of ${servers.length} total`} icon={TrendingUp} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Avg CPU Usage" value={`${avgCpu}%`} subtitle="Across online servers" icon={Cpu} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Avg Memory Usage" value={`${avgMemory}%`} subtitle="Across online servers" icon={HardDrive} iconColor="bg-violet-50 text-violet-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Server Status</CardTitle><CardDescription>Real-time status and metrics for all servers</CardDescription></div>
        <Button onClick={() => { setEditServer(null); setForm({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 }); setShowDialog(true) }}><Plus className="h-4 w-4 mr-1" /> Add Server</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search servers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Host</TableHead><TableHead>Status</TableHead><TableHead>Health</TableHead><TableHead>CPU</TableHead><TableHead>Memory</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : servers.length === 0 ? <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No servers found</TableCell></TableRow>
                : servers.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell><TableCell className="text-muted-foreground font-mono text-xs">{s.host}</TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell><span className={s.health > 90 ? 'text-emerald-600' : s.health > 50 ? 'text-amber-600' : 'text-red-600'}>{s.health}%</span></TableCell>
                    <TableCell>{s.cpu}%</TableCell><TableCell>{s.memory}%</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditServer(s); setForm({ name: s.name, host: s.host, status: s.status, health: s.health, cpu: s.cpu, memory: s.memory }); setShowDialog(true) }}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editServer ? 'Edit Server' : 'Add Server'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Host</Label><Input value={form.host} onChange={e => setForm(f => ({ ...f, host: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="online">Online</SelectItem><SelectItem value="offline">Offline</SelectItem><SelectItem value="maintenance">Maintenance</SelectItem></SelectContent></Select></div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Health %</Label><Input type="number" value={form.health} onChange={e => setForm(f => ({ ...f, health: e.target.value }))} /></div>
              <div className="space-y-2"><Label>CPU %</Label><Input type="number" value={form.cpu} onChange={e => setForm(f => ({ ...f, cpu: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Memory %</Label><Input type="number" value={form.memory} onChange={e => setForm(f => ({ ...f, memory: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editServer ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Providers Page ============
function ProvidersPage() {
  const [providers, setProviders] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editProvider, setEditProvider] = useState<any>(null)
  const [form, setForm] = useState({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/providers${search ? `?search=${search}` : ''}`)
      .then(r => setProviders(r.data || []))
      .catch(() => toast.error('Failed to load providers'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/providers${search ? `?search=${search}` : ''}`)
      .then(r => setProviders(r.data || []))
      .catch(() => toast.error('Failed to load providers'))
      .finally(() => setLoading(false))
  }, [search])

  const connected = providers.filter(p => p.status === 'connected')
  const totalModels = providers.reduce((a, p) => a + p.models, 0)

  const handleSave = async () => {
    try {
      if (editProvider) {
        await apiFetch('/api/admin/providers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editProvider.id, ...form, models: Number(form.models) }) })
        toast.success('Provider updated')
      } else {
        await apiFetch('/api/admin/providers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, models: Number(form.models) }) })
        toast.success('Provider created')
      }
      setShowDialog(false); setEditProvider(null); setForm({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this provider?')) return
    try { await apiFetch(`/api/admin/providers?id=${id}`, { method: 'DELETE' }); toast.success('Provider deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Provider Management</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard title="Connected Providers" value={`${connected.length}`} subtitle={`Out of ${providers.length} total`} icon={Plug} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Available Models" value={totalModels} subtitle="Across all providers" icon={FileText} iconColor="bg-violet-50 text-violet-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Provider Configuration</CardTitle><CardDescription>Manage API providers and their credentials</CardDescription></div>
        <Button onClick={() => { setEditProvider(null); setForm({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' }); setShowDialog(true) }}><Plus className="h-4 w-4 mr-1" /> Add Provider</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search providers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead>Models</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : providers.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No providers found</TableCell></TableRow>
                : providers.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell><TableCell>{p.type}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell><TableCell>{p.models} models</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditProvider(p); setForm({ name: p.name, type: p.type, status: p.status, models: p.models, apiKey: p.apiKey || '' }); setShowDialog(true) }}><Settings2 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editProvider ? 'Configure Provider' : 'Add Provider'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Type</Label><Input value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="connected">Connected</SelectItem><SelectItem value="disconnected">Disconnected</SelectItem><SelectItem value="error">Error</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Number of Models</Label><Input type="number" value={form.models} onChange={e => setForm(f => ({ ...f, models: e.target.value }))} /></div>
            <div className="space-y-2"><Label>API Key</Label><Input type="password" value={form.apiKey} onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))} placeholder="sk-***..." /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editProvider ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Users Page ============
function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editUser, setEditUser] = useState<any>(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'user', status: 'active' })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/users${search ? `?search=${search}` : ''}`)
      .then(r => setUsers(r.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/users${search ? `?search=${search}` : ''}`)
      .then(r => setUsers(r.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [search])

  const admins = users.filter(u => u.role === 'admin')
  const active = users.filter(u => u.status === 'active')

  const handleSave = async () => {
    try {
      if (editUser) {
        await apiFetch('/api/admin/users', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editUser.id, ...form }) })
        toast.success('User updated')
      } else {
        await apiFetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('User created')
      }
      setShowDialog(false); setEditUser(null); setForm({ name: '', email: '', role: 'user', status: 'active' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try { await apiFetch(`/api/admin/users?id=${id}`, { method: 'DELETE' }); toast.success('User deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Users" value={users.length} subtitle="All users" icon={Users} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Admins" value={admins.length} subtitle="Admin users" icon={Shield} iconColor="bg-red-50 text-red-600" />
        <StatCard title="Active Users" value={active.length} subtitle="Currently active" icon={Activity} iconColor="bg-emerald-50 text-emerald-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Users</CardTitle><CardDescription>View and manage users</CardDescription></div>
        <Button onClick={() => { setEditUser(null); setForm({ name: '', email: '', role: 'user', status: 'active' }); setShowDialog(true) }}><Plus className="h-4 w-4 mr-1" /> Add User</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Last Login</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : users.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>
                : users.map(u => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell><TableCell>{u.email}</TableCell>
                    <TableCell><RoleBadge role={u.role} /></TableCell><TableCell><StatusBadge status={u.status} /></TableCell><TableCell>{u.lastLogin}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditUser(u); setForm({ name: u.name, email: u.email, role: u.role, status: u.status }); setShowDialog(true) }}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(u.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editUser ? 'Edit User' : 'Add User'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Email</Label><Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Role</Label><Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="user">User</SelectItem><SelectItem value="viewer">Viewer</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editUser ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Generic Resource Page ============
function ResourcePage({ title, description, apiPath, columns, statCards }: {
  title: string; description: string; apiPath: string
  columns: { key: string; label: string; render?: (v: any, item: any) => React.ReactNode }[]
  statCards: { title: string; getValue: (items: any[]) => string | number; subtitle: string; icon: React.ElementType; iconColor: string }[]
}) {
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ data: any[] }>(`${apiPath}${search ? `?search=${search}` : ''}`)
      .then(r => setItems(r.data || []))
      .catch(() => toast.error(`Failed to load ${title.toLowerCase()}`))
      .finally(() => setLoading(false))
  }, [search, apiPath, title])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`${apiPath}${search ? `?search=${search}` : ''}`)
      .then(r => setItems(r.data || []))
      .catch(() => toast.error(`Failed to load ${title.toLowerCase()}`))
      .finally(() => setLoading(false))
  }, [search, apiPath, title])

  const handleDelete = async (id: string) => {
    if (!confirm(`Are you sure you want to delete this ${title.toLowerCase()}?`)) return
    try { await apiFetch(`${apiPath}?id=${id}`, { method: 'DELETE' }); toast.success(`${title} deleted`); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">{title}</h2><p className="text-muted-foreground">{description}</p></div>
      {statCards.length > 0 && (
        <div className={`grid gap-4 ${statCards.length <= 3 ? `md:grid-cols-${statCards.length}` : 'md:grid-cols-2 lg:grid-cols-4'}`}>
          {statCards.map(sc => <StatCard key={sc.title} title={sc.title} value={sc.getValue(items)} subtitle={sc.subtitle} icon={sc.icon} iconColor={sc.iconColor} />)}
        </div>
      )}
      <Card>
        <CardHeader><CardTitle>All {title}</CardTitle><CardDescription>View and manage {title.toLowerCase()}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder={`Search ${title.toLowerCase()}...`} value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow>{columns.map(c => <TableHead key={c.key}>{c.label}</TableHead>)}<TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : items.length === 0 ? <TableRow><TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">No {title.toLowerCase()} found</TableCell></TableRow>
                : items.map(item => (
                  <TableRow key={item.id}>
                    {columns.map(c => <TableCell key={c.key}>{c.render ? c.render(item[c.key], item) : String(item[c.key] ?? '-')}</TableCell>)}
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ Documents Page ============
function DocumentsPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', category: 'general', source: '' })

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    apiFetch<{ data: any[] }>(`/api/admin/documents?${params.toString()}`)
      .then(r => setDocs(r.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false))
  }, [search, category])

  const loadData = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    apiFetch<{ data: any[] }>(`/api/admin/documents?${params.toString()}`)
      .then(r => setDocs(r.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false))
  }, [search, category])

  const handleCreate = async () => {
    try {
      await apiFetch('/api/admin/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      toast.success('Document created'); setShowDialog(false); setForm({ title: '', content: '', category: 'general', source: '' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return
    try { await apiFetch(`/api/admin/documents?id=${id}`, { method: 'DELETE' }); toast.success('Document deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  const activeDocs = docs.filter(d => d.status === 'active')
  const totalChunks = docs.reduce((a, d) => a + d.chunks, 0)

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Knowledge Documents</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Documents" value={docs.length} subtitle="All documents" icon={BookOpen} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Active Documents" value={activeDocs.length} subtitle="Currently active" icon={FileCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Total Chunks" value={totalChunks} subtitle="Indexed segments" icon={Layers} iconColor="bg-violet-50 text-violet-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Document Library</CardTitle><CardDescription>Manage knowledge base documents</CardDescription></div>
        <Button onClick={() => setShowDialog(true)}><Plus className="h-4 w-4 mr-1" /> Upload Document</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
            <Select value={category} onValueChange={setCategory}><SelectTrigger className="w-40"><SelectValue placeholder="All categories" /></SelectTrigger><SelectContent><SelectItem value="">All categories</SelectItem><SelectItem value="general">General</SelectItem><SelectItem value="technical">Technical</SelectItem><SelectItem value="policy">Policy</SelectItem></SelectContent></Select>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Chunks</TableHead><TableHead>Source</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : docs.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No documents found</TableCell></TableRow>
                : docs.map(d => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.title}</TableCell><TableCell>{d.category}</TableCell>
                    <TableCell><StatusBadge status={d.status} /></TableCell><TableCell>{d.chunks}</TableCell>
                    <TableCell className="text-muted-foreground">{d.source || '-'}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(d.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Content</Label><Textarea rows={8} value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Category</Label><Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="general">General</SelectItem><SelectItem value="technical">Technical</SelectItem><SelectItem value="policy">Policy</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label>Source</Label><Input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleCreate}>Create</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Document Status Page ============
function DocumentStatusPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ data: any[] }>('/api/admin/documents')
      .then(r => setDocs(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const statusCounts = {
    active: docs.filter(d => d.status === 'active').length,
    processing: docs.filter(d => d.status === 'processing').length,
    error: docs.filter(d => d.status === 'error').length,
    archived: docs.filter(d => d.status === 'archived').length,
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Document Status</h2><p className="text-muted-foreground">Monitor document processing pipeline</p></div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active" value={statusCounts.active} subtitle="Ready for use" icon={FileCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Processing" value={statusCounts.processing} subtitle="Being indexed" icon={RefreshCw} iconColor="bg-blue-50 text-blue-600" />
        <StatCard title="Errors" value={statusCounts.error} subtitle="Needs attention" icon={AlertTriangle} iconColor="bg-red-50 text-red-600" />
        <StatCard title="Archived" value={statusCounts.archived} subtitle="Inactive" icon={BookOpen} iconColor="bg-gray-50 text-gray-600" />
      </div>
      <Card>
        <CardHeader><CardTitle>Processing Pipeline</CardTitle><CardDescription>Document lifecycle status</CardDescription></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? <p className="text-center text-muted-foreground py-8">Loading...</p>
            : docs.length === 0 ? <p className="text-center text-muted-foreground py-8">No documents</p>
            : docs.map(d => (
              <div key={d.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium">{d.title}</p>
                  <p className="text-xs text-muted-foreground">{d.category} &bull; {d.chunks} chunks &bull; {d.size ? `${(d.size / 1024).toFixed(1)} KB` : 'N/A'}</p>
                </div>
                <StatusBadge status={d.status} />
                {d.status === 'processing' && <Progress value={45} className="w-24 h-2" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ Memory Viewer Page ============
function MemoryViewerPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ data: any }>('/api/admin/system')
      .then(() => {
        setSessions([
          { id: 'sess-1', title: 'API Integration Help', messages: 8, lastActive: '2 hours ago', tokens: 1240 },
          { id: 'sess-2', title: 'Model Configuration', messages: 5, lastActive: '4 hours ago', tokens: 890 },
          { id: 'sess-3', title: 'Server Troubleshooting', messages: 12, lastActive: '1 day ago', tokens: 2100 },
        ])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Memory Viewer</h2><p className="text-muted-foreground">Inspect conversation memory and context</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Active Sessions" value={sessions.length} subtitle="In memory" icon={Brain} iconColor="bg-violet-50 text-violet-600" />
        <StatCard title="Total Messages" value={sessions.reduce((a, s) => a + s.messages, 0)} subtitle="All sessions" icon={MessageSquare} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Total Tokens" value={sessions.reduce((a, s) => a + s.tokens, 0).toLocaleString()} subtitle="Token usage" icon={Zap} iconColor="bg-amber-50 text-amber-600" />
      </div>
      <Card>
        <CardHeader><CardTitle>Conversation Sessions</CardTitle><CardDescription>Active conversation memory</CardDescription></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loading ? <p className="text-center text-muted-foreground py-8">Loading...</p>
            : sessions.map(s => (
              <div key={s.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                  <div><p className="text-sm font-medium">{s.title}</p><p className="text-xs text-muted-foreground">{s.messages} messages &bull; {s.tokens} tokens</p></div>
                </div>
                <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{s.lastActive}</span><ChevronRight className="h-4 w-4 text-muted-foreground" /></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ Chat Page ============
function ChatPage() {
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

// ============ Admin Layout (Sidebar + Header + Content) ============
function AdminLayout({ route, navigate, user, logout }: { route: Route; navigate: (r: Route) => void; user: AuthUser; logout: () => void }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [logsOpen, setLogsOpen] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [showUserMenu, setShowUserMenu] = useState(false)

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString()
    setLogs(prev => [`[${time}] ${msg}`, ...prev].slice(0, 50))
  }

  const renderPage = () => {
    switch (route) {
      case 'dashboard': return <DashboardPage />
      case 'models': return <ModelsPage />
      case 'servers': return <ServersPage />
      case 'providers': return <ProvidersPage />
      case 'users': return <UsersPage />
      case 'agents': return (
        <ResourcePage
          title="Agents" description="Manage AI agents and their configurations" apiPath="/api/admin/agents"
          columns={[
            { key: 'name', label: 'Name', render: (v) => <span className="font-medium">{v}</span> },
            { key: 'type', label: 'Type' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
            { key: 'model', label: 'Model', render: (v) => v || '-' },
            { key: 'description', label: 'Description', render: (v) => v ? <span className="text-muted-foreground text-xs truncate max-w-[200px] block">{v}</span> : '-' },
          ]}
          statCards={[
            { title: 'Total Agents', getValue: (items) => items.length, subtitle: 'All agents', icon: Bot, iconColor: 'bg-sky-50 text-sky-600' },
            { title: 'Active', getValue: (items) => items.filter(i => i.status === 'active').length, subtitle: 'Running', icon: Activity, iconColor: 'bg-emerald-50 text-emerald-600' },
            { title: 'Training', getValue: (items) => items.filter(i => i.status === 'training').length, subtitle: 'In progress', icon: RefreshCw, iconColor: 'bg-blue-50 text-blue-600' },
          ]}
        />
      )
      case 'tools': return (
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
      case 'mcp': return (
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
      case 'documents': return <DocumentsPage />
      case 'document-status': return <DocumentStatusPage />
      case 'memory-viewer': return <MemoryViewerPage />
      case 'chat': return <ChatPage />
      default: return <DashboardPage />
    }
  }

  const handleNavigate = (id: Route) => {
    navigate(id)
    addLog(`Navigated to ${id.replace('-', ' ')}`)
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} border-r bg-card transition-all duration-300 overflow-hidden flex-shrink-0`}>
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
                    const isActive = route === item.id
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavigate(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                          isActive ? 'bg-accent text-accent-foreground font-medium' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                        }`}
                      >
                        <item.icon className="h-4 w-4" />{item.label}
                      </button>
                    )
                  })}
                </div>
              ))}
            </nav>
          </ScrollArea>
          <div className="p-3 border-t">
            <div className="flex items-center gap-2 p-2">
              <Avatar className="h-8 w-8"><AvatarFallback className="text-xs">{user.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback></Avatar>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{user.name}</p><p className="text-xs text-muted-foreground truncate">{user.role}</p></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b flex items-center justify-between px-4 bg-card">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <button onClick={() => navigate('home')} className="hover:text-foreground transition-colors">Home</button>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium capitalize">{route.replace('-', ' ')}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search... Ctrl+K" className="pl-9 w-56 h-8 text-sm" />
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" /><span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-500" />
            </Button>
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Avatar className="h-8 w-8"><AvatarFallback className="text-xs">{user.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback></Avatar>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border bg-card shadow-lg z-50">
                  <div className="p-3 border-b">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => { navigate('home'); setShowUserMenu(false) }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
                    ><HomeIcon className="h-4 w-4" /> Homepage</button>
                    <button
                      onClick={() => { logout(); navigate('login'); setShowUserMenu(false) }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent text-red-600 transition-colors"
                    ><LogOut className="h-4 w-4" /> Sign Out</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">{renderPage()}</div>
        </div>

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
      </main>
    </div>
  )
}

// ============ Main App Component ============
export default function Home() {
  const { route, navigate } = useHashRouter()
  const { user, loading, login, register, logout } = useAuth()

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClick = () => {}
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="p-3 rounded-xl bg-primary/10 w-fit mx-auto"><Zap className="h-8 w-8 text-primary animate-pulse" /></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Public pages (no auth required)
  if (route === 'home') return <HomePage navigate={navigate} />
  if (route === 'login') return <LoginPage navigate={navigate} login={login} />
  if (route === 'register') return <RegisterPage navigate={navigate} register={register} />

  // Admin pages (auth required)
  if (!user) {
    // Redirect to login if not authenticated
    return <LoginPage navigate={navigate} login={login} />
  }

  return <AdminLayout route={route} navigate={navigate} user={user} logout={logout} />
}
