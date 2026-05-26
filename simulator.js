
import dotenv from "dotenv";

dotenv.config();

// ✅ ENV VARIABLES
const SUPABASE_URL = process.env.SUPABASE_URL || "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const IOT_API_KEY = process.env.IOT_API_KEY;

// ✅ API ENDPOINT
const API_ENDPOINT = `${SUPABASE_URL}/functions/v1/bins`;

// ✅ BIN DATA
const bins = [
  {
    id: null,
    name: "Bin A - Downtown",
    location: "Main Street & 5th Ave",
    latitude: 40.7589,
    longitude: -73.9851,
    capacity: 100,
  },
  {
    id: null,
    name: "Bin B - Park Area",
    location: "Central Park West",
    latitude: 40.7829,
    longitude: -73.9654,
    capacity: 100,
  },
  {
    id: null,
    name: "Bin C - Shopping District",
    location: "Broadway & 42nd St",
    latitude: 40.758,
    longitude: -73.9855,
    capacity: 100,
  },
  {
    id: null,
    name: "Bin D - Residential",
    location: "East Village",
    latitude: 40.7264,
    longitude: -73.9818,
    capacity: 100,
  },
  {
    id: null,
    name: "Bin E - Business Center",
    location: "Wall Street",
    latitude: 40.7069,
    longitude: -74.0113,
    capacity: 100,
  },
];

// ✅ SIMULATION STATE
const binStates = bins.map(() => ({
  currentFillLevel: Math.random() * 40,
  fillRate: 0.5 + Math.random() * 2.0,
}));

// ✅ CREATE BIN IN DATABASE
async function createBin(bin) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/bins`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        name: bin.name,
        location: bin.location,
        latitude: bin.latitude,
        longitude: bin.longitude,
        capacity: bin.capacity,
        current_fill_level: 0,
      }),
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error(text);
    }

    const data = JSON.parse(text);
    return data[0].id;
  } catch (error) {
    console.error(`❌ Error creating bin ${bin.name}:`, error.message);
    return null;
  }
}

// ✅ INITIALIZE ALL BINS
async function initializeBins() {
  console.log("Initializing bins...\n");

  for (let i = 0; i < bins.length; i++) {
    const binId = await createBin(bins[i]);

    if (binId) {
      bins[i].id = binId;
      console.log(`✅ Created ${bins[i].name} (ID: ${binId})`);
    }
  }

  console.log("\nAll bins initialized!\n");
}

// ✅ SEND DATA TO EDGE FUNCTION
async function sendBinData(bin, fillLevel) {
  const temperature = 15 + Math.random() * 15;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": IOT_API_KEY,                     // IoT Security
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}` // Supabase required
      },
      body: JSON.stringify({
        binId: bin.id,
        fillLevel: Math.min(100, Math.max(0, fillLevel)),
        temperature: parseFloat(temperature.toFixed(1)),
      }),
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} → ${text}`);
    }

    return true;
  } catch (error) {
    console.error(`❌ Error sending data for ${bin.name}:`, error.message);
    return false;
  }
}

// ✅ SIMULATION LOOP
async function simulateData() {
  console.log("---- Simulation Cycle ----");
  console.log(`Time: ${new Date().toLocaleTimeString()}\n`);

  for (let i = 0; i < bins.length; i++) {
    const bin = bins[i];
    if (!bin.id) continue;

    const state = binStates[i];

    // Increase fill level
    state.currentFillLevel += state.fillRate + (Math.random() - 0.3);
    state.currentFillLevel = Math.max(0, state.currentFillLevel);

    if (state.currentFillLevel > 100) {
      state.currentFillLevel = 100;
    }

    // Random empty event
    if (Math.random() < 0.05) {
      state.currentFillLevel = 0;
      console.log(`🔄 ${bin.name} was emptied!`);
    }

    const success = await sendBinData(bin, state.currentFillLevel);

    if (success) {
      const icon =
        state.currentFillLevel > 80
          ? "🔴"
          : state.currentFillLevel > 40
          ? "🟡"
          : "🟢";

      console.log(
        `${icon} ${bin.name}: ${state.currentFillLevel.toFixed(
          1
        )}% (${state.fillRate.toFixed(2)}%/cycle)`
      );
    }
  }

  console.log("\n");
}

// ✅ MAIN FUNCTION
async function main() {
  console.log("=".repeat(50));
  console.log("🗑️  IoT Waste Management Simulator");
  console.log("=".repeat(50));
  console.log(`API Endpoint: ${API_ENDPOINT}\n`);

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !IOT_API_KEY) {
    console.error("❌ Missing environment variables!");
    console.log("\nRequired in .env:");
    console.log("SUPABASE_URL=...");
    console.log("SUPABASE_ANON_KEY=...");
    console.log("IOT_API_KEY=...\n");
    process.exit(1);
  }

  await initializeBins();

  console.log("Starting simulation...");
  console.log("Data will be sent every 3 seconds");
  console.log("Press Ctrl+C to stop\n");

  setInterval(simulateData, 3000);
  await simulateData();
}

main().catch(console.error);