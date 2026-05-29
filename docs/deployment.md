# PitchVision AI Deployment Guide

## Runtime layout

- `frontend`: Next.js app, recommended on Vercel
- `backend`: FastAPI app, recommended on Render or AWS App Runner/ECS
- `postgresql`: Supabase or Neon
- `redis`: Upstash Redis or managed Redis on AWS/Render

## Local production-like stack

Run from the repo root:

```bash
docker compose up --build
```

This starts:

- PostgreSQL on `5432`
- Redis on `6379`
- FastAPI on `8011`
- Next.js on `3000`
- Nginx reverse proxy on `80/443`

## Environment configuration

### Backend

Use `backend/.env.example` as the source of truth.

Required production variables:

- `DATABASE_URL`
- `ALEMBIC_DATABASE_URL`
- `REDIS_URL`
- `JWT_SECRET_KEY`
- `WEATHER_PROVIDER`

### Frontend

Use `frontend/.env.example`.

- `NEXT_PUBLIC_API_BASE_URL=https://<backend-domain>/api/v1`

## Vercel frontend

1. Import the `frontend` directory into Vercel.
2. Set `NEXT_PUBLIC_API_BASE_URL`.
3. Enable preview deployments for pull requests.
4. Use the generated Vercel domain behind custom DNS if needed.

## Render backend

1. Create a web service from `backend/Dockerfile`.
2. Apply the environment variables listed above.
3. Point `DATABASE_URL` to Neon or Supabase.
4. Point `REDIS_URL` to a managed Redis instance.
5. Set a deploy hook and add it to `RENDER_DEPLOY_HOOK_URL` in GitHub.

## SSL support

- Vercel and Render provide managed TLS by default.
- `nginx/nginx.conf` includes TLS listener configuration for VM or container deployments.
- Place certs in `nginx/certs/fullchain.pem` and `nginx/certs/privkey.pem` for self-managed environments.

## Monitoring setup

- Use `/health` as the primary uptime probe.
- Track container health through Docker or the hosting platform.
- Enable access logs at the Nginx layer and application logs at the FastAPI layer.
- Watch:
  - request latency
  - 4xx/5xx rates
  - Redis availability
  - PostgreSQL connection failures
  - model inference duration

## Logging strategy

- Backend request logs are emitted through middleware with request IDs.
- Keep platform logs centralized in Render, CloudWatch, or a log sink such as Better Stack or Datadog.
- Preserve:
  - request path
  - status code
  - request ID
  - latency
  - exception traces

## CI/CD

GitHub Actions workflow:

- compiles backend modules
- lints and builds the frontend
- triggers Vercel and Render deploy hooks on `main`
