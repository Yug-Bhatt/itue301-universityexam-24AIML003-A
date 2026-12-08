require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const DEFAULT_HUBS = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi North Sorting Center',
    city: 'New Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Bengaluru Tech Park Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: true,
  },
  {
    name: 'Chennai Coastal Depot',
    city: 'Chennai',
    pincode: '600001',
    isOperational: false,
  },
];

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const agentName = process.env.SEED_AGENT_NAME || 'SwiftParcel Agent';
  const agentEmail = (process.env.SEED_AGENT_EMAIL || 'agent@swiftparcel.com').toLowerCase().trim();
  const agentPassword = process.env.SEED_AGENT_PASSWORD || 'Agent@123';

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  for (const hubData of DEFAULT_HUBS) {
    const existingHub = await Hub.findOne({ name: hubData.name, pincode: hubData.pincode });
    if (!existingHub) {
      await Hub.create(hubData);
      console.log(`Created hub: ${hubData.name}`);
    } else {
      console.log(`Hub already exists: ${hubData.name}`);
    }
  }

  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash(agentPassword, 10);
    await Customer.create({
      name: agentName,
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log(`Created demo agent account: ${agentEmail}`);
  } else {
    console.log(`Demo agent account already exists: ${agentEmail}`);
  }

  await mongoose.disconnect();
  console.log('Seeding completed');
}

seedDatabase().catch((error) => {
  console.error('Seed error:', error.message);
  process.exit(1);
});
