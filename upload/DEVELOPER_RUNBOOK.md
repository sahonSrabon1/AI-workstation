# ZombieCoder LLM Orchestrator - Developer Runbook

## সিস্টেম পরিচিতি (System Introduction)

**Owner:** Sahon Srabon  
**Organization:** Developer Zone  
**Location:** 235 South Pirarbag, Amtala Bazar, Mirpur - 60 feet, Dhaka, Bangladesh  
**Contact:** +880 1323-626282 | infi@zombiecoder.my.id  
**Website:** https://zombiecoder.my.id/

---

## Table of Contents

1. [What We Built](#what-we-built)
2. [Why We Built It](#why-we-built-it)
3. [How We Built It](#how-we-built-it)
4. [Dependencies & Justifications](#dependencies--justifications)
5. [Architecture Overview](#architecture-overview)
6. [API Reference](#api-reference)
7. [Database Schema](#database-schema)
8. [Key Features Implementation](#key-features-implementation)
9. [Troubleshooting Guide](#troubleshooting-guide)
10. [Development Workflow](#development-workflow)

---

## What We Built

ZombieCoder LLM Orchestrator is a production-ready, enterprise-grade AI orchestration system that provides:

1. **LLM Chat Interface** - Real-time streaming chat with identity-aware system prompts
2. **RAG (Retrieval-Augmented Generation)** - Knowledge base integration for contextual responses
3. **Hallucination Prevention** - Similarity and confidence scoring with automatic disclaimers
4. **Identity Management** - Digital sovereignty with fs.watch monitoring
5. **Audit Logging** - Comprehensive activity tracking for ethical compliance
6. **Vector Database Service** - ChromaDB-backed semantic search microservice

### Core Philosophy

This system follows the **Agent Intent & Ethical Constraint Framework**:

- **No File Destruction** - Protecting user data is paramount
- **No Unauthorized Changes** - All modifications require explicit confirmation
- **Honesty in Knowledge Gaps** - Clear communication of capabilities
- **Transparency in Limitations** - Never exaggerate or fake behaviors

---

## Why We Built It

### Problem Statement

Traditional LLM implementations suffer from:
- Lack of identity consistency
- Hallucinations without detection
- No audit trail for compliance
- Poor integration with knowledge bases
- No ethical guardrails

### Solution Approach

We implemented a **Sovereignty Protocol** with three layers:

| Layer | Method | Purpose |
|-------|--------|---------|
| API Level Integrity | HTTP Header Injection | Digital signature on every response |
| Immutable Identity | fs.watch Monitoring | Real-time identity file protection |
| Identity Anchoring | SystemMessagePromptTemplate | Consistent LLM behavior |

---

## How We Built It

### Technology Stack Selection

#### Frontend (Next.js 16)
- **Framework:** Next.js 16 with App Router
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4
- **Components:** shadcn/ui (New York style)
- **Icons:** Lucide React

**Justification:** Next.js 16 provides server-side rendering, API routes, and optimal performance out of the box. TypeScript ensures type safety. shadcn/ui offers accessible, customizable components.

#### Backend (Next.js API Routes)
- **LLM SDK:** z-ai-web-dev-sdk
- **Validation:** Zod
- **ORM:** Prisma
- **Database:** SQLite

**Justification:** Using Next.js API routes eliminates the need for a separate backend server. z-ai-web-dev-sdk provides unified access to LLM capabilities. Prisma with SQLite offers a simple yet powerful database solution.

#### Vector DB Service (Bun + Hono)
- **Runtime:** Bun
- **Framework:** Hono
- **Vector DB:** ChromaDB

**Justification:** Bun provides superior performance for the vector operations. Hono is lightweight and fast. ChromaDB is open-source and easy to set up.

---

## Dependencies & Justifications

### Production Dependencies

| Package | Version | Purpose | Justification |
|---------|---------|---------|---------------|
| `next` | ^16.1.1 | Web framework | App Router, SSR, API routes |
| `react` | ^19.0.0 | UI library | Component-based architecture |
| `z-ai-web-dev-sdk` | ^0.0.17 | LLM integration | Unified AI capabilities |
| `@prisma/client` | ^6.11.1 | Database ORM | Type-safe queries |
| `zod` | ^4.0.2 | Schema validation | Runtime type checking |
| `chromadb` | ^2.3.0 | Vector database | Semantic search |
| `hono` | ^4.6.0 | Web framework | Lightweight, fast |
| `lucide-react` | ^0.525.0 | Icons | Consistent iconography |
| `tailwind-merge` | ^3.3.1 | CSS utilities | Dynamic class merging |
| `zustand` | ^5.0.6 | State management | Simple, performant |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `typescript` | ^5 | Type checking |
| `eslint` | ^9 | Code linting |
| `tailwindcss` | ^4 | CSS framework |
| `prisma` | ^6.11.1 | Database migrations |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                               │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Dashboard UI (React)                      │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │   │
│  │  │Overview  │ │   Chat   │ │Knowledge │ │ Metrics  │       │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      NEXT.JS 16 (Port 3000)                         │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     API Routes                               │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │   │
│  │  │ /api/chat│ │/api/knowl│ │/api/syste│ │/api/vecto│       │   │
│  │  │  (SSE)   │ │   edge   │ │    m     │ │    r     │       │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                │                                    │
│  ┌─────────────────────────────┼─────────────────────────────┐    │
│  │                             ▼                              │    │
│  │  ┌────────────────┐  ┌────────────────┐  ┌─────────────┐ │    │
│  │  │Identity Manager│  │ Audit Logger   │  │  Prisma DB  │ │    │
│  │  │  (fs.watch)    │  │                │  │  (SQLite)   │ │    │
│  │  └────────────────┘  └────────────────┘  └─────────────┘ │    │
│  └───────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                  VECTOR DB SERVICE (Port 3031)                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                   Hono + Bun Server                          │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │   │
│  │  │/document │ │ /search  │ │/similari │ │ /health  │       │   │
│  │  │    s     │ │          │ │   ty     │ │          │       │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                │                                    │
│                                ▼                                    │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     ChromaDB                                 │   │
│  │              (Vector Embeddings Storage)                     │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## API Reference

### Chat API (`/api/chat`)

#### POST - Send Message
```typescript
// Request
{
  messages: Array<{ role: 'user' | 'assistant', content: string }>,
  sessionId?: string,
  useRAG?: boolean,      // Default: true
  stream?: boolean       // Default: true
}

// Response (Streaming SSE)
data: {"type":"metadata","sessionId":"...","confidenceScore":0.85,"sources":[...]}
data: {"type":"content","content":"Hello..."}
data: {"type":"done","processingTime":1234}
```

#### GET - Get Session History
```
GET /api/chat?sessionId=xxx
```

### Knowledge API (`/api/knowledge`)

#### GET - List Documents
```
GET /api/knowledge?page=1&limit=20&category=docs&search=query
GET /api/knowledge?id=xxx  // Get single document
```

#### POST - Create Document
```typescript
{
  title: string,
  content: string,
  source?: string,
  category?: string,
  tags?: string[],
  autoChunk?: boolean,    // Default: true
  chunkSize?: number      // Default: 500 words
}
```

#### PUT - Update Document
```typescript
{
  id: string,
  title?: string,
  content?: string,
  isActive?: boolean
}
```

#### DELETE - Remove Document
```
DELETE /api/knowledge?id=xxx
```

### System API (`/api/system`)

#### GET - System Status
```
GET /api/system?action=status
GET /api/system?action=metrics&period=24h
GET /api/system?action=activity&limit=20
GET /api/system?action=identity
GET /api/system?action=matrix
```

### Vector API (`/api/vector`)

#### GET - Service Info
```
GET /api/vector?action=info
GET /api/vector?action=health
```

#### POST - Operations
```typescript
// Add documents
{ action: 'add', documents: [{ id, content, metadata }] }

// Search
{ action: 'search', query: 'text', nResults: 5 }

// Similarity
{ action: 'similarity', text1: '...', text2: '...' }
```

---

## Database Schema

### Core Tables

```prisma
// System Configuration
model SystemConfig {
  id          String   @id @default(cuid())
  key         String   @unique
  value       String
  description String?
}

// Knowledge Documents
model KnowledgeDocument {
  id            String   @id @default(cuid())
  title         String
  content       String
  source        String?
  category      String?
  documentHash  String?  @unique
  embeddingId   String?
  isActive      Boolean  @default(true)
  chunks        DocumentChunk[]
}

// Document Chunks
model DocumentChunk {
  id          String   @id @default(cuid())
  documentId  String
  chunkIndex  Int
  content     String
  embeddingId String?  @unique
  document    KnowledgeDocument @relation(...)
}

// Conversation Sessions
model ConversationSession {
  id        String   @id @default(cuid())
  title     String?
  isActive  Boolean  @default(true)
  messages  ConversationMessage[]
}

// Conversation Messages
model ConversationMessage {
  id              String   @id @default(cuid())
  sessionId       String
  role            String
  content         String
  confidenceScore Float?
  similarityScore Float?
  sources         String?
  hasDisclaimer   Boolean  @default(false)
  processingTime  Int?
}

// Hallucination Logs
model HallucinationLog {
  id              String   @id @default(cuid())
  inputQuery      String
  generatedOutput String
  similarityScore Float?
  confidenceScore Float?
  thresholdUsed   Float    @default(0.8)
  wasFlagged      Boolean  @default(false)
}

// Audit Logs
model AuditLog {
  id        String   @id @default(cuid())
  action    String
  resource  String
  details   String?
  status    String   @default("success")
}

// Identity Watch Logs
model IdentityWatchLog {
  id        String   @id @default(cuid())
  eventType String
  checksum  String?
  isValid   Boolean  @default(true)
  warning   String?
}
```

---

## Key Features Implementation

### 1. Identity Management (src/lib/identity.ts)

**What it does:**
- Loads `config/identity.json` on startup
- Monitors file changes via `fs.watch`
- Validates identity structure
- Provides system prompts for LLM

**Why it matters:**
- Ensures consistent AI persona
- Prevents unauthorized identity tampering
- Maintains ownership attribution

```typescript
// Key Implementation
class IdentityManager {
  private startWatcher(): void {
    this.watcher = watch(dirPath, (eventType, filename) => {
      if (filename === 'identity.json') {
        this.handleIdentityChange(eventType);
      }
    });
  }
}
```

### 2. Hallucination Prevention (src/app/api/chat/route.ts)

**What it does:**
- Performs RAG search before LLM generation
- Calculates similarity scores
- Applies confidence thresholds
- Adds disclaimers when needed

**Threshold Configuration:**
```json
{
  "similarity_threshold": 0.8,
  "confidence_threshold": 0.75,
  "disclaimer_message": "আমি এই তথ্যটি নিয়ে নিশ্চিত নই..."
}
```

### 3. Streaming Response (SSE)

**What it does:**
- Uses Server-Sent Events for real-time output
- Sends metadata first (confidence, sources)
- Streams content token-by-token
- Includes processing time metrics

```typescript
// SSE Implementation
const stream = new ReadableStream({
  async start(controller) {
    // Send metadata
    controller.enqueue(encoder.encode(`data: ${metadata}\n\n`));
    
    // Stream content
    for await (const chunk of response) {
      controller.enqueue(encoder.encode(`data: ${content}\n\n`));
    }
    
    // Send completion
    controller.enqueue(encoder.encode(`data: ${done}\n\n`));
  }
});
```

### 4. Vector DB Service (mini-services/vector-db-service/index.ts)

**What it does:**
- Runs on port 3031
- Provides semantic search via ChromaDB
- Calculates cosine similarity
- Exposes REST API via Hono

**Endpoints:**
- `GET /health` - Health check
- `GET /info` - Collection info
- `POST /documents` - Add documents
- `POST /search` - Semantic search
- `POST /similarity` - Compare texts
- `DELETE /documents` - Remove documents

---

## Troubleshooting Guide

### Common Issues

#### 1. Vector DB Service Not Responding
```bash
# Check if service is running
curl http://localhost:3031/health?XTransformPort=3031

# Restart the service
cd mini-services/vector-db-service
bun run dev
```

#### 2. Database Errors
```bash
# Reset database
bun run db:reset

# Push schema changes
bun run db:push
```

#### 3. Chat Not Streaming
- Check browser console for errors
- Verify SSE connection in Network tab
- Ensure `stream: true` in request body

#### 4. Identity File Warnings
```bash
# Verify identity file
cat config/identity.json

# Check for JSON syntax errors
node -e "console.log(JSON.parse(require('fs').readFileSync('config/identity.json')))"
```

### Logs Location
- Dev server: `/home/z/my-project/dev.log`
- System logs: Check console output
- Audit logs: `auditLog` table in database

---

## Development Workflow

### Starting the Development Environment

```bash
# 1. Install dependencies
bun install

# 2. Setup database
bun run db:push

# 3. Start Vector DB service (separate terminal)
cd mini-services/vector-db-service && bun run dev

# 4. Start main application (automatically runs)
# Dev server starts on port 3000
```

### Adding New Features

1. **Create API Route:** `src/app/api/new-feature/route.ts`
2. **Update Database Schema:** Edit `prisma/schema.prisma`
3. **Run Migration:** `bun run db:push`
4. **Add UI Components:** Update `src/app/page.tsx`

### Code Quality

```bash
# Run linting
bun run lint

# Type checking (automatic with TypeScript)
```

---

## API Integration Guide

### For Dashboard Integration

Use the System Matrix endpoint to get all necessary information:

```javascript
const response = await fetch('/api/system?action=matrix');
const matrix = await response.json();

// matrix contains:
// - system: name, version, owner, organization
// - architecture: frontend, backend, database, services
// - features: streaming, rag, hallucinationPrevention, etc.
// - endpoints: all API endpoints
```

### For Custom Chat Implementation

```javascript
// Streaming chat
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages: [{ role: 'user', content: 'Hello' }],
    useRAG: true,
    stream: true
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  // Parse SSE data...
}
```

---

*Documentation Version: 1.0.0*  
*Last Updated: 2024*  
*Maintained by: Sahon Srabon, Developer Zone*
