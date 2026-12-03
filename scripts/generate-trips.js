// Generates made-up sample trips into data/trips.json.
// All data is fictional - no real people or customers.
// Usage: node scripts/generate-trips.js [count]   (count: 20-30, default 25)

const fs = require('fs');
const path = require('path');

// Fixed seed: same seed -> same trips.json on every run (no Math.random)
let seed = 42;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}

const COUNT = Number(process.argv[2]) || 25;
if (COUNT < 20 || COUNT > 30) {
  console.error('Count must be between 20 and 30');
  process.exit(1);
}

const destinations = [
  { city: 'Lisbon', country: 'Portugal' },
  { city: 'Kyoto', country: 'Japan' },
  { city: 'Istanbul', country: 'Turkey' },
  { city: 'Cape Town', country: 'South Africa' },
  { city: 'Reykjavik', country: 'Iceland' },
  { city: 'Bali', country: 'Indonesia' },
  { city: 'Dubai', country: 'United Arab Emirates' },
  { city: 'Hunza', country: 'Pakistan' },
  { city: 'Marrakech', country: 'Morocco' },
  { city: 'Cusco', country: 'Peru' },
  { city: 'Rome', country: 'Italy' },
  { city: 'Queenstown', country: 'New Zealand' },
];
const categories = ['Adventure', 'Beach', 'City Break', 'Culture', 'Nature'];

const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

const trips = [];
for (let i = 1; i <= COUNT; i++) {
  const dest = pick(destinations);
  const nights = between(3, 12);
  const start = new Date(Date.UTC(2027, 0, 1) + between(0, 300) * 86400000);
  const end = new Date(start.getTime() + nights * 86400000);
  trips.push({
    id: i,
    title: `${nights}-night ${dest.city} getaway`,
    destination: dest.city,
    country: dest.country,
    category: pick(categories),
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
    nights,
    priceUsd: between(4, 40) * 50 + nights * 60,
    seatsAvailable: between(0, 20),
  });
}

const outFile = path.join(__dirname, '..', 'data', 'trips.json');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(trips, null, 2) + '\n');
console.log(`Wrote ${trips.length} sample trips to data/trips.json`);
