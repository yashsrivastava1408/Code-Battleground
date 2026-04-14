# Coding Battleground Platform

## Platform Overview

The Coding Battleground Platform is a high-performance, real-time multiplayer application designed for competitive programming. It allows developers to engage in timed algororithmic contests against peers globally. The platform utilizes an automated matching algorithm, a securely isolated remote code execution engine, and an Elo-based rating system to continuously rank users.

Designed to be highly concurrent, the platform relies heavily on event-driven architecture utilizing WebSockets for state synchronization and distributed task queues for adjudicating code submissions.

## Architecture

The system follows a modern decoupled architecture, separating the client presentation layer from the API services and infrastructure, which scale independently. 

```mermaid
flowchart TD
    subgraph Client Tier
        UI[Next.js App Router]
        WS_C[Socket.io Client]
    end

    subgraph Application Tier
        API[NestJS API Gateway]
        WS_S[Socket.io Gateway]
        MM_Worker[Matchmaking BullMQ Worker]
        Judge_Worker[Code Judger BullMQ Worker]
    end

    subgraph Data Tier
        DB[(PostgreSQL)]
        Cache[(Redis Cache & Message Broker)]
    end

    subgraph External
        RCE[Remote Code Execution Sandbox]
    end

    UI <-->|REST HTTP/S| API
    WS_C <-->|WebSockets| WS_S
    
    API -.->|Prisma ORM| DB
    WS_S -.->|Prisma ORM| DB
    
    API <-->|Queue Jobs| Cache
    WS_S <-->|Pub/Sub| Cache
    
    Cache <--> MM_Worker
    Cache <--> Judge_Worker
    
    Judge_Worker -.-> RCE
    Judge_Worker -.->|Update Result| DB
    MM_Worker -.->|Create Room| DB
```

### Technology Stack
*   **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Zustand.
*   **Backend**: NestJS, TypeScript, Socket.io, BullMQ.
*   **Database**: PostgreSQL 16.
*   **Caching & Queueing**: Redis.
*   **ORM**: Prisma.
*   **Infrastructure**: Docker, Docker Compose.

## Core Workflows

### 1. The Matchmaking Lifecycle

The matchmaking system pairs users based on requested difficulty, topic tags, and their current Elo rating delta. It operates as an asynchronous background process to prevent blocking the primary request loop.

```mermaid
sequenceDiagram
    participant User 1
    participant User 2
    participant API
    participant BullMQ
    participant Database
    participant WSS (WebSockets)

    User 1->>API: POST /matchmaking/join (Elo: 1200)
    API->>BullMQ: Enqueue Match Request 1
    API-->>User 1: Return Queue Status

    User 2->>API: POST /matchmaking/join (Elo: 1180)
    API->>BullMQ: Enqueue Match Request 2
    API-->>User 2: Return Queue Status

    BullMQ->>BullMQ: Run Matchmaking Interval
    Note over BullMQ: Evaluates Pool & Identifies Match
    
    BullMQ->>Database: Create Contest & Room Records
    BullMQ->>WSS: Publish MATCH_FOUND Event
    
    WSS-->>User 1: Emit MATCH_FOUND (Room ID)
    WSS-->>User 2: Emit MATCH_FOUND (Room ID)
```

### 2. Code Adjudication Flow

During an active contest, code submissions are pushed to a distinct judging queue. Submissions are processed sequentially against hidden test cases. 

```mermaid
sequenceDiagram
    participant User
    participant WSS (WebSockets)
    participant Database
    participant BullMQ
    participant Judger

    User->>WSS: Emit SUBMIT_CODE
    WSS->>Database: Create Submission (Status: PENDING)
    WSS->>BullMQ: Enqueue Submission Payload
    
    BullMQ->>Judger: Dequeue Job
    Judger->>Database: Update Status (Status: RUNNING)
    WSS-->>User: Broadcast Status (Running)
    
    Judger->>Database: Fetch Hidden Test Cases
    Note over Judger: Execute Sandboxed Code against Cases
    
    Judger->>Database: Update Verdict (ACCEPTED / FAILED)
    Judger->>WSS: Broadcast Verdict Payload
    WSS-->>User: Final Result Displayed
```

## System Modules

*   **Users Module**: Handles authentication (Argon2 hashing), session management, and profile telemetry.
*   **Problems Module**: Stores algorithm definitions, constraints, and corresponding Test Cases. Only administrative accounts map problem sets.
*   **Matchmaking Module**: BullMQ integration continuously parsing the Redis queue for eligible match parameters.
*   **Contests Module**: Orchestrates the active lifecycle of a coding battle, establishing boundaries, time limits, and live participant synchronizations.
*   **Rating Module**: Manages execution of the Post-Match Elo recalculation. Ratings are decoupled to allow bulk asynchronous updates.

## Development Environment Setup

### Prerequisites
*   Node.js v22 or higher.
*   pnpm v9.15+.
*   Docker & Docker Compose.

### Initialization

1.  **Start Infrastructure containers**
    ```bash
    pnpm docker:up
    ```
    This initializes PostgreSQL on port `5432`, Redis on port `6379`, Adminer on port `8080`, and Redis Commander on port `8081`.

2.  **Database Migration & Seeding**
    Execute the Prisma schema generation and apply the migrations to the local database container.
    ```bash
    pnpm db:generate
    pnpm db:migrate
    pnpm db:seed
    ```
    The seed script parses and injects a robust set of algorithmic challenges and test cases into the database.

3.  **Bootstrapping the Workspaces**
    Start both the frontend web client and backend API parallelly in development mode.
    ```bash
    pnpm dev
    ```

### Services Map

| Service | Protocol | Local URL |
| :--- | :--- | :--- |
| **Next.js Web Client** | HTTP | `http://localhost:3000` |
| **NestJS API Gateway** | HTTP | `http://localhost:4000` |
| **WebSocket Server** | WSS | `ws://localhost:4000` |
| **Database Administration** | HTTP | `http://localhost:8080` |
| **Cache Interface** | HTTP | `http://localhost:8081` |

## Code Administration and Linting

The monorepo enforces rigid checks ensuring code validity prior to continuous integration deployments.
*   Formatting logic resides in Prettier. Run `pnpm format`.
*   Static code analysis runs globally via `pnpm lint`.
*   Strict TypeScript compiler validations happen through `pnpm typecheck`. Ensure no errors exist in both `@battle/web` and `@battle/api` boundaries.
