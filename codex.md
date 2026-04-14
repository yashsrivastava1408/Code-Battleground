# Coding Battleground Platform - Project Blueprint

## 1. Product Idea

Build a real-time coding competition platform that combines the practice and problem-solving model of LeetCode with fast multiplayer matchmaking inspired by BGMI-style rooms and lobbies.

The main experience should let users:

- Create an account and profile.
- Practice coding problems by topic and difficulty.
- Join instant matchmaking queues.
- Enter real-time coding contests with multiple players.
- Submit code and receive verdicts quickly.
- See live rankings while the contest is running.
- Create private rooms with friends.
- Track rating, history, performance, and problem-solving progress.

The first version should focus on a strong MVP instead of building every production feature immediately.

## 2. MVP Goal

The MVP should prove that the core loop works:

1. User signs up or logs in.
2. User joins a matchmaking queue.
3. System creates a match when enough users are available.
4. Users enter a contest room.
5. Users solve one or more coding problems.
6. Users submit code.
7. System evaluates submissions using Judge0 or a controlled execution service.
8. Leaderboard updates in real time.
9. Contest ends and user ratings or stats are updated.

Recommended MVP scope:

- Web app only.
- Email/password or Google login.
- Problem list and problem detail page.
- Monaco code editor.
- One language at first, such as Python or C++.
- Instant matchmaking for small rooms, for example 2 to 10 players.
- Private room creation with room code.
- Basic contest timer.
- Basic real-time leaderboard.
- Judge0 API for code execution.
- PostgreSQL for persistent data.
- Redis for queues, sessions, and real-time state.
- NestJS backend with modular architecture.
- Next.js frontend.

Avoid building mobile apps, Kubernetes, custom sandboxing, plagiarism detection, AI recommendations, and recruitment features in the MVP unless the core loop is already stable.

## 3. Recommended Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Monaco Editor
- Zustand or Redux Toolkit
- Socket.IO Client

Use Next.js because it gives you routing, API compatibility, good developer experience, and a clear path to production deployment.

Use Monaco Editor because it gives a professional code editing experience similar to VS Code.

### Backend

- Node.js
- NestJS
- TypeScript
- REST APIs for normal request-response flows
- Socket.IO for real-time flows
- JWT authentication
- OAuth login later, such as Google or GitHub

NestJS is a good fit because the platform will grow into multiple domains: auth, problems, contests, matchmaking, submissions, leaderboard, and notifications.

### Database

- PostgreSQL as the primary database
- Prisma ORM or TypeORM

Recommended choice: Prisma for faster development and clean migrations.

PostgreSQL should store:

- Users
- Problems
- Test cases metadata
- Contests
- Contest participants
- Submissions
- Ratings
- Rooms
- Match history

### Cache and Queue

- Redis
- BullMQ for background jobs

Redis should handle:

- Matchmaking queues
- Active contest state
- Real-time leaderboard cache
- Rate limiting
- Temporary room state
- Submission job queue

### Code Execution

MVP:

- Judge0 API

Production:

- Custom execution workers
- Docker containers
- gVisor or Firecracker for stronger isolation
- Kubernetes for scaling workers

Use Judge0 first because safe code execution is a hard system to build correctly. A custom engine should be a later milestone after the product loop is validated.

### Infrastructure

MVP:

- Render, Railway, Fly.io, or AWS EC2
- Managed PostgreSQL
- Managed Redis
- S3-compatible object storage if needed

Production:

- AWS EKS or GCP GKE
- AWS RDS PostgreSQL
- AWS ElastiCache Redis
- AWS S3
- CloudFront
- AWS ALB or NGINX Ingress
- Terraform
- GitHub Actions
- Prometheus and Grafana
- Centralized logging such as ELK or OpenSearch

## 4. High-Level Architecture

Basic MVP architecture:

```text
Next.js Web App
      |
      | REST + WebSocket
      v
NestJS API Server
      |
      |-------------------- PostgreSQL
      |
      |-------------------- Redis
      |
      |-------------------- BullMQ Submission Queue
      |
      v
Judge0 API or Execution Worker
```

Scalable production architecture:

```text
Client Apps
    |
API Gateway / Load Balancer
    |
Backend Services
    |-- Auth Service
    |-- Problem Service
    |-- Matchmaking Service
    |-- Contest Service
    |-- Submission Service
    |-- Evaluation Service
    |-- Leaderboard Service
    |-- Notification Service
    |
Redis + PostgreSQL + Object Storage
    |
Execution Workers
    |
Docker / gVisor / Firecracker Sandboxes
```

## 5. Core Modules

### Auth Module

Responsibilities:

- User registration
- Login
- JWT generation
- Password hashing
- Auth guards
- User profile lookup

Important endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`

### User Module

Responsibilities:

- Profile data
- Rating
- Stats
- Match history
- Solved problems

Important endpoints:

- `GET /users/:id`
- `GET /users/:id/stats`
- `GET /users/:id/matches`

### Problem Module

Responsibilities:

- Problem listing
- Problem detail
- Difficulty and topic filters
- Test case metadata
- Starter code

Important endpoints:

- `GET /problems`
- `GET /problems/:id`
- `POST /admin/problems`
- `PATCH /admin/problems/:id`

For security, hidden test cases should not be sent to the frontend.

### Matchmaking Module

Responsibilities:

- Add users to queue
- Remove users from queue
- Match users by difficulty, topic, rating, and room size
- Create contest instance when enough users are available
- Notify matched users through WebSocket

Important events:

- `matchmaking:join`
- `matchmaking:leave`
- `matchmaking:found`
- `matchmaking:error`

MVP matching logic:

- User chooses topic and difficulty.
- User enters Redis queue.
- If enough users are waiting, create a contest.
- Send all matched users the contest ID.
- Redirect them to the contest room.

Later matching logic:

- Match by rating range.
- Expand acceptable rating range over time.
- Avoid matching blocked users.
- Support solo, duo, squad, and custom room modes.

### Contest Module

Responsibilities:

- Contest creation
- Contest state
- Timer
- Participants
- Problem assignment
- Start and end events

Important endpoints:

- `POST /contests`
- `GET /contests/:id`
- `GET /contests/:id/participants`
- `POST /contests/:id/start`
- `POST /contests/:id/end`

Important events:

- `contest:joined`
- `contest:started`
- `contest:timer`
- `contest:ended`

### Submission Module

Responsibilities:

- Receive code submissions
- Validate submission request
- Push submission job to queue
- Save submission status
- Return current verdict

Important endpoints:

- `POST /submissions`
- `GET /submissions/:id`
- `GET /contests/:id/submissions`

Submission statuses:

- `PENDING`
- `RUNNING`
- `ACCEPTED`
- `WRONG_ANSWER`
- `TIME_LIMIT_EXCEEDED`
- `MEMORY_LIMIT_EXCEEDED`
- `RUNTIME_ERROR`
- `COMPILATION_ERROR`
- `INTERNAL_ERROR`

### Evaluation Module

Responsibilities:

- Pull submissions from queue
- Send code to Judge0 or execution worker
- Compare output with expected output
- Calculate runtime and memory
- Update submission verdict
- Emit leaderboard updates

MVP flow:

1. Submission API receives code.
2. API creates `PENDING` submission row.
3. API pushes job to BullMQ.
4. Worker sends code and test cases to Judge0.
5. Worker receives result.
6. Worker updates PostgreSQL.
7. Worker updates Redis leaderboard.
8. Worker emits WebSocket event.

### Leaderboard Module

Responsibilities:

- Rank users during contest
- Update scores in real time
- Break ties by time penalty
- Store final contest result

MVP scoring:

- Accepted solution gives 100 points.
- Wrong submissions add penalty time.
- Earlier accepted submissions rank higher.

Later scoring:

- Partial scoring.
- Multi-problem scoring.
- Rating-based score changes.
- Anti-cheat adjustments.

### Room Module

Responsibilities:

- Private room creation
- Room code or password
- Invite users
- Start custom match

Important endpoints:

- `POST /rooms`
- `GET /rooms/:code`
- `POST /rooms/:code/join`
- `POST /rooms/:code/leave`
- `POST /rooms/:code/start`

## 6. Suggested Monorepo Structure

```text
coding-battleground-platform/
  apps/
    web/
      src/
        app/
        components/
        features/
        hooks/
        lib/
        styles/
    api/
      src/
        auth/
        users/
        problems/
        matchmaking/
        contests/
        submissions/
        evaluation/
        leaderboard/
        rooms/
        common/
  packages/
    shared/
      src/
        types/
        constants/
        validation/
  prisma/
    schema.prisma
    migrations/
  infra/
    docker/
    terraform/
  docs/
    architecture.md
    api.md
    roadmap.md
  docker-compose.yml
  package.json
  README.md
```

For the MVP, you can keep one NestJS API app instead of separate microservices. Build modules clearly so they can be split later if needed.

## 7. Database Schema Draft

Core tables:

```text
users
- id
- username
- email
- password_hash
- avatar_url
- rating
- created_at
- updated_at

problems
- id
- title
- slug
- difficulty
- description
- input_format
- output_format
- constraints
- topic_tags
- starter_code
- time_limit_ms
- memory_limit_mb
- created_at
- updated_at

test_cases
- id
- problem_id
- input
- expected_output
- is_hidden
- weight
- created_at

contests
- id
- mode
- status
- starts_at
- ends_at
- duration_seconds
- created_at

contest_problems
- id
- contest_id
- problem_id
- order_index

contest_participants
- id
- contest_id
- user_id
- score
- penalty_seconds
- rank
- joined_at
- finished_at

submissions
- id
- user_id
- contest_id
- problem_id
- language
- code
- verdict
- runtime_ms
- memory_kb
- error_message
- submitted_at
- judged_at

rooms
- id
- code
- host_user_id
- status
- max_players
- topic
- difficulty
- password_hash
- created_at

room_members
- id
- room_id
- user_id
- joined_at
```

## 8. API Design Notes

Use REST for most normal operations:

- Auth
- Problems
- Submissions
- Contest details
- Room creation
- User profile

Use WebSockets for real-time operations:

- Matchmaking status
- Contest start
- Timer sync
- Submission verdict updates
- Leaderboard updates
- User join and leave events

Example WebSocket events:

```text
client -> server: matchmaking:join
server -> client: matchmaking:waiting
server -> client: matchmaking:found

client -> server: contest:join
server -> client: contest:state
server -> client: contest:leaderboard

server -> client: submission:updated
server -> client: leaderboard:updated
server -> client: contest:ended
```

## 9. Frontend Pages

MVP pages:

- `/`
  - Redirect logged-in users to dashboard.
  - Show login/register prompt for logged-out users.

- `/login`
  - Login form.

- `/register`
  - Signup form.

- `/dashboard`
  - Rating.
  - Recent matches.
  - Quick buttons for practice, matchmaking, and private room.

- `/problems`
  - Problem list.
  - Filters by topic and difficulty.

- `/problems/[slug]`
  - Problem description.
  - Monaco editor.
  - Submit button.
  - Verdict panel.

- `/matchmaking`
  - Select topic.
  - Select difficulty.
  - Join queue.
  - Waiting screen.

- `/contests/[id]`
  - Problem panel.
  - Code editor.
  - Timer.
  - Submission results.
  - Live leaderboard.

- `/rooms/create`
  - Create private room.

- `/rooms/[code]`
  - Room lobby.
  - Player list.
  - Start button for host.

- `/profile/[id]`
  - User stats.
  - Rating.
  - Match history.

## 10. Build Order

### Phase 1 - Project Setup

Tasks:

- Create monorepo.
- Add Next.js web app.
- Add NestJS API app.
- Add shared package for types.
- Add PostgreSQL and Redis with Docker Compose.
- Add Prisma.
- Add environment variable structure.
- Add linting and formatting.

Deliverable:

- Local app boots successfully.
- API health check works.
- Database connection works.

### Phase 2 - Authentication

Tasks:

- Create user model.
- Implement registration.
- Implement login.
- Hash passwords with bcrypt or argon2.
- Issue JWT.
- Add auth guard.
- Add frontend auth forms.
- Add session persistence.

Deliverable:

- User can register, log in, and view dashboard.

### Phase 3 - Problems and Editor

Tasks:

- Create problem schema.
- Seed sample problems.
- Build problem list page.
- Build problem detail page.
- Add Monaco editor.
- Add language selection.

Deliverable:

- User can open a problem and write code in the browser.

### Phase 4 - Submission Evaluation

Tasks:

- Add submission model.
- Add submission API.
- Add BullMQ queue.
- Add evaluation worker.
- Integrate Judge0.
- Save verdicts.
- Show verdict in frontend.

Deliverable:

- User can submit code and receive a result.

### Phase 5 - Contest Rooms

Tasks:

- Create contest model.
- Create contest participant model.
- Assign problems to contests.
- Build contest page.
- Add timer.
- Add contest submission flow.

Deliverable:

- A small contest can run manually with multiple users.

### Phase 6 - Real-Time Leaderboard

Tasks:

- Add Socket.IO gateway.
- Add contest WebSocket room joining.
- Update leaderboard after submission verdict.
- Show live leaderboard on contest page.
- Persist final rankings.

Deliverable:

- Leaderboard updates without page refresh.

### Phase 7 - Matchmaking

Tasks:

- Add matchmaking queue in Redis.
- Add join and leave queue events.
- Match users when enough users are available.
- Create contest automatically.
- Notify users and redirect them.

Deliverable:

- Users can join a queue and get placed into a contest.

### Phase 8 - Private Rooms

Tasks:

- Create room model.
- Generate room codes.
- Add room lobby page.
- Add room join and leave.
- Allow host to start contest.

Deliverable:

- Users can create and play private coding battles.

### Phase 9 - Stats and Polish

Tasks:

- Add rating updates.
- Add profile page.
- Add match history.
- Add solved problem tracking.
- Add better loading states and errors.
- Add admin problem creation if needed.

Deliverable:

- The MVP feels complete enough for testers.

## 11. Environment Variables

Example backend variables:

```text
DATABASE_URL=
REDIS_URL=
JWT_SECRET=
JWT_EXPIRES_IN=
JUDGE0_API_URL=
JUDGE0_API_KEY=
WEB_APP_URL=
```

Example frontend variables:

```text
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SOCKET_URL=
```

Never commit real secrets to GitHub.

## 12. Local Development Setup

Recommended local services:

```text
PostgreSQL
Redis
NestJS API
Next.js web app
BullMQ worker
```

Recommended commands after scaffolding:

```bash
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

The exact commands will depend on the package manager and monorepo tooling you choose.

Recommended package manager:

- `pnpm`

Recommended monorepo tooling:

- Turborepo, or plain pnpm workspaces for the first version.

## 13. Security Checklist

Code execution is the highest-risk part of this project.

For MVP:

- Use Judge0 instead of running untrusted code on your own server.
- Rate-limit submissions.
- Limit code size.
- Limit number of submissions per minute.
- Do not expose hidden test cases to the frontend.
- Store secrets only in environment variables.
- Validate all request bodies.
- Use HTTPS in production.

For production:

- Run code in isolated containers.
- Use gVisor or Firecracker.
- Apply CPU and memory limits.
- Disable network access inside execution containers.
- Add strict timeouts.
- Store test cases securely.
- Add audit logs.
- Add plagiarism detection.
- Add abuse detection for spam submissions.

## 14. Scaling Plan

Start with a modular monolith:

- One NestJS API.
- One PostgreSQL database.
- One Redis instance.
- One worker process.
- Judge0 for evaluation.

Then scale in this order:

1. Add more API replicas behind a load balancer.
2. Add more evaluation workers.
3. Move Redis and PostgreSQL to managed services.
4. Separate the worker from the API deployment.
5. Add object storage for large test cases.
6. Split services only when a module has clear scaling needs.
7. Replace Judge0 with custom sandboxed workers if cost, control, or latency requires it.
8. Add Kubernetes only when container orchestration is truly needed.

Do not start with microservices unless you already have a team and deployment discipline. A modular monolith will be faster and easier for the first working product.

## 15. Initial Problem Set

Start with 20 to 30 problems:

- Arrays
- Strings
- Hash maps
- Sorting
- Binary search
- Two pointers
- Stack
- Queue
- Recursion
- Basic dynamic programming

Each problem should include:

- Title
- Slug
- Difficulty
- Description
- Input format
- Output format
- Constraints
- Examples
- Starter code
- Visible sample tests
- Hidden test cases

## 16. Rating System

MVP rating can be simple:

- Every user starts at 1000.
- Winner gains rating.
- Lower-ranked players lose a smaller amount.
- Private rooms may not affect rating.

Later, implement Elo or Glicko-style rating:

- Account for opponent strength.
- Use contest size.
- Reduce rating volatility over time.
- Add separate ratings by topic or mode if needed.

## 17. Admin Tools

Eventually, add an admin dashboard for:

- Creating problems
- Editing problems
- Uploading test cases
- Viewing submissions
- Banning abusive users
- Monitoring contests
- Rejudging submissions

For the MVP, you can seed problems manually through database seed scripts.

## 18. Testing Strategy

Backend tests:

- Auth service unit tests
- Matchmaking service unit tests
- Submission service unit tests
- Evaluation worker tests with mocked Judge0
- Contest lifecycle tests
- Leaderboard scoring tests

Frontend tests:

- Login flow
- Problem page rendering
- Contest page rendering
- Submission flow
- Matchmaking waiting state

End-to-end tests:

- Register two users
- Add both to matchmaking
- Create contest
- Submit accepted code
- Verify leaderboard updates
- End contest

Recommended tools:

- Jest or Vitest
- Supertest for API tests
- Playwright for end-to-end tests

## 19. MVP Timeline

For one developer, a realistic timeline:

```text
Week 1:
- Project setup
- Database setup
- Auth
- Dashboard shell

Week 2:
- Problems
- Monaco editor
- Basic submissions
- Judge0 integration

Week 3:
- Contest model
- Contest page
- Timer
- Leaderboard

Week 4:
- WebSockets
- Matchmaking queue
- Private rooms
- Basic profile and history

Week 5:
- Testing
- Bug fixes
- Deployment
- UI polish
```

This timeline assumes focused development and a narrow MVP scope.

## 20. First Implementation Checklist

Start with these exact steps:

1. Create a Git repository.
2. Initialize a pnpm workspace.
3. Create `apps/web` with Next.js.
4. Create `apps/api` with NestJS.
5. Add Docker Compose for PostgreSQL and Redis.
6. Add Prisma schema.
7. Add User model.
8. Add Auth module.
9. Add Problem model.
10. Seed 5 sample problems.
11. Build problem list and problem detail pages.
12. Add Monaco editor.
13. Add Submission model.
14. Add Judge0 integration.
15. Add BullMQ worker.
16. Add Contest model.
17. Add Socket.IO gateway.
18. Add leaderboard.
19. Add matchmaking queue.
20. Add private rooms.

## 21. What Not To Build First

Do not build these at the beginning:

- Mobile app
- Full microservices
- Kubernetes
- Custom secure code execution engine
- AI recommendations
- Recruiter dashboard
- Advanced plagiarism detection
- Complex rating algorithms
- Large admin panel
- Chat system
- Payments

These can come later after the main product loop works.

## 22. Final Recommended MVP Stack

Use this stack first:

```text
Frontend:
- Next.js
- React
- TypeScript
- Tailwind CSS
- Monaco Editor
- Socket.IO Client
- Zustand

Backend:
- NestJS
- TypeScript
- REST APIs
- Socket.IO
- JWT Auth
- BullMQ

Data:
- PostgreSQL
- Prisma
- Redis

Code Execution:
- Judge0 API

Deployment:
- Render, Railway, Fly.io, or AWS EC2 for MVP
- Managed PostgreSQL
- Managed Redis

Testing:
- Jest or Vitest
- Supertest
- Playwright
```

## 23. Long-Term Production Stack

Move here only after the MVP has users:

```text
Frontend:
- Next.js
- CDN delivery
- Sentry monitoring

Backend:
- NestJS modular services
- API Gateway
- Separate worker deployments

Data:
- AWS RDS PostgreSQL
- AWS ElastiCache Redis
- S3 for test cases and assets

Execution:
- Docker workers
- gVisor or Firecracker
- Kubernetes jobs or worker pools

Infrastructure:
- AWS EKS or GCP GKE
- Terraform
- GitHub Actions
- Prometheus
- Grafana
- OpenSearch or ELK
- Cloudflare or AWS Shield
```

## 24. One-Line Direction

Build a small but complete real-time coding battle MVP first: auth, problems, editor, submissions, contests, live leaderboard, matchmaking, and private rooms. Then scale the execution engine and infrastructure after the game loop is proven.
