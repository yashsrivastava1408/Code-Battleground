# API Notes

Base URL: `http://localhost:4000/api`

Core endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /problems`
- `GET /problems/:slug`
- `POST /submissions`
- `GET /submissions/:id`
- `POST /contests`
- `GET /contests/:id`
- `GET /contests/:contestId/leaderboard`
- `POST /matchmaking/join`
- `POST /matchmaking/leave`
- `POST /rooms`
- `GET /rooms/:code`
- `POST /rooms/:code/join`
- `POST /rooms/:code/start`

WebSocket events:

- `contest:join`
- `leaderboard:updated`
- `submission:updated`
