# Quick Start Guide

Get the Smart Waste Management System running in under 5 minutes!

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier works)

## Step 1: Get Supabase Credentials (2 minutes)

1. Go to [supabase.com](https://supabase.com) and sign in
2. Open your project (or create one if you haven't)
3. Go to **Settings** → **API**
4. Copy these two values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: Starts with `eyJhbG...`

## Step 2: Set Up Frontend (1 minute)

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create `.env` file** in the project root:
   ```bash
   VITE_SUPABASE_URL=paste_your_project_url_here
   VITE_SUPABASE_ANON_KEY=paste_your_anon_key_here
   ```

3. **Start the frontend**:
   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173)

## Step 3: Set Up Simulator (2 minutes)

1. **Navigate to simulator directory**:
   ```bash
   cd simulator
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create `.env` file** in the simulator directory:
   ```bash
   SUPABASE_URL=paste_your_project_url_here
   SUPABASE_ANON_KEY=paste_your_anon_key_here
   ```

4. **Start the simulator**:
   ```bash
   npm start
   ```

   You'll see bins being created and data being sent!

## Step 4: Use the Application

1. **Open the app** at [http://localhost:5173](http://localhost:5173)

2. **Create an account**:
   - Click "Create Account"
   - Enter email and password (min 6 characters)
   - Click "Create Account"

3. **View the dashboard**:
   - You'll automatically be logged in
   - Watch bins populate with data from the simulator
   - Data refreshes every 5 seconds automatically

## What You'll See

### Dashboard Features

1. **Summary Cards** (top):
   - Total number of bins
   - Active alerts (bins > 80% full)
   - Average fill level across all bins

2. **Alerts Section**:
   - Red/yellow warnings for bins needing attention
   - Estimated time to full
   - Location information

3. **Bin Cards**:
   - Individual bin status
   - Color-coded progress bars:
     - 🟢 Green (0-40%)
     - 🟡 Yellow (41-80%)
     - 🔴 Red (>80%)
   - Last update timestamp

4. **Charts**:
   - **Line Chart**: Fill levels over time
   - **Pie Chart**: Distribution by status
   - **Bar Chart**: Current levels for all bins

5. **Map**:
   - Interactive map with bin locations
   - Custom markers showing fill percentage
   - Click markers for details

## Simulator Explained

The simulator creates 5 bins in New York City:
- Bin A - Downtown (Main Street & 5th Ave)
- Bin B - Park Area (Central Park West)
- Bin C - Shopping District (Broadway & 42nd St)
- Bin D - Residential (East Village)
- Bin E - Business Center (Wall Street)

Every 3 seconds, it:
- Increases fill levels realistically
- Sends data to your Supabase backend
- Randomly empties bins (5% chance)
- Shows status in the terminal

## Troubleshooting

### "Failed to fetch" error
- ✅ Check your `.env` file has correct Supabase credentials
- ✅ Verify Supabase project is active
- ✅ Check browser console for specific error

### Simulator errors
- ✅ Make sure `.env` exists in the `simulator` directory
- ✅ Verify credentials are correct
- ✅ Check that you ran `npm install` in the simulator directory

### Login not working
- ✅ Password must be at least 6 characters
- ✅ Check browser console for errors
- ✅ Try clearing browser localStorage

### No data appearing
- ✅ Make sure the simulator is running
- ✅ Check the simulator terminal for errors
- ✅ Verify bins were created successfully
- ✅ Try refreshing the dashboard (click refresh icon)

## Next Steps

### Explore Features

1. **Test Alerts**:
   - Wait for bins to fill above 80%
   - See alerts appear automatically
   - Notice the "Time to Full" predictions

2. **View Analytics**:
   - Watch the line chart update in real-time
   - Observe the pie chart distribution change
   - Check the bar chart for all bin levels

3. **Test Authentication**:
   - Logout and login again
   - Create a second account
   - Each user has their own session

4. **Monitor Updates**:
   - Watch the "Last update" timestamp
   - Data refreshes every 5 seconds
   - Click refresh icon for manual update

### Production Deployment

Ready to deploy? See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- Vercel deployment (recommended)
- Netlify deployment
- Railway deployment
- Custom domain setup
- Production security hardening

### Security Features

Want to understand the security? See [SECURITY.md](./SECURITY.md) for:
- Authentication details
- Network security
- Database security
- Testing procedures

## API Endpoints Reference

### Authentication
```bash
# Register
curl -X POST http://localhost:54321/functions/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:54321/functions/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Bin Management (requires JWT token)
```bash
# Get all bins
curl -X GET http://localhost:54321/functions/v1/bins/list \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get alerts
curl -X GET http://localhost:54321/functions/v1/bins/alerts \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Submit bin data (no auth required)
curl -X POST http://localhost:54321/functions/v1/bins/bin-data \
  -H "Content-Type: application/json" \
  -d '{"binId":"bin-uuid","fillLevel":75,"temperature":22.5}'
```

## Tips & Tricks

### 1. Speed Up Fill Levels
Edit `simulator/simulator.js` and increase `fillRate`:
```javascript
fillRate: 0.5 + Math.random() * 5.0,  // Faster fill rate
```

### 2. Change Simulation Interval
Edit `simulator/simulator.js`:
```javascript
setInterval(simulateData, 1000);  // Every 1 second instead of 3
```

### 3. Add More Bins
Edit `simulator/simulator.js` and add to the `bins` array:
```javascript
{
  id: null,
  name: 'Bin F - Your Location',
  location: 'Your Address',
  latitude: 40.7489,
  longitude: -73.9680,
  capacity: 100,
}
```

### 4. Test Alerts Immediately
Set a bin to high fill level in the database:
1. Go to Supabase Dashboard
2. Open Table Editor → `bins`
3. Set `current_fill_level` to 85
4. Refresh the dashboard
5. See the alert appear

### 5. Export Data
Use Supabase to export your data:
1. Go to Table Editor
2. Select `bin_data` table
3. Click Export
4. Download as CSV

## Common Questions

**Q: Can I use this with real IoT devices?**
A: Yes! Replace the simulator with your device. Just POST data to `/bins/bin-data`.

**Q: How do I add more users?**
A: Just create accounts via the UI. Each user can login independently.

**Q: Can I change the map location?**
A: Yes! Edit the bin coordinates in `simulator/simulator.js`.

**Q: Is this production-ready?**
A: It's a great foundation! See SECURITY.md for production hardening steps.

**Q: How do I stop auto-refresh?**
A: Edit `src/pages/Dashboard.tsx` and remove the `setInterval` in useEffect.

**Q: Can I customize the charts?**
A: Yes! Edit `src/components/ChartsSection.tsx` to customize Chart.js options.

## Support

- **Documentation**: See README.md for full details
- **Deployment**: See DEPLOYMENT.md for hosting guide
- **Security**: See SECURITY.md for security details
- **Issues**: Check Supabase logs and browser console

## Demo Credentials

For a quick demo (after creating your account):
- Email: `demo@example.com`
- Password: `demo123`

Or create your own account in seconds!

---

**That's it!** You now have a fully functional IoT waste management system running locally. Enjoy exploring! 🎉
