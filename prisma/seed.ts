import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...\n");

  // ── Delete existing data in correct order (respect foreign key constraints) ──
  console.log("🗑️  Clearing existing data...");

  // Delete child records first (ConversationMessage references ConversationSession)
  await prisma.conversationMessage.deleteMany();
  await prisma.conversationSession.deleteMany();

  // Independent models — order doesn't matter but be explicit
  await prisma.auditLog.deleteMany();
  await prisma.systemMetric.deleteMany();
  await prisma.knowledgeDoc.deleteMany();
  await prisma.mCPConfig.deleteMany();
  await prisma.tool.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.adminUser.deleteMany();
  await prisma.provider.deleteMany();
  await prisma.server.deleteMany();
  await prisma.aIModel.deleteMany();

  console.log("✅ Existing data cleared.\n");

  // ── AI Models ──
  console.log("📦 Seeding AI Models...");
  const aiModels = await Promise.all([
    prisma.aIModel.create({
      data: {
        name: "GPT-4 Turbo",
        provider: "OpenAI",
        version: "2024-04-09",
        status: "active",
        lastUpdated: "2024-04-15",
      },
    }),
    prisma.aIModel.create({
      data: {
        name: "Claude 3.5",
        provider: "Anthropic",
        version: "3.5",
        status: "active",
        lastUpdated: "2024-04-10",
      },
    }),
    prisma.aIModel.create({
      data: {
        name: "Gemini Pro",
        provider: "Google",
        version: "1.0",
        status: "active",
        lastUpdated: "2024-04-08",
      },
    }),
    prisma.aIModel.create({
      data: {
        name: "Mistral Large",
        provider: "Mistral",
        version: "2402",
        status: "inactive",
        lastUpdated: "2024-03-20",
      },
    }),
    prisma.aIModel.create({
      data: {
        name: "Llama 3",
        provider: "Meta",
        version: "3.0",
        status: "active",
        lastUpdated: "2024-04-05",
      },
    }),
    prisma.aIModel.create({
      data: {
        name: "Cohere Command",
        provider: "Cohere",
        version: "v1",
        status: "active",
        lastUpdated: "2024-04-12",
      },
    }),
  ]);
  console.log(`   ✅ ${aiModels.length} AI Models created`);

  // ── Servers ──
  console.log("📦 Seeding Servers...");
  const servers = await Promise.all([
    prisma.server.create({
      data: {
        name: "Primary Workstation",
        host: "api.example.com:3000",
        status: "online",
        health: 98,
        cpu: 45,
        memory: 62,
      },
    }),
    prisma.server.create({
      data: {
        name: "Processing Server",
        host: "processor.example.com:8000",
        status: "online",
        health: 92,
        cpu: 72,
        memory: 85,
      },
    }),
    prisma.server.create({
      data: {
        name: "Backup Server",
        host: "backup.example.com:3001",
        status: "offline",
        health: 0,
        cpu: 0,
        memory: 0,
      },
    }),
  ]);
  console.log(`   ✅ ${servers.length} Servers created`);

  // ── Providers ──
  console.log("📦 Seeding Providers...");
  const providers = await Promise.all([
    prisma.provider.create({
      data: {
        name: "OpenAI",
        type: "LLM Provider",
        status: "connected",
        models: 5,
        apiKey: "sk-***...3a7f",
      },
    }),
    prisma.provider.create({
      data: {
        name: "Anthropic",
        type: "LLM Provider",
        status: "connected",
        models: 3,
        apiKey: "sk-ant-***...8b2c",
      },
    }),
    prisma.provider.create({
      data: {
        name: "Google Vertex",
        type: "LLM Provider",
        status: "connected",
        models: 2,
        apiKey: "ai-***...5d1e",
      },
    }),
    prisma.provider.create({
      data: {
        name: "Mistral AI",
        type: "LLM Provider",
        status: "disconnected",
        models: 1,
        apiKey: null,
      },
    }),
  ]);
  console.log(`   ✅ ${providers.length} Providers created`);

  // ── Admin Users ──
  console.log("📦 Seeding Admin Users...");
  const adminUsers = await Promise.all([
    prisma.adminUser.create({
      data: {
        name: "Alice Johnson",
        email: "alice@example.com",
        role: "admin",
        status: "active",
        joined: "2024-01-15",
        lastLogin: "2024-04-17",
      },
    }),
    prisma.adminUser.create({
      data: {
        name: "Bob Smith",
        email: "bob@example.com",
        role: "user",
        status: "active",
        joined: "2024-02-20",
        lastLogin: "2024-04-16",
      },
    }),
    prisma.adminUser.create({
      data: {
        name: "Carol White",
        email: "carol@example.com",
        role: "user",
        status: "inactive",
        joined: "2024-03-10",
        lastLogin: "2024-04-10",
      },
    }),
  ]);
  console.log(`   ✅ ${adminUsers.length} Admin Users created`);

  // ── Agents ──
  console.log("📦 Seeding Agents...");
  const agents = await Promise.all([
    prisma.agent.create({
      data: {
        name: "Code Assistant",
        type: "assistant",
        status: "active",
        description: "Helps with code generation and review",
        model: "GPT-4 Turbo",
      },
    }),
    prisma.agent.create({
      data: {
        name: "Data Analyzer",
        type: "assistant",
        status: "active",
        description: "Analyzes and processes data",
        model: "Claude 3.5",
      },
    }),
    prisma.agent.create({
      data: {
        name: "Document Processor",
        type: "tool",
        status: "inactive",
        description: "Processes and indexes documents",
        model: null,
      },
    }),
    prisma.agent.create({
      data: {
        name: "Chat Support",
        type: "assistant",
        status: "active",
        description: "Provides chat support",
        model: "Gemini Pro",
      },
    }),
  ]);
  console.log(`   ✅ ${agents.length} Agents created`);

  // ── Tools ──
  console.log("📦 Seeding Tools...");
  const tools = await Promise.all([
    prisma.tool.create({
      data: {
        name: "Web Search",
        type: "utility",
        status: "active",
        description: "Search the web for information",
        version: "2.1",
      },
    }),
    prisma.tool.create({
      data: {
        name: "Code Execution",
        type: "integration",
        status: "active",
        description: "Execute code in sandbox",
        version: "1.5",
      },
    }),
    prisma.tool.create({
      data: {
        name: "File Manager",
        type: "utility",
        status: "active",
        description: "Manage file operations",
        version: "1.2",
      },
    }),
    prisma.tool.create({
      data: {
        name: "API Gateway",
        type: "integration",
        status: "active",
        description: "Route and manage API calls",
        version: "3.0",
      },
    }),
  ]);
  console.log(`   ✅ ${tools.length} Tools created`);

  // ── MCP Configs ──
  console.log("📦 Seeding MCP Configs...");
  const mcpConfigs = await Promise.all([
    prisma.mCPConfig.create({
      data: {
        name: "Context Provider",
        type: "context",
        status: "active",
        description: "Provides context for conversations",
        endpoint: "/api/context",
      },
    }),
    prisma.mCPConfig.create({
      data: {
        name: "Tool Registry",
        type: "tool",
        status: "active",
        description: "Registry of available tools",
        endpoint: "/api/tools/registry",
      },
    }),
    prisma.mCPConfig.create({
      data: {
        name: "Resource Manager",
        type: "resource",
        status: "active",
        description: "Manages system resources",
        endpoint: "/api/resources",
      },
    }),
  ]);
  console.log(`   ✅ ${mcpConfigs.length} MCP Configs created`);

  // ── Knowledge Documents ──
  console.log("📦 Seeding Knowledge Documents...");
  const knowledgeDocs = await Promise.all([
    prisma.knowledgeDoc.create({
      data: {
        title: "API Documentation",
        content:
          "Complete API reference for the AI Workstation system. Covers all REST endpoints, authentication, rate limiting, and error handling.",
        category: "technical",
        source: "internal",
        status: "active",
        size: 45200,
        chunks: 12,
      },
    }),
    prisma.knowledgeDoc.create({
      data: {
        title: "User Guide",
        content:
          "Getting started guide for new users. Covers setup, configuration, and basic usage patterns.",
        category: "general",
        source: "internal",
        status: "active",
        size: 28400,
        chunks: 8,
      },
    }),
    prisma.knowledgeDoc.create({
      data: {
        title: "System Architecture",
        content:
          "Overview of the system architecture. Includes component diagrams, data flow, and integration points.",
        category: "technical",
        source: "internal",
        status: "active",
        size: 36800,
        chunks: 10,
      },
    }),
    prisma.knowledgeDoc.create({
      data: {
        title: "Security Policies",
        content:
          "Security guidelines and compliance. Covers access control, data encryption, and audit requirements.",
        category: "policy",
        source: "internal",
        status: "active",
        size: 15600,
        chunks: 5,
      },
    }),
  ]);
  console.log(`   ✅ ${knowledgeDocs.length} Knowledge Documents created`);

  // ── System Metrics ──
  console.log("📦 Seeding System Metrics...");
  const systemMetrics = await Promise.all([
    prisma.systemMetric.create({
      data: {
        metricType: "cpu",
        metricName: "CPU Usage",
        value: 45.2,
        unit: "%",
      },
    }),
    prisma.systemMetric.create({
      data: {
        metricType: "memory",
        metricName: "Memory Usage",
        value: 68.7,
        unit: "%",
      },
    }),
    prisma.systemMetric.create({
      data: {
        metricType: "disk",
        metricName: "Disk Usage",
        value: 52.1,
        unit: "%",
      },
    }),
    prisma.systemMetric.create({
      data: {
        metricType: "network",
        metricName: "Network I/O",
        value: 124.5,
        unit: "MB/s",
      },
    }),
    prisma.systemMetric.create({
      data: {
        metricType: "api_response",
        metricName: "API Response Time",
        value: 142.0,
        unit: "ms",
      },
    }),
  ]);
  console.log(`   ✅ ${systemMetrics.length} System Metrics created`);

  // ── Audit Logs ──
  console.log("📦 Seeding Audit Logs...");
  const auditLogs = await Promise.all([
    prisma.auditLog.create({
      data: {
        action: "LOGIN",
        resource: "auth",
        details: "Alice Johnson logged in",
        userId: adminUsers[0].id,
        status: "success",
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "CREATE",
        resource: "agent",
        details: "Created agent: Code Assistant",
        userId: adminUsers[0].id,
        status: "success",
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "UPDATE",
        resource: "provider",
        details: "Updated provider: OpenAI API key",
        userId: adminUsers[0].id,
        status: "success",
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "DELETE",
        resource: "knowledge_doc",
        details: "Attempted to delete archived document",
        userId: adminUsers[1].id,
        status: "failure",
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "CONFIG_CHANGE",
        resource: "mcp_config",
        details: "Updated MCP endpoint for Context Provider",
        userId: adminUsers[0].id,
        status: "success",
      },
    }),
  ]);
  console.log(`   ✅ ${auditLogs.length} Audit Logs created`);

  // ── Summary ──
  console.log("\n🎉 Seeding complete!\n");
  console.log("═══════════════════════════════════════");
  console.log("  Summary of seeded data:");
  console.log("═══════════════════════════════════════");
  console.log(`  AI Models          : ${aiModels.length}`);
  console.log(`  Servers            : ${servers.length}`);
  console.log(`  Providers          : ${providers.length}`);
  console.log(`  Admin Users        : ${adminUsers.length}`);
  console.log(`  Agents             : ${agents.length}`);
  console.log(`  Tools              : ${tools.length}`);
  console.log(`  MCP Configs        : ${mcpConfigs.length}`);
  console.log(`  Knowledge Docs     : ${knowledgeDocs.length}`);
  console.log(`  System Metrics     : ${systemMetrics.length}`);
  console.log(`  Audit Logs         : ${auditLogs.length}`);
  console.log("═══════════════════════════════════════\n");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
