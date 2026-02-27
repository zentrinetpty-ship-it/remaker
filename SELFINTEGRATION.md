# SelfDB + ExplainaPro Integration Guide

## Quick Setup

### 1. Start SelfDB (Manual Method)
```bash
# Navigate to SelfDB folder
cd c:\Users\Dell User\Desktop\selfdb

# Start only database and backend (skip frontend build)
docker run -d --name selfdb-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=selfdb \
  -p 5432:5432 \
  postgres:15

docker run -d --name selfdb-backend \
  --link selfdb-postgres:postgres \
  -e DATABASE_URL=postgresql://postgres:postgres@postgres:5432/selfdb \
  -e SECRET_KEY=9a4f2c8d3b7e1a6f5c8d3b7e1a6f9a4f2c8d3b7e1a6f5c8d3b7e1a6f9a4f2c \
  -e API_KEY=selfdb-a1b2c3d4-e5f6-a7b8-c9d0-e1f2a3b4c5d6 \
  -p 8000:8000 \
  python:3.9 \
  bash -c "pip install fastapi uvicorn psycopg2-binary && uvicorn main:app --host 0.0.0.0 --port 8000"
```

### 2. Setup Database Schema
```bash
# Connect to SelfDB API (once backend is running)
curl -X POST http://localhost:8000/sql/v1/execute \
  -H "X-API-Key: selfdb-a1b2c3d4-e5f6-a7b8-c9d0-e1f2a3b4c5d6" \
  -H "Content-Type: application/json" \
  -d @c:\Users\Dell User\Desktop\bait\selfdb-schema.sql
```

### 3. Environment Configuration
Your `.env.local` is already configured with:
- SELFDB_URL=http://localhost:8000
- SELFDB_API_KEY=selfdb-a1b2c3d4-e5f6-a7b8-c9d0-e1f2a3b4c5d6
- SELFDB_PROJECT_ID=explainapro

## Integration Complete

### What's Been Done:
✅ **Database Schema** - Created PostgreSQL schema with all tables
✅ **SelfDB Client** - TypeScript client for API communication  
✅ **API Endpoints** - Updated to use SelfDB instead of Prisma
✅ **Environment Config** - Configured for SelfDB connection

### API Endpoints Updated:
- `/api/users` - User management via SelfDB
- `/api/projects` - Project CRUD operations
- `/api/generate-script` - Script generation (unchanged)
- `/api/research-news` - News research (unchanged)
- `/api/analyze-video` - Video analysis (unchanged)

### Database Tables:
- `users` - User accounts and subscriptions
- `projects` - Video projects metadata
- `project_settings` - Project configuration
- `slides` - Individual video slides
- `render_jobs` - Video rendering progress

## Next Steps

1. **Start SelfDB** using the manual commands above
2. **Run schema setup** to create tables
3. **Test integration** by creating a user/project
4. **Deploy** both services together

The ExplainaPro app will now use SelfDB as its backend database with full authentication and data persistence!
