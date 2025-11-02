# Deployment Guide

## Quick Deployment for Development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
python -m http.server 3000
```

Then open http://localhost:3000 in your browser.

## Production Deployment Options

### Option 1: Heroku (Backend)
1. Create a Heroku account
2. Install Heroku CLI
3. Create a Procfile in backend directory:
```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```
4. Deploy:
```bash
heroku create your-app-name
heroku config:set SECRET_KEY=your-secret-key
git add .
git commit -m "Deploy to Heroku"
heroku push
```

### Option 2: Netlify (Frontend)
1. Create a Netlify account
2. Drag and drop the frontend folder to Netlify dashboard
3. Set up custom domain if needed

### Option 3: Docker
Create a docker-compose.yml file:
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=sqlite:///app/sweetshop.db
  
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```

## Environment Variables

Required environment variables:
- `DATABASE_URL`: Database connection string
- `SECRET_KEY`: JWT secret key (change in production!)

## Security Considerations

1. Change the default SECRET_KEY in production
2. Use HTTPS in production
3. Set up proper CORS origins
4. Use environment variables for sensitive data
5. Implement rate limiting for API endpoints
6. Use a production database (PostgreSQL recommended)

## Database Migration

For production, consider using PostgreSQL:
```bash
# Install PostgreSQL
createdb sweetshop
export DATABASE_URL=postgresql://user:password@localhost/sweetshop
python init_db.py
```

## Monitoring

Consider adding:
- Application monitoring (e.g., Sentry)
- Database monitoring
- Uptime monitoring
- Log aggregation

## Scaling

For high traffic:
- Use a reverse proxy (Nginx)
- Implement caching (Redis)
- Use a connection pool for database
- Consider horizontal scaling with load balancers