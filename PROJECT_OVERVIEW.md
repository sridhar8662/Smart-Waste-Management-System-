# Project Overview

## Smart Waste Management System
A comprehensive, production-ready IoT waste management system demonstrating cloud computing, network security, and web application security principles.

## 📋 Table of Contents

1. [Quick Links](#quick-links)
2. [Project Summary](#project-summary)
3. [Architecture](#architecture)
4. [File Structure](#file-structure)
5. [Technology Stack](#technology-stack)
6. [Security Features](#security-features)
7. [API Reference](#api-reference)
8. [Getting Started](#getting-started)

## 🔗 Quick Links

- **[QUICKSTART.md](./QUICKSTART.md)** - Get running in 5 minutes
- **[README.md](./README.md)** - Complete documentation
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment guide
- **[SECURITY.md](./SECURITY.md)** - Security implementation details

## 📊 Project Summary

### What This Project Demonstrates

#### ☁️ Cloud Computing
- ✅ Serverless architecture (Supabase Edge Functions)
- ✅ Cloud database (PostgreSQL)
- ✅ Scalable infrastructure
- ✅ Environment variable management
- ✅ Auto-scaling capabilities
- ✅ Cloud storage concepts

#### 🔐 Network Security
- ✅ HTTPS/TLS encryption
- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting (DDoS prevention)
- ✅ CORS configuration
- ✅ Secure API endpoints

#### 🛡️ Web Application Security
- ✅ Input validation (all APIs)
- ✅ SQL injection prevention
- ✅ XSS attack prevention
- ✅ CSRF protection (token-based)
- ✅ Row Level Security (RLS)
- ✅ Secure headers

### Key Features

#### Frontend (React + Vite)
- Modern SaaS-style dashboard
- Real-time data updates (5-second refresh)
- Interactive charts (Chart.js)
- Interactive map (Leaflet)
- Responsive design
- Login/Registration system

#### Backend (Supabase Edge Functions)
- RESTful API design
- JWT authentication
- Rate limiting middleware
- Input sanitization
- Error handling
- CORS support

#### Database (PostgreSQL via Supabase)
- Time-series data storage
- Row Level Security
- Optimized indexes
- Foreign key relationships
- Automated backups

#### IoT Simulator
- Realistic data generation
- Multiple bin simulation
- Auto-initialization
- Random events
- Real-time updates

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        User's Browser                           │
│                      (React + Vite SPA)                         │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ HTTPS + JWT
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                    Supabase Cloud Platform                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │            Edge Functions (Deno Runtime)                  │ │
│  ├───────────────────────────────────────────────────────────┤ │
│  │                                                           │ │
│  │  /auth/                /bins/                            │ │
│  │  ├─ register           ├─ bin-data (POST)                │ │
│  │  └─ login              ├─ list (GET)                     │ │
│  │                        ├─ alerts (GET)                   │ │
│  │                        └─ route-optimization (GET)       │ │
│  │                                                           │ │
│  │  Security:                                                │ │
│  │  • JWT verification                                       │ │
│  │  • Rate limiting (100 req/min)                           │ │
│  │  • Input validation                                       │ │
│  │  • CORS headers                                           │ │
│  │                                                           │ │
│  └───────────────────────┬───────────────────────────────────┘ │
│                          │                                     │
│                          │ Parameterized Queries               │
│                          ▼                                     │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │              PostgreSQL Database                          │ │
│  ├───────────────────────────────────────────────────────────┤ │
│  │                                                           │ │
│  │  Tables:                                                  │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐          │ │
│  │  │  users   │  │   bins   │  │  bin_data    │          │ │
│  │  ├──────────┤  ├──────────┤  ├──────────────┤          │ │
│  │  │ id       │  │ id       │  │ id           │          │ │
│  │  │ email    │  │ name     │  │ bin_id (FK)  │          │ │
│  │  │ password │  │ location │  │ fill_level   │          │ │
│  │  │ created  │  │ lat/long │  │ temperature  │          │ │
│  │  └──────────┘  │ capacity │  │ timestamp    │          │ │
│  │                │ fill_lvl │  └──────────────┘          │ │
│  │                │ updated  │                             │ │
│  │                └──────────┘                             │ │
│  │                                                           │ │
│  │  Security:                                                │ │
│  │  • Row Level Security (RLS) enabled                      │ │
│  │  • Policies for auth control                             │ │
│  │  • Indexes for performance                               │ │
│  │                                                           │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                           ▲
                           │
                           │ HTTPS (No Auth)
                           │
┌──────────────────────────┴──────────────────────────────────────┐
│                      IoT Simulator                              │
│                     (Node.js Script)                            │
│                                                                 │
│  • Creates 5 sample bins                                       │
│  • Sends data every 3 seconds                                  │
│  • Simulates realistic fill patterns                           │
│  • Random collection events                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 📁 File Structure

```
project/
│
├── 📄 Documentation
│   ├── README.md                    # Main documentation
│   ├── QUICKSTART.md                # 5-minute setup guide
│   ├── DEPLOYMENT.md                # Production deployment
│   ├── SECURITY.md                  # Security details
│   └── PROJECT_OVERVIEW.md          # This file
│
├── 🎨 Frontend (React + TypeScript)
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   │   ├── BinCard.tsx          # Individual bin display
│   │   │   ├── AlertsPanel.tsx      # Alert notifications
│   │   │   ├── ChartsSection.tsx    # Chart.js charts
│   │   │   └── MapView.tsx          # Leaflet map
│   │   │
│   │   ├── pages/                   # Page components
│   │   │   ├── Login.tsx            # Login/Register page
│   │   │   └── Dashboard.tsx        # Main dashboard
│   │   │
│   │   ├── contexts/                # React contexts
│   │   │   └── AuthContext.tsx      # Auth state management
│   │   │
│   │   ├── services/                # API services
│   │   │   └── api.ts               # API client functions
│   │   │
│   │   ├── App.tsx                  # Main app component
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Global styles
│   │
│   ├── public/                      # Static assets
│   ├── index.html                   # HTML template
│   ├── package.json                 # Dependencies
│   ├── vite.config.ts               # Vite configuration
│   ├── tsconfig.json                # TypeScript config
│   ├── tailwind.config.js           # Tailwind config
│   └── .env.example                 # Environment template
│
├── ☁️ Backend (Supabase Edge Functions)
│   └── supabase/
│       └── functions/
│           ├── auth/                # Authentication
│           │   └── index.ts         # Login/Register endpoints
│           │
│           └── bins/                # Bin management
│               └── index.ts         # CRUD operations + alerts
│
├── 🤖 IoT Simulator
│   └── simulator/
│       ├── simulator.js             # Main simulator script
│       ├── package.json             # Simulator dependencies
│       └── .env.example             # Environment template
│
└── ⚙️ Configuration
    ├── eslint.config.js             # ESLint rules
    ├── postcss.config.js            # PostCSS config
    └── .gitignore                   # Git ignore rules
```

## 🛠️ Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3.1 | UI framework |
| TypeScript | 5.5.3 | Type safety |
| Vite | 5.4.2 | Build tool |
| Tailwind CSS | 3.4.1 | Styling |
| Chart.js | 4.4.1 | Data visualization |
| React-Chartjs-2 | 5.2.0 | Chart.js React wrapper |
| Leaflet | 1.9.4 | Mapping |
| React-Leaflet | 4.2.1 | Leaflet React wrapper |
| Lucide React | 0.344.0 | Icons |

### Backend
| Technology | Purpose |
|------------|---------|
| Supabase Edge Functions | Serverless API |
| Deno | Edge function runtime |
| PostgreSQL | Database |
| Bcrypt | Password hashing |
| JWT (djwt) | Authentication |

### Development Tools
| Tool | Purpose |
|------|---------|
| ESLint | Code linting |
| TypeScript ESLint | TS-specific linting |
| Autoprefixer | CSS vendor prefixes |
| PostCSS | CSS processing |

## 🔒 Security Features

### Authentication & Authorization
- **JWT Tokens**: HMAC-SHA256 signed, 24-hour expiration
- **Password Hashing**: Bcrypt with automatic salting
- **Protected Routes**: Frontend and backend route protection
- **Session Management**: Secure token storage and validation

### Network Security
- **HTTPS Only**: All traffic encrypted with TLS
- **CORS**: Configured cross-origin policies
- **Rate Limiting**: 100 requests/minute per IP
- **Input Validation**: All inputs validated and sanitized

### Database Security
- **Row Level Security**: Enabled on all tables
- **Parameterized Queries**: SQL injection prevention
- **Access Policies**: Fine-grained access control
- **Encrypted Storage**: Data encrypted at rest

### Application Security
- **XSS Prevention**: Input sanitization
- **CSRF Protection**: Token-based authentication
- **Error Handling**: Secure error messages
- **Audit Logging**: Activity tracking in Supabase

## 📡 API Reference

### Base URL
```
Production: https://your-project.supabase.co/functions/v1
Local: http://localhost:54321/functions/v1
```

### Endpoints

#### Authentication (No auth required)
```
POST /auth/register
POST /auth/login
```

#### Bin Management
```
POST /bins/bin-data           # No auth (for IoT devices)
GET  /bins/list               # Auth required
GET  /bins/alerts             # Auth required
GET  /bins/route-optimization # Auth required
```

### Request Examples

**Register**:
```bash
curl -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure123"
  }'
```

**Login**:
```bash
curl -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure123"
  }'
```

**Get Bins** (requires JWT):
```bash
curl -X GET $BASE_URL/bins/list \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Submit Bin Data** (no auth):
```bash
curl -X POST $BASE_URL/bins/bin-data \
  -H "Content-Type: application/json" \
  -d '{
    "binId": "uuid-here",
    "fillLevel": 75.5,
    "temperature": 22.3
  }'
```

## 🚀 Getting Started

### Option 1: Quick Start (5 minutes)
Follow [QUICKSTART.md](./QUICKSTART.md)

### Option 2: Full Setup

1. **Clone and install**:
   ```bash
   npm install
   ```

2. **Configure environment** (create `.env`):
   ```bash
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

3. **Start frontend**:
   ```bash
   npm run dev
   ```

4. **Start simulator**:
   ```bash
   cd simulator
   npm install
   cp .env.example .env
   # Edit .env with your credentials
   npm start
   ```

5. **Open browser**:
   - Navigate to `http://localhost:5173`
   - Create an account
   - View the dashboard

## 📈 Dashboard Features

### 1. Summary Statistics
- Total bins count
- Active alerts
- Average fill level

### 2. Real-time Alerts
- Bins above 80% capacity
- Color-coded by priority
- Time-to-full predictions

### 3. Bin Monitoring
- Individual bin cards
- Fill level progress bars
- Color coding:
  - 🟢 Green: 0-40%
  - 🟡 Yellow: 41-80%
  - 🔴 Red: >80%
- Last update timestamps

### 4. Data Visualization
- **Line Chart**: Fill trends over time
- **Pie Chart**: Distribution by status
- **Bar Chart**: Current levels comparison

### 5. Geographic View
- Interactive map with bin locations
- Custom markers showing fill percentage
- Click markers for detailed information
- Auto-zoom to fit all bins

### 6. Auto-Refresh
- Data updates every 5 seconds
- Manual refresh button
- Real-time synchronization

## 🧪 Testing

### Manual Testing
```bash
# Run type checking
npm run typecheck

# Run linting
npm run lint

# Build for production
npm run build
```

### Security Testing
See [SECURITY.md](./SECURITY.md) for:
- SQL injection tests
- XSS prevention tests
- Rate limiting tests
- Authentication tests

## 📦 Deployment

### Frontend Options
- **Vercel** (recommended)
- **Netlify**
- **Railway**
- **AWS Amplify**

### Backend
- **Supabase** (already deployed)
- Edge Functions auto-scale
- No additional backend deployment needed

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## 📝 Environment Variables

### Frontend (`.env`)
```bash
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbG...
```

### Simulator (`simulator/.env`)
```bash
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbG...
```

### Edge Functions (Supabase Dashboard)
```bash
JWT_SECRET=your-secret-key-32-chars-min
```

## 🎓 Learning Resources

### Cloud Computing Concepts Demonstrated
- Serverless architecture
- Database as a Service (DBaaS)
- Edge computing
- API Gateway patterns
- Auto-scaling
- Environment management

### Security Concepts Demonstrated
- Authentication vs Authorization
- JWT tokens
- Password hashing
- Rate limiting
- SQL injection prevention
- XSS prevention
- CORS
- Row Level Security

### Web Development Concepts
- SPA (Single Page Application)
- RESTful API design
- Real-time data updates
- Responsive design
- State management
- Component architecture

## 📊 Performance Metrics

### Expected Performance
- Page Load: < 2 seconds
- API Response: < 200ms
- Dashboard Refresh: 5 seconds
- Database Queries: < 50ms
- Chart Rendering: < 100ms

### Scalability
- **Current**: Handles 1000+ bins
- **Database**: Optimized with indexes
- **API**: Auto-scales with traffic
- **Frontend**: Static files on CDN

## 🔍 Troubleshooting

### Common Issues

1. **Build errors**: Delete `node_modules`, run `npm install`
2. **Auth errors**: Check JWT_SECRET is set
3. **CORS errors**: Verify Edge Function CORS headers
4. **Map not showing**: Check leaflet CSS import
5. **Data not updating**: Verify simulator is running

See individual documentation files for detailed troubleshooting.

## 📄 License

MIT License - Free for educational and commercial use.

## 🤝 Contributing

This is an educational project. Feel free to:
- Fork and modify
- Use as a learning resource
- Adapt for your projects
- Share with others

## 📞 Support

- **Documentation**: Start with [QUICKSTART.md](./QUICKSTART.md)
- **Deployment**: See [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Security**: See [SECURITY.md](./SECURITY.md)
- **Full Details**: See [README.md](./README.md)

---

**Built with ❤️ demonstrating modern full-stack development, cloud computing, and security best practices.**
