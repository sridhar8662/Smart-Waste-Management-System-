# Deployment Guide

This guide covers deploying the Smart Waste Management System to production.

## Architecture Overview

```
┌─────────────────┐
│  Frontend (SPA) │
│   React + Vite  │
└────────┬────────┘
         │
         │ HTTPS
         ▼
┌─────────────────────────────────┐
│     Supabase Cloud Platform     │
├─────────────────────────────────┤
│                                 │
│  ┌──────────────────────────┐  │
│  │   Edge Functions (Deno)  │  │
│  │   - /auth/*              │  │
│  │   - /bins/*              │  │
│  └──────────┬───────────────┘  │
│             │                   │
│             ▼                   │
│  ┌──────────────────────────┐  │
│  │   PostgreSQL Database    │  │
│  │   - Row Level Security   │  │
│  │   - Automated Backups    │  │
│  └──────────────────────────┘  │
│                                 │
└─────────────────────────────────┘
         ▲
         │
         │ HTTPS
         │
┌────────┴────────┐
│  IoT Simulator  │
│   (Node.js)     │
└─────────────────┘
```

## Prerequisites

- Supabase account (free tier available)
- Git repository (GitHub, GitLab, or Bitbucket)
- Domain name (optional, for custom domain)

## Step 1: Supabase Setup (Backend)

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - Project name: `waste-management`
   - Database password: (save this securely)
   - Region: Choose closest to your users
5. Click "Create new project"
6. Wait for project to be ready (~2 minutes)

### 1.2 Get API Credentials

1. Go to Project Settings > API
2. Copy the following:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: Starts with `eyJhbG...`
   - **service_role key**: Starts with `eyJhbG...` (keep this secret!)

### 1.3 Database Already Set Up

The database schema and Edge Functions have already been deployed via the CLI. Your Supabase project includes:

- ✅ Database tables (users, bins, bin_data)
- ✅ Row Level Security policies
- ✅ Edge Functions (auth, bins)
- ✅ Indexes for performance

## Step 2: Frontend Deployment

### Option A: Vercel (Recommended)

#### Why Vercel?
- Free tier with generous limits
- Automatic HTTPS
- Global CDN
- Perfect for React/Vite apps

#### Deployment Steps

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Configure Environment Variables**

   Create `.env.production`:
   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   ```

4. **Deploy**
   ```bash
   vercel
   ```

   Follow the prompts:
   - Set up and deploy? **Y**
   - Which scope? Choose your account
   - Link to existing project? **N**
   - Project name? **waste-management**
   - Directory? **./dist** (after running `npm run build`)
   - Override settings? **N**

5. **Set Environment Variables in Vercel Dashboard**
   - Go to your project on vercel.com
   - Settings > Environment Variables
   - Add:
     - `VITE_SUPABASE_URL` = your Supabase URL
     - `VITE_SUPABASE_ANON_KEY` = your anon key
   - Select all environments (Production, Preview, Development)

6. **Redeploy with Environment Variables**
   ```bash
   npm run build
   vercel --prod
   ```

### Option B: Netlify

#### Deployment Steps

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Build the Project**
   ```bash
   npm run build
   ```

3. **Login to Netlify**
   ```bash
   netlify login
   ```

4. **Deploy**
   ```bash
   netlify deploy --prod
   ```

   - Publish directory? **dist**
   - Authorize the CLI

5. **Set Environment Variables**
   - Go to netlify.com
   - Site settings > Environment variables
   - Add:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`

6. **Redeploy**
   ```bash
   npm run build
   netlify deploy --prod
   ```

### Option C: Railway

#### Deployment Steps

1. **Go to [railway.app](https://railway.app)**
2. **Sign up with GitHub**
3. **New Project > Deploy from GitHub repo**
4. **Select your repository**
5. **Add Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. **Build Command**: `npm run build`
7. **Start Command**: `npx serve dist -l 3000`
8. **Deploy**

Railway automatically:
- Installs dependencies
- Builds the project
- Serves the static files
- Provides HTTPS domain

## Step 3: IoT Simulator Deployment (Optional)

### Option A: Run Locally

Best for development and testing:

```bash
cd simulator
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm start
```

### Option B: Deploy to Cloud (Railway)

For continuous simulation:

1. **Create `simulator/Dockerfile`**:
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   CMD ["node", "simulator.js"]
   ```

2. **Deploy to Railway**:
   - New Project > Deploy from GitHub
   - Select simulator directory as root
   - Add environment variables:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`

### Option C: Deploy to Render

1. **Go to [render.com](https://render.com)**
2. **New > Background Worker**
3. **Connect your repository**
4. **Settings**:
   - Build Command: `cd simulator && npm install`
   - Start Command: `cd simulator && node simulator.js`
   - Environment Variables:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`

## Step 4: Security Hardening

### 4.1 Update CORS in Edge Functions

If deploying to a custom domain, update the CORS headers in:
- `supabase/functions/auth/index.ts`
- `supabase/functions/bins/index.ts`

Change:
```typescript
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",  // Change this
  // ...
};
```

To:
```typescript
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://yourdomain.com",
  // ...
};
```

Then redeploy Edge Functions.

### 4.2 Enable Supabase Security Features

1. **Go to Supabase Dashboard**
2. **Authentication > Settings**:
   - Enable email confirmation (optional)
   - Set password requirements
   - Configure rate limiting

3. **Database > Policies**:
   - Review RLS policies
   - Ensure all tables have RLS enabled

### 4.3 Set Up Environment-Specific Secrets

Generate a strong JWT secret:
```bash
openssl rand -base64 32
```

Update in Supabase Edge Functions environment.

## Step 5: Monitoring and Maintenance

### 5.1 Set Up Supabase Monitoring

1. **Database Health**:
   - Go to Database > Reports
   - Monitor query performance
   - Check connection pooling

2. **Edge Function Logs**:
   - Go to Edge Functions
   - View logs for each function
   - Set up error alerts

### 5.2 Frontend Monitoring

Add error tracking (optional):
- Sentry
- LogRocket
- Datadog

### 5.3 Database Backups

Supabase automatically backs up your database, but you can:
1. Go to Database > Backups
2. Configure backup schedule
3. Download manual backups

## Step 6: Custom Domain (Optional)

### For Vercel:

1. **Go to Project Settings > Domains**
2. **Add your domain**
3. **Configure DNS**:
   - Add CNAME record pointing to `cname.vercel-dns.com`

### For Netlify:

1. **Go to Domain Settings**
2. **Add custom domain**
3. **Configure DNS**:
   - Add CNAME record or Netlify DNS

### For Railway:

1. **Go to Settings > Domains**
2. **Add custom domain**
3. **Configure DNS as instructed**

## Troubleshooting

### Frontend Issues

**Error: Failed to fetch**
- Check Supabase URL in environment variables
- Verify CORS settings in Edge Functions
- Check browser console for details

**Authentication not working**
- Verify JWT_SECRET is set in Edge Functions
- Check token expiration
- Clear browser localStorage

### Backend Issues

**Database connection errors**
- Check RLS policies
- Verify service role key
- Check Edge Function logs

**Edge Function timeouts**
- Check function logs in Supabase
- Verify database queries are optimized
- Check for infinite loops

### Simulator Issues

**Bins not appearing**
- Verify simulator environment variables
- Check database permissions
- View Edge Function logs for errors

**Rate limiting errors**
- Reduce simulation frequency
- Check rate limit settings
- Use service role key if needed

## Performance Optimization

### Frontend

1. **Enable Compression**:
   - Vercel and Netlify do this automatically

2. **Optimize Images**:
   ```bash
   npm install --save-dev vite-plugin-imagemin
   ```

3. **Code Splitting**:
   - Already configured in Vite
   - Consider lazy loading dashboard components

### Backend

1. **Database Indexes**:
   - Already added for common queries
   - Monitor slow queries in Supabase

2. **Edge Function Optimization**:
   - Cache frequently accessed data
   - Use database connection pooling

3. **CDN for Static Assets**:
   - Automatically handled by Vercel/Netlify

## Scaling Considerations

### When to Scale

Monitor these metrics:
- Response times > 500ms
- Database connections > 80% of pool
- Error rate > 1%
- Edge Function invocations > free tier limit

### Scaling Options

1. **Upgrade Supabase Plan**:
   - Pro: $25/month
   - More database resources
   - Higher rate limits
   - Better support

2. **Optimize Queries**:
   - Add indexes
   - Use database views
   - Implement caching

3. **Horizontal Scaling**:
   - Edge Functions scale automatically
   - Frontend CDN scales automatically
   - Database can use read replicas (Pro plan)

## Cost Estimation

### Free Tier Limits

**Supabase Free**:
- 500 MB database
- 2 GB bandwidth
- 500K Edge Function invocations
- Perfect for development and small deployments

**Vercel Free**:
- 100 GB bandwidth
- Unlimited deployments
- Automatic HTTPS

**Total Cost**: $0/month for small-scale use

### Production Costs

**Small Production** (~1000 users):
- Supabase Pro: $25/month
- Vercel Pro: $20/month (if needed)
- **Total**: $25-45/month

**Medium Production** (~10,000 users):
- Supabase Team: $599/month
- Vercel Team: $20/month
- **Total**: ~$620/month

## Checklist

Before going to production:

- [ ] Supabase project created and configured
- [ ] Database migrations applied
- [ ] Edge Functions deployed
- [ ] Environment variables set
- [ ] Frontend deployed to hosting platform
- [ ] Custom domain configured (optional)
- [ ] CORS updated for production domain
- [ ] SSL/HTTPS verified
- [ ] Authentication tested
- [ ] Rate limiting tested
- [ ] Simulator running (if needed)
- [ ] Error monitoring set up
- [ ] Backups verified
- [ ] Documentation updated

## Support

For issues:
1. Check Supabase logs
2. Check Edge Function logs
3. Review browser console
4. Check this documentation
5. Search GitHub issues

## Next Steps

After deployment:
1. Create first user account
2. Run simulator to populate data
3. Monitor dashboard for real-time updates
4. Test all security features
5. Share with stakeholders
