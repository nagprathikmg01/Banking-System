const axios = require('axios');

const API = 'http://localhost:3000/api';

const FIRST_NAMES = [
  'James', 'Olivia', 'Noah', 'Emma', 'William', 'Ava', 'Benjamin', 'Sophia',
  'Lucas', 'Isabella', 'Henry', 'Mia', 'Alexander', 'Charlotte', 'Mason',
  'Amelia', 'Ethan', 'Harper', 'Daniel', 'Evelyn', 'Michael', 'Aria', 'Jackson',
  'Scarlett', 'Sebastian', 'Luna', 'Aiden', 'Chloe', 'Matthew', 'Penelope',
  'Samuel', 'Layla', 'David', 'Riley', 'Joseph', 'Zoey', 'Carter', 'Nora',
  'Owen', 'Lily', 'Wyatt', 'Eleanor', 'John', 'Hannah', 'Jack', 'Lillian',
  'Luke', 'Addison', 'Dylan', 'Aubrey',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
];

const ACCOUNT_TYPES = ['SAVINGS', 'CHECKING', 'BUSINESS'];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

async function seed() {
  console.log('\n🌱  NexaBank - Remote Seed Script Starting...');
  console.log('━'.repeat(60));

  const ACCOUNT_COUNT = 50; // Reducing count for faster HTTP seeding
  console.log(`📥  Registering ${ACCOUNT_COUNT} accounts via API...\n`);

  for (let i = 0; i < ACCOUNT_COUNT; i++) {
    const firstName = FIRST_NAMES[randomInt(0, FIRST_NAMES.length - 1)];
    const lastName = LAST_NAMES[randomInt(0, LAST_NAMES.length - 1)];
    const name = `${firstName} ${lastName}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Date.now()}${i}@email.com`;
    const pin = String(randomInt(1000, 9999));
    const type = ACCOUNT_TYPES[randomInt(0, 2)];
    const balance = randomFloat(500, 5000);

    try {
      await axios.post(`${API}/auth/register`, {
        holderName: name,
        email: email,
        pin: pin,
        type: type,
        initialBalance: balance
      });
      process.stdout.write('.');
    } catch (err) {
      console.error('\n❌ Registration failed:', err.response ? err.response.data.message : err.message);
    }
  }

  console.log('\n\n✨  Seeding complete! Refresh your dashboard to see new accounts.');
}

seed().catch(console.error);
