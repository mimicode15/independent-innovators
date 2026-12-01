# 🌱 Independent Innovators

**A safe online home for young founders and creators to showcase their work and find collaborators and supporters.**

Independent Innovators is LinkedIn's portfolio, Discord's community, and a project directory in one place, built for alternative learners (homeschoolers, roadschoolers, unschoolers) and independent young builders aged 16 to 25. Safety is built into the structure: no 1:1 chats, no romance, AI-assisted and human-reviewed moderation.

> 🚧 Status: MVP in development (10-day build). Not yet live.

## Why this exists

I grew up homeschooled and roadschooled across many countries, and finding peers who build independently was hard. This is the place I wish I'd had.

## Core features

- **Personal pages:** a customizable portfolio site with banner, logo, palette, projects, accomplishments, and blog
- **Project directory:** searchable listing of projects with links, logos, and sign-up/interest
- **Clubs:** public or invite-only forums, monitored by AI moderation
- **Idea Garden:** a public feed to share ideas, get upvotes and real feedback
- **Private trackers:** Notion-style goals and milestones, optionally shown on your page

## Safety principles

1. No one-on-one messaging
2. No romantic or dating content
3. AI moderation plus human review, with a report button everywhere
4. Minimal personal data

## Tech stack

| Layer      | Tools                                     |
| ---------- | ----------------------------------------- |
| Frontend   | React, Vite, Tailwind CSS, TanStack Query |
| Backend    | Python, FastAPI, SQLAlchemy, Alembic      |
| Database   | PostgreSQL                                |
| Storage    | S3-compatible bucket (Cloudflare R2)      |
| Moderation | Anthropic API + keyword filters           |

## Project structure

```
backend/    FastAPI app (routers, models, services)
frontend/   React app
docs/       Project doc, design notes, decisions
```

## Getting started

Setup instructions coming on Day 1 of the build.

## Design

Colors: coral, teal, cream. Fonts: Comfortaa and Trebuchet MS.

## Roadmap

See [docs/PROJECT_DOC.md](docs/PROJECT_DOC.md).

## Author

Built by [Your Name], 2026.
