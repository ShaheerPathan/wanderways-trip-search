// WanderWays trip-search API
// Serves the generated sample trips from data/trips.json (made-up data only).

const express = require('express');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const TRIPS_FILE = path.join(__dirname, '..', 'data', 'trips.json');

const app = express();

// GET /trips - return the list of sample trips
app.get('/trips', (req, res) => {
  fs.readFile(TRIPS_FILE, 'utf8', (err, raw) => {
    if (err) {
      console.error('Could not read trips file:', err.message);
      return res
        .status(500)
        .json({ error: 'Trip data not available. Run "npm run generate" first.' });
    }
    try {
      res.json(JSON.parse(raw));
    } catch (parseErr) {
      console.error('Invalid JSON in trips file:', parseErr.message);
      res.status(500).json({ error: 'Trip data is not valid JSON.' });
    }
  });
});

// Any other route
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log(`WanderWays API listening on http://localhost:${PORT}`);
});
