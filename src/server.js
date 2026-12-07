// WanderWays trip-search API
// Serves the generated sample trips from the PostgreSQL "trips" table (made-up data only).

const express = require('express');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;

// Connection settings come from the standard PG* environment variables
// (PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE) - see docker-compose.yml.
const pool = new Pool({ connectionTimeoutMillis: 5000 });
pool.on('error', (err) => console.error('Idle database client error:', err.message));

// Column aliases keep the JSON shape identical to the Task 1 response.
// Dates are cast to text so they come back as "YYYY-MM-DD" with no timezone shift.
const TRIPS_QUERY = `
  SELECT id,
         title,
         destination,
         country,
         category,
         start_date::text  AS "startDate",
         end_date::text    AS "endDate",
         nights,
         price_usd         AS "priceUsd",
         seats_available   AS "seatsAvailable"
  FROM trips
  ORDER BY id`;

const app = express();

// GET /trips - return the list of sample trips
app.get('/trips', async (req, res) => {
  try {
    const { rows } = await pool.query(TRIPS_QUERY);
    res.json(rows);
  } catch (err) {
    console.error('Trips query failed:', err.message);
    res.status(500).json({ error: 'Trip data not available. Is the database running and seeded?' });
  }
});

// GET /health - 200 when the API can reach the database (used by the Compose health check)
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'up' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

// Any other route
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const server = app.listen(PORT, () => {
  console.log(`WanderWays API listening on http://localhost:${PORT}`);
});

// Shut down cleanly on "docker compose stop" (SIGTERM) or Ctrl+C (SIGINT)
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`${signal} received, shutting down`);
    server.close(() => pool.end().then(() => process.exit(0)));
  });
}
