# 🌌 Coding Battleground: The Arena

![Platform Header](https://raw.githubusercontent.com/yashsrivastava1408/Code-Battleground/main/apps/web/public/media/landing_hero.png)

## ⚔️ Platform Philosophy
The **Coding Battleground** is a high-fidelity, real-time multiplayer arena designed for competitive programming at scale. It transforms traditional algorithmic challenges into a cinematic combat experience.

- **Real-Time Synergy**: Synchronous keystrokes and system events via WebSockets.
- **Cinematic Motion**: High-fidelity transitions inspired by aerospace telemetry (SpaceX aesthetic).
- **Pro-Grade Adjudication**: Distributed worker queues for millisecond-precision code execution.
- **Global MMR**: Advanced Elo-based rating system for continuous skill hierarchy.

---

## 🏗️ System Architecture

The platform is architected as a high-concurrency monorepo using **Turborepo** and **pnpm workspaces**.

```mermaid
flowchart TD
    subgraph "Client Layer (The Cockpit)"
        UI[Next.js 15 App]
        FM[Framer Motion Engine]
        WS_C[Socket.io Client]
    end

    subgraph "Orchestration Layer (Mission Control)"
        API[NestJS API Gateway]
        WS_S[Socket.io Engine]
        BULL[BullMQ Queue Manager]
    end

    subgraph "Infrastructure Layer"
        DB[(PostgreSQL 16)]
        REDIS[(Redis Cache / Broker)]
        WORKER[Distributed Evaluation Worker]
    end

    subgraph "Execution Layer"
        RCE[Isolated RCE Sandbox / Judge0]
    end

    UI <-->|HTTPS / REST| API
    UI <-->|WSS / Real-time| WS_S
    API -.->|Prisma ORM| DB
    WS_S -.->|Prisma ORM| DB
    
    API <-->|Enqueue Jobs| REDIS
    REDIS <--> BULL
    BULL <--> WORKER
    WORKER -.->|Execute| RCE
    WORKER -.->|Update Result| DB
    WORKER -.->|PubSub Result| REDIS
    REDIS -.->|Emit to Client| WS_S
```

### Stack Telemetry:
- **Frontend**: Next.js 15, React 19, Tailwind CSS, Framer Motion, Zustand.
- **Backend**: NestJS (Node.js), Socket.io, BullMQ (Redis-backed).
- **Persistence**: PostgreSQL 16 (Relational), Redis 7 (Caching & State).
- **ORM**: Prisma (Type-safe Database Access).

---

## 💾 Database Architecture

The data strategy prioritizes relational integrity for rankings and time-series efficiency for submission history.

```mermaid
erDiagram
    USER ||--o{ SUBMISSION : "submits"
    USER ||--o{ CONTEST_PARTICIPANT : "joins"
    USER ||--o{ ROOM : "hosts"
    USER ||--o{ ROOM_MEMBER : "participates"
    
    PROBLEM ||--o{ TEST_CASE : "contains"
    PROBLEM ||--o{ CONTEST_PROBLEM : "appears_in"
    PROBLEM ||--o{ SUBMISSION : "judged_against"
    
    CONTEST ||--o{ CONTEST_PROBLEM : "defines"
    CONTEST ||--o{ CONTEST_PARTICIPANT : "tracks"
    CONTEST ||--o{ SUBMISSION : "records"
    CONTEST ||--o| ROOM : "associated_with"
    
    ROOM ||--o{ ROOM_MEMBER : "has"
```

### Core Entities:
- **User**: Identity, Elo rating, and administrative privileges.
- **Problem**: 2,400+ algorithmic challenges with multi-language starter code.
- **Contest**: The lifecycle anchor for a specific battle (Matchmaking, Practice, Private).
- **Submission**: Immutable record of code attempted, vertex, and runtime metrics.
- **Room**: Real-time lobby orchestration before a contest initializes.

---

## ⚡ Core Workflows

### 1. The Arena Entry (Matchmaking)
An asynchronous process that groups users by MMR (Matchmaking Rating) and skill tiers.

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Redis
    participant Matchmaker (Bull)
    participant Database

    User->>API: Join Queue (POST /matchmaking/join)
    API->>Redis: Enqueue user_id + elo
    Matchmaker (Bull)->>Redis: Poll for candidates
    Note over Matchmaker (Bull): Evaluates Elo delta & constraints
    Matchmaker (Bull)->>Database: Initialize Contest (Seed Problems)
    Matchmaker (Bull)->>Redis: Broadcast Event "MATCH_FOUND"
    Redis->>User: Emit via WebSocket: Navigate to /contest/:id
```

### 2. High-Performance Adjudication (Evaluation)
Submission logic is decoupled to ensure the main API remains responsive during heavy load.

1. **Submission**: User emits code via WebSocket.
2. **Buffering**: API stores the record as `PENDING` and pushes to the `evaluation` queue.
3. **Execution**: The Evaluation Worker pulls the job, fetches hidden test cases, and executes in an isolated sandbox.
4. **Broadcast**: Results are written to the DB and published back to the user via Socket.io with micro-second latency.

---

## 🎨 SpaceX Design System

The platform utilizes a custom "Cinematic-Tactical" design language implemented in `globals.css` and `tailwind.config.ts`.

- **Typography**:
  - `Orbitron`: Used for tactical headers, telemetry indicators, and titles.
  - `Space Grotesk`: High-legibility sans-serif for body text and data grids.
  - `JetBrains Mono`: The gold-standard for the code workspace.
- **Aesthetic Tokens**:
  - **Glassmorphism**: 16px-24px blur saturation for panels.
  - **Aurora Glow**: Dynamic, animated background gradients (`bg-primary`, `bg-secondary`).
  - **Tactical Corners**: Custom CSS pseudo-elements for that "scanned interface" look.
- **Motion Profile**:
  - Global page transitions using `AnimatePresence`.
  - Spring-based physics for button interactions (`stiffness: 400`, `damping: 15`).

---

## 🛠️ Operations & Setup

### Local Bootstrapping
The platform features a specialized "Platform Runner" to simplify multi-service orchestration.

```bash
# 1. Initialize Infrastructure (Postgres/Redis)
pnpm docker:up

# 2. Complete System Boot (Migrations & 2,400+ Problem Seed)
pnpm boot:platform

# 3. Development Mode
pnpm dev
```

### Deployment (AWS/Production)
Production environments utilize a hybrid Dockerized strategy.
- **Frontend**: Deployed to Vercel or self-hosted via Docker Next.js standalone.
- **Backend/Workers**: EC2 instance running Docker Compose for high-availability.
- **Data**: Amazon RDS (Postgres) and ElastiCache (Redis).

---

## 📈 Current Capacity
- **Problems**: 2,430 Seeded challenges.
- **Languages**: Python, C++, Java, JavaScript.
- **Evaluation**: sub-200ms cold start execution.

---

*Built with passion by Antigravity for the Coding Battleground Team.*
