import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function POST() {
  try {
    // Clear all existing data in reverse dependency order
    await db.conversationMessage.deleteMany()
    await db.conversationSession.deleteMany()
    await db.auditLog.deleteMany()
    await db.systemMetric.deleteMany()
    await db.knowledgeDoc.deleteMany()
    await db.mCPConfig.deleteMany()
    await db.tool.deleteMany()
    await db.agent.deleteMany()
    await db.adminUser.deleteMany()
    await db.provider.deleteMany()
    await db.server.deleteMany()
    await db.aIModel.deleteMany()

    // Seed AI Models
    await db.aIModel.createMany({
      data: [
        {
          name: 'GPT-4 Turbo',
          provider: 'OpenAI',
          version: '2024-04',
          status: 'active',
          description: 'Most capable OpenAI model with 128K context window',
          lastUpdated: '2024-04-27',
        },
        {
          name: 'Claude 3.5',
          provider: 'Anthropic',
          version: 'v3.5',
          status: 'active',
          description: 'Advanced reasoning model with strong coding abilities',
          lastUpdated: '2024-04-26',
        },
        {
          name: 'Gemini Pro',
          provider: 'Google',
          version: 'v1.5',
          status: 'active',
          description: 'Google multimodal model with 1M context window',
          lastUpdated: '2024-04-25',
        },
        {
          name: 'Mistral Large',
          provider: 'Mistral',
          version: 'v2',
          status: 'inactive',
          description: 'Mistral flagship model for complex tasks',
          lastUpdated: '2024-04-20',
        },
        {
          name: 'Llama 3',
          provider: 'Meta',
          version: '70b',
          status: 'active',
          description: 'Open-source model with competitive performance',
          lastUpdated: '2024-04-18',
        },
        {
          name: 'Cohere Command',
          provider: 'Cohere',
          version: 'R+',
          status: 'active',
          description: 'Enterprise-grade model optimized for RAG',
          lastUpdated: '2024-04-22',
        },
      ],
    })

    // Seed Servers
    await db.server.createMany({
      data: [
        {
          name: 'Primary Workstation',
          host: 'api.example.com:3000',
          status: 'online',
          health: 98,
          cpu: 45,
          memory: 62,
        },
        {
          name: 'Processing Server',
          host: 'processor.example.com:8000',
          status: 'online',
          health: 92,
          cpu: 72,
          memory: 85,
        },
        {
          name: 'Backup Server',
          host: 'backup.example.com:3001',
          status: 'offline',
          health: 0,
          cpu: 0,
          memory: 0,
        },
      ],
    })

    // Seed Providers
    await db.provider.createMany({
      data: [
        {
          name: 'OpenAI',
          type: 'LLM Provider',
          status: 'connected',
          models: 5,
          apiKey: 'sk-****...****',
        },
        {
          name: 'Anthropic',
          type: 'LLM Provider',
          status: 'connected',
          models: 3,
          apiKey: 'sk-ant-****...****',
        },
        {
          name: 'Google Vertex',
          type: 'LLM Provider',
          status: 'connected',
          models: 2,
          apiKey: 'AIza****...****',
        },
        {
          name: 'Mistral AI',
          type: 'LLM Provider',
          status: 'disconnected',
          models: 1,
        },
      ],
    })

    // Seed Admin Users
    await db.adminUser.createMany({
      data: [
        {
          name: 'Alice Johnson',
          email: 'alice@example.com',
          role: 'admin',
          status: 'active',
          joined: '2024-01-15',
          lastLogin: '2024-04-27',
        },
        {
          name: 'Bob Smith',
          email: 'bob@example.com',
          role: 'user',
          status: 'active',
          joined: '2024-02-20',
          lastLogin: '2024-04-26',
        },
        {
          name: 'Carol White',
          email: 'carol@example.com',
          role: 'user',
          status: 'inactive',
          joined: '2024-03-10',
          lastLogin: '2024-04-15',
        },
      ],
    })

    // Seed Agents
    await db.agent.createMany({
      data: [
        {
          name: 'Code Assistant',
          type: 'assistant',
          status: 'active',
          description: 'Helps with code generation and debugging',
          model: 'GPT-4 Turbo',
        },
        {
          name: 'Data Analyzer',
          type: 'assistant',
          status: 'active',
          description: 'Analyzes data and generates reports',
          model: 'Claude 3.5',
        },
        {
          name: 'Document Processor',
          type: 'tool',
          status: 'inactive',
          description: 'Processes and indexes documents for RAG',
          model: 'Gemini Pro',
        },
        {
          name: 'Chat Support',
          type: 'assistant',
          status: 'active',
          description: 'Provides conversational support and Q&A',
          model: 'Claude 3.5',
        },
      ],
    })

    // Seed Tools
    await db.tool.createMany({
      data: [
        {
          name: 'Web Search',
          type: 'utility',
          status: 'active',
          description: 'Search the web for real-time information',
          version: '2.1',
        },
        {
          name: 'Code Execution',
          type: 'integration',
          status: 'active',
          description: 'Execute code in sandboxed environments',
          version: '1.5',
        },
        {
          name: 'File Manager',
          type: 'utility',
          status: 'active',
          description: 'Upload, download, and manage files',
          version: '1.2',
        },
        {
          name: 'API Gateway',
          type: 'integration',
          status: 'active',
          description: 'Route and manage API requests',
          version: '3.0',
        },
      ],
    })

    // Seed MCP Configs
    await db.mCPConfig.createMany({
      data: [
        {
          name: 'Context Provider',
          type: 'context',
          status: 'active',
          description: 'Provides contextual information for model interactions',
          endpoint: 'https://mcp.example.com/context',
        },
        {
          name: 'Tool Registry',
          type: 'tool',
          status: 'active',
          description: 'Registry of available tools and their schemas',
          endpoint: 'https://mcp.example.com/tools',
        },
        {
          name: 'Resource Manager',
          type: 'resource',
          status: 'active',
          description: 'Manages shared resources and memory allocation',
          endpoint: 'https://mcp.example.com/resources',
        },
      ],
    })

    // Seed Knowledge Docs
    await db.knowledgeDoc.createMany({
      data: [
        {
          title: 'API Documentation',
          content:
            'Comprehensive API documentation covering all endpoints, authentication methods, rate limits, and usage examples for the AI Workstation platform.',
          category: 'general',
          source: 'internal',
          status: 'active',
          size: 245760,
          chunks: 48,
          isActive: true,
        },
        {
          title: 'User Guide',
          content:
            'Step-by-step user guide for navigating the AI Workstation admin panel, configuring models, managing agents, and monitoring system health.',
          category: 'general',
          source: 'internal',
          status: 'active',
          size: 184320,
          chunks: 36,
          isActive: true,
        },
        {
          title: 'System Architecture',
          content:
            'Technical documentation describing the system architecture, microservices design, database schema, API gateway configuration, and deployment topology.',
          category: 'technical',
          source: 'engineering',
          status: 'active',
          size: 327680,
          chunks: 62,
          isActive: true,
        },
        {
          title: 'Security Policies',
          content:
            'Security policies and procedures covering data encryption, access control, API key management, audit logging, and compliance requirements.',
          category: 'policy',
          source: 'security',
          status: 'active',
          size: 153600,
          chunks: 28,
          isActive: true,
        },
      ],
    })

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully with sample data',
    })
  } catch (error) {
    console.error('[SEED_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to seed database' },
      { status: 500 }
    )
  }
}
