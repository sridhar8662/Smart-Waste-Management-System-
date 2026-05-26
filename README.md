# Smart Waste Management System

A secure, cloud-enabled, full-stack IoT waste management system with real-time monitoring, analytics, and route optimization.

## Features

### Cloud Computing
- Serverless architecture using Supabase Edge Functions
- Cloud database (PostgreSQL via Supabase)
- Scalable infrastructure
- Auto-refresh dashboard (5-second intervals)

### Network Security
- JWT Authentication with secure token management
- Password hashing using bcrypt
- Rate limiting (100 requests per minute per IP)
- CORS configuration for cross-origin security
- HTTPS enforcement via Supabase

### Web Application Security
- Input validation and sanitization on all APIs
- Protection against:
  - SQL Injection (parameterized queries)
  - XSS attacks (input sanitization)
  - CSRF attacks (token-based authentication)
- Row Level Security (RLS) policies on all database tables
- Secure password requirements (minimum 6 characters)

### Dashboard Features
1. **Bin List**: Real-time fill levels with color-coded progress bars
   - Green (0-40%)
   - Yellow (41-80%)
   - Red (>80%)

2. **Alerts**: Automatic alerts for bins above 80% capacity

3. **Charts** (Chart.js):
   - Line Chart: Fill level trends over time
   - Pie Chart: Bin distribution by fill level
   - Bar Chart: Current fill levels for all bins

4. **Interactive Map** (Leaflet):
   - Real-time bin locations
   - Custom markers with fill level indicators
   - Popups with detailed bin information

5. **Route Optimization**: Bins sorted by fill level for efficient collection

6. **Predictive Analytics**: Time-to-full estimation for each bin

## Project Structure

```
project/
├── src/
│   ├── components/          # React components
│   │   ├── BinCard.tsx
│   │   ├── AlertsPanel.tsx
│   │   ├── ChartsSection.tsx
│   │   └── MapView.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx  # Authentication state management
│   ├── pages/
│   │   ├── Login.tsx        # Login/Register page
│   │   └── Dashboard.tsx    # Main dashboard
│   ├── services/
│   │   └── api.ts           # API service layer
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   └── functions/
│       ├── auth/            # Authentication endpoints
│       └── bins/            # Bin management endpoints
├── simulator/
│   ├── simulator.js         # IoT bin simulator
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication (Supabase Edge Functions)
- `POST /functions/v1/auth/register` - Register new user
- `POST /functions/v1/auth/login` - User login

### Bin Management (Supabase Edge Functions)
- `POST /functions/v1/bins/bin-data` - Submit bin sensor data (no auth required)
- `GET /functions/v1/bins/list` - Get all bins with history (auth required)
- `GET /functions/v1/bins/alerts` - Get bins above 80% (auth required)
- `GET /functions/v1/bins/route-optimization` - Get optimized collection route (auth required)

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Supabase account

### 1. Clone and Install

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

The database schema has been automatically applied via Supabase migrations. It includes:
- `users` table with bcrypt password hashing
- `bins` table for waste bin information
- `bin_data` table for time-series sensor data
- Row Level Security (RLS) policies on all tables

### 4. Run the Frontend

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 5. Run the IoT Simulator

```bash
cd simulator
npm install

# Create .env file with your Supabase credentials
cp .env.example .env
# Edit .env with your actual credentials

# Run the simulator
npm start
```

The simulator will:
- Create 5 sample bins in different locations
- Send realistic sensor data every 3 seconds
- Simulate fill level increases over time
- Randomly empty bins to simulate collection

## Security Features

### Authentication
- JWT tokens with 24-hour expiration
- Secure password hashing with bcrypt
- Protected routes requiring valid tokens

### Rate Limiting
- 100 requests per minute per IP address
- Prevents DDoS attacks and API abuse

### Input Validation
- Email format validation
- Password strength requirements
- Fill level range validation (0-100%)
- Temperature range validation

### Database Security
- Row Level Security (RLS) enabled on all tables
- Authenticated users can only access their own data
- Service role access for Edge Functions
- Parameterized queries prevent SQL injection

### Cross-Origin Security
- CORS headers properly configured
- Only allows specified origins in production

## Cloud Deployment

### Supabase (Already Deployed)
The Edge Functions are already deployed to Supabase and ready to use. No additional deployment needed.

### Frontend Deployment Options

#### Option 1: Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

#### Option 2: Netlify
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod
```

#### Option 3: Railway
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically

### Environment Variables for Production
Make sure to set these in your deployment platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Usage

### First Time Setup
1. Open the application
2. Click "Create Account"
3. Register with your email and password
4. Login with your credentials

### Running the Simulator
1. Start the simulator in a separate terminal
2. Watch as bins populate with data
3. Observe real-time updates in the dashboard

### Dashboard Features
- **Auto-refresh**: Data updates every 5 seconds automatically
- **Manual refresh**: Click the refresh icon for immediate update
- **Alerts**: Red/yellow notifications for bins needing attention
- **Charts**: Visual analytics of fill levels over time
- **Map**: Geographic view of all bin locations
- **Route optimization**: View optimized collection routes

## Technology Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- Chart.js for data visualization
- Leaflet for mapping
- Lucide React for icons

### Backend
- Supabase Edge Functions (Deno runtime)
- PostgreSQL database
- Row Level Security (RLS)

### Security
- JWT authentication
- Bcrypt password hashing
- Rate limiting
- Input sanitization
- CORS protection

## Testing the Security Features

### Rate Limiting
Try making more than 100 requests per minute to see rate limiting in action:
```bash
for i in {1..150}; do curl -X GET "YOUR_API_URL/bins/list" -H "Authorization: Bearer YOUR_TOKEN"; done
```

### SQL Injection Prevention
The system uses parameterized queries. Try submitting:
```
Email: admin' OR '1'='1
Password: anything
```
The login will fail safely without exposing the database.

### XSS Prevention
Input is sanitized. Try creating a bin with:
```
Name: <script>alert('XSS')</script>
```
The script tags will be escaped and rendered as text.

## Troubleshooting

### Frontend won't start
- Ensure Node.js v18+ is installed
- Delete `node_modules` and run `npm install` again
- Check that `.env` file has correct Supabase credentials

### Simulator errors
- Verify `.env` file exists in simulator directory
- Check Supabase credentials are correct
- Ensure bins table exists in database

### Authentication issues
- Clear browser localStorage
- Check JWT_SECRET is set in Edge Function environment
- Verify Supabase URL and keys are correct

## License

MIT License - Feel free to use this project for educational purposes.

## Security Note

This is a demonstration project. For production use:
- Use environment-specific JWT secrets
- Implement additional monitoring
- Add comprehensive logging
- Set up automated backups
- Implement API versioning
- Add comprehensive unit and integration tests
