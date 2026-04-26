import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    // Count records from all tables
    const [
      modelCount,
      serverCount,
      providerCount,
      userCount,
      agentCount,
      toolCount,
      mcpCount,
      docCount,
      metricCount,
      auditCount,
      sessionCount,
    ] = await Promise.all([
      db.aIModel.count(),
      db.server.count(),
      db.provider.count(),
      db.adminUser.count(),
      db.agent.count(),
      db.tool.count(),
      db.mCPConfig.count(),
      db.knowledgeDoc.count(),
      db.systemMetric.count(),
      db.auditLog.count(),
      db.conversationSession.count(),
    ])

    // Calculate DB file size
    let dbSize = 0
    try {
      const dbPath = path.join(process.cwd(), 'db', 'custom.db')
      if (fs.existsSync(dbPath)) {
        const stats = fs.statSync(dbPath)
        dbSize = stats.size
      }
    } catch {
      // ignore
    }

    // Get recent metrics for overview
    const recentMetrics = await db.systemMetric.findMany({
      where: {
        timestamp: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
      orderBy: { timestamp: 'desc' },
      take: 100,
    })

    // Calculate average API response time from recent metrics
    const apiMetrics = recentMetrics.filter(
      (m) => m.metricType === 'api_response'
    )
    const avgResponseTime =
      apiMetrics.length > 0
        ? Math.round(
            apiMetrics.reduce((sum, m) => sum + m.value, 0) /
              apiMetrics.length
          )
        : 45

    // Count errors from recent metrics
    const errorCount = recentMetrics.filter(
      (m) => m.metricType === 'error'
    ).length

    // Compute uptime percentage (from metrics or default)
    const uptimeMetrics = recentMetrics.filter(
      (m) => m.metricType === 'uptime'
    )
    const uptime =
      uptimeMetrics.length > 0
        ? Math.round(
            uptimeMetrics.reduce((sum, m) => sum + m.value, 0) /
              uptimeMetrics.length
          )
        : 99.9

    // Test database connectivity
    let dbHealthy = false
    try {
      await db.$queryRaw`SELECT 1`
      dbHealthy = true
    } catch {
      dbHealthy = false
    }

    const data = {
      status: 'operational',
      identity: {
        name: 'AI Workstation',
        version: '1.0.0',
      },
      components: {
        api: { status: 'healthy', responseTime: avgResponseTime },
        database: {
          status: dbHealthy ? 'healthy' : 'unhealthy',
          size: dbSize,
        },
      },
      counts: {
        models: modelCount,
        servers: serverCount,
        providers: providerCount,
        users: userCount,
        agents: agentCount,
        tools: toolCount,
        mcpConfigs: mcpCount,
        documents: docCount,
        metrics: metricCount,
        auditLogs: auditCount,
        sessions: sessionCount,
      },
      overview: {
        uptime,
        errors: errorCount,
        responseTime: avgResponseTime,
        dbSize,
        dbSizeFormatted:
          dbSize > 1024 * 1024
            ? `${(dbSize / (1024 * 1024)).toFixed(2)} MB`
            : `${(dbSize / 1024).toFixed(2)} KB`,
      },
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[SYSTEM_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch system status' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { metricType, metricName, value, unit } = body

    if (!metricType || !metricName || value === undefined) {
      return NextResponse.json(
        {
          success: false,
          error: 'metricType, metricName, and value are required',
        },
        { status: 400 }
      )
    }

    const metric = await db.systemMetric.create({
      data: {
        metricType,
        metricName,
        value: parseFloat(String(value)),
        unit: unit || '%',
      },
    })

    return NextResponse.json({ success: true, data: metric }, { status: 201 })
  } catch (error) {
    console.error('[SYSTEM_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to record metric' },
      { status: 500 }
    )
  }
}
