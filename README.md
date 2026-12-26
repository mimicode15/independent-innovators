# Independent Innovators

A safe online home for young founders and creators (16+) to show their work and
find collaborators: personal pages, a project directory, clubs, an Idea Garden,
blogs and goal trackers.

## Safety rules

1. No one-on-one messaging
2. No romantic or dating content
3. Invite-only clubs keep to one age group and need 3+ members before posting
4. All text passes a blocklist and an AI classifier, which fail closed

## Stack

React, Vite, Tailwind CSS, React Router, FastAPI, SQLAlchemy, Alembic,
PostgreSQL 16, Clerk (sign-in), Groq (moderation), Cloudflare R2 (images).

## Run it locally

Copy the values in `.env.example` into `backend/.env` and `frontend/.env.local`.

```bash
createdb independent_innovators
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Make yourself an admin after signing up, from `backend/`:
`python -m scripts.make_admin you@example.com`

Full setup and deployment steps: [docs/DEPLOY.md](docs/DEPLOY.md).
