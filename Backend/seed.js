const dns = require("dns");
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/userModel");
const Booking = require("./models/bookingModel");
const { hashPassword } = require("./utils/auth/hashpassword");
const generateQRCode = require("./utils/qr/qrGenerator");

const TEST_PASSWORD = process.env.SEED_PASSWORD || "Test@1234";

async function connectWithDnsFallback(dbUrl) {
  try {
    await mongoose.connect(dbUrl);
  } catch (e) {
    const isSrvDnsIssue =
      /query(Txt|Srv)|ETIMEOUT|ESERVFAIL|ENOTFOUND/i.test(e?.message || "");
    if (isSrvDnsIssue && dbUrl.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      await mongoose.connect(dbUrl);
      return;
    }
    throw e;
  }
}

const SEED_CUSTOMERS = [
  {
    username: "Aanya Verma",
    email: "customer1@hirenfix.test",
    phone: "+1 (415) 555-0141",
    address: "742 Valencia St, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    role: "user",
    location: { type: "Point", coordinates: [-122.4216, 37.7611] },
  },
  {
    username: "Rohan Mehta",
    email: "customer2@hirenfix.test",
    phone: "+1 (415) 555-0188",
    address: "510 Hayes St, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
    role: "user",
    location: { type: "Point", coordinates: [-122.4249, 37.7768] },
  },
  {
    username: "Sophia Lin",
    email: "customer3@hirenfix.test",
    phone: "+1 (415) 555-0192",
    address: "1840 Folsom St, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    role: "user",
    location: { type: "Point", coordinates: [-122.4152, 37.7675] },
  },
];

const SEED_WORKERS = [
  {
    username: "Aarav Sharma",
    email: "worker1@hirenfix.test",
    phone: "+1 (415) 890-3321",
    address: "Mission District, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    role: "worker",
    skills: ["Plumbing", "Pipe Fitting", "Water Heater Repair"],
    dailyRate: 145,
    bio: "Licensed master plumber with 8+ years handling residential repiping, leak diagnostics, and tankless water heaters.",
    experience: "8 years",
    portfolio: [
      "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.4194, 37.7749] },
  },
  {
    username: "Elena Rostova",
    email: "worker2@hirenfix.test",
    phone: "+1 (415) 602-9184",
    address: "SoMa, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    role: "worker",
    skills: ["Electrical", "Smart Home", "Solar Wiring"],
    dailyRate: 175,
    bio: "Certified electrician specializing in breaker panel upgrades, EV chargers, solar wiring, and smart home automation.",
    experience: "9 years",
    portfolio: [
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.405, 37.7785] },
  },
  {
    username: "Marcus Vance",
    email: "worker3@hirenfix.test",
    phone: "+1 (415) 741-5520",
    address: "Noe Valley, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    role: "worker",
    skills: ["Carpentry", "Custom Cabinetry", "Wood Flooring"],
    dailyRate: 160,
    bio: "Finish carpenter crafting custom built-ins, kitchen cabinetry, hardwood installation, and structural trim.",
    experience: "11 years",
    portfolio: [
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.4312, 37.7502] },
  },
  {
    username: "Priya Nair",
    email: "worker4@hirenfix.test",
    phone: "+1 (415) 390-8812",
    address: "Sunset District, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
    role: "worker",
    skills: ["Painting", "Interior Finishing", "Drywall"],
    dailyRate: 125,
    bio: "Detail-focused interior/exterior painter and drywall finisher delivering crisp trim work and low-VOC coatings.",
    experience: "6 years",
    portfolio: [
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.486, 37.759] },
  },
  {
    username: "Kabir Patel",
    email: "worker5@hirenfix.test",
    phone: "+1 (415) 622-7704",
    address: "Richmond District, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    role: "worker",
    skills: ["AC Repair", "Electrical", "Smart Home"],
    dailyRate: 150,
    bio: "HVAC & climate technician certified for mini-splits, central AC troubleshooting, thermostat wiring, and duct sealing.",
    experience: "7 years",
    portfolio: [
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.464, 37.78] },
  },
  {
    username: "Daniel Brooks",
    email: "worker6@hirenfix.test",
    phone: "+1 (415) 442-1109",
    address: "Hayes Valley, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80",
    role: "worker",
    skills: ["Welding", "Pipe Fitting", "Plumbing"],
    dailyRate: 135,
    bio: "Structural metal fabricator and pipe fitter available for gate repairs, custom brackets, and heavy plumbing fixtures.",
    experience: "10 years",
    portfolio: [
      "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.426, 37.776] },
  },
];

async function upsertUser(data, hashedPassword) {
  let user = await User.findOne({ email: data.email });
  if (!user) {
    user = new User({
      ...data,
      password: hashedPassword,
      isEmailVerified: true,
    });
    user.qrUrl = await generateQRCode({
      userId: user._id,
      email: user.email,
      type: "identity",
    });
    await user.save();
    return { user, created: true };
  }

  Object.assign(user, {
    ...data,
    isEmailVerified: true,
  });
  if (!user.qrUrl) {
    user.qrUrl = await generateQRCode({
      userId: user._id,
      email: user.email,
      type: "identity",
    });
  }
  await user.save();
  return { user, created: false };
}

async function seedBookings(usersByEmail) {
  const c1 = usersByEmail["customer1@hirenfix.test"];
  const c2 = usersByEmail["customer2@hirenfix.test"];
  const c3 = usersByEmail["customer3@hirenfix.test"];
  const w1 = usersByEmail["worker1@hirenfix.test"];
  const w2 = usersByEmail["worker2@hirenfix.test"];
  const w3 = usersByEmail["worker3@hirenfix.test"];
  const w4 = usersByEmail["worker4@hirenfix.test"];

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const sampleBookings = [
    {
      user: c1._id,
      worker: w1._id,
      workDetails: "Plumbing",
      workAddress: "742 Valencia St, San Francisco, CA",
      location: { lat: 37.7611, lng: -122.4216 },
      startDate: new Date(now + 2 * day),
      endDate: new Date(now + 3 * day),
      totalCost: 290,
      status: "pending",
      paymentStatus: "pending",
    },
    {
      user: c1._id,
      worker: w2._id,
      workDetails: "Smart Home",
      workAddress: "742 Valencia St, San Francisco, CA",
      location: { lat: 37.7611, lng: -122.4216 },
      startDate: new Date(now + 5 * day),
      endDate: new Date(now + 6 * day),
      totalCost: 350,
      status: "accepted",
      acceptedAt: new Date(now - day),
      paymentStatus: "pending",
    },
    {
      user: c1._id,
      worker: w3._id,
      workDetails: "Carpentry",
      workAddress: "742 Valencia St, San Francisco, CA",
      location: { lat: 37.7611, lng: -122.4216 },
      startDate: new Date(now - 10 * day),
      endDate: new Date(now - 8 * day),
      totalCost: 480,
      status: "completed",
      acceptedAt: new Date(now - 12 * day),
      paymentStatus: "paid",
      paymentId: "SEED-PAYPAL-1001",
      rating: 5,
      review: "Built custom oak hallway shelving with spotless precision.",
    },
    {
      user: c2._id,
      worker: w1._id,
      workDetails: "Water Heater Repair",
      workAddress: "510 Hayes St, San Francisco, CA",
      location: { lat: 37.7768, lng: -122.4249 },
      startDate: new Date(now - 7 * day),
      endDate: new Date(now - 6 * day),
      totalCost: 290,
      status: "completed",
      acceptedAt: new Date(now - 9 * day),
      paymentStatus: "paid",
      paymentId: "SEED-PAYPAL-1002",
      rating: 5,
      review: "Replaced our tankless water heater quickly and explained maintenance clearly.",
    },
    {
      user: c3._id,
      worker: w2._id,
      workDetails: "Electrical",
      workAddress: "1840 Folsom St, San Francisco, CA",
      location: { lat: 37.7675, lng: -122.4152 },
      startDate: new Date(now + 3 * day),
      endDate: new Date(now + 4 * day),
      totalCost: 350,
      status: "pending",
      paymentStatus: "pending",
    },
    {
      user: c2._id,
      worker: w4._id,
      workDetails: "Painting",
      workAddress: "510 Hayes St, San Francisco, CA",
      location: { lat: 37.7768, lng: -122.4249 },
      startDate: new Date(now - 14 * day),
      endDate: new Date(now - 12 * day),
      totalCost: 375,
      status: "completed",
      acceptedAt: new Date(now - 16 * day),
      paymentStatus: "paid",
      paymentId: "SEED-PAYPAL-1003",
      rating: 4,
      review: "Clean edges and finished the living room accent walls ahead of schedule.",
    },
  ];

  let createdCount = 0;
  for (const item of sampleBookings) {
    const exists = await Booking.findOne({
      user: item.user,
      worker: item.worker,
      workDetails: item.workDetails,
      status: item.status,
    });
    if (!exists) {
      await Booking.create(item);
      createdCount += 1;
    }
  }
  return createdCount;
}

async function run() {
  const dbUrl = process.env.ATLAS_DBURL || process.env.MONGODB_URI;
  if (!dbUrl) {
    throw new Error("ATLAS_DBURL or MONGODB_URI must be set in environment/.env");
  }

  await connectWithDnsFallback(dbUrl);
  console.log("Connected to MongoDB Atlas");

  const hashedPassword = await hashPassword(TEST_PASSWORD);
  const usersByEmail = {};
  let createdUsers = 0;

  for (const c of SEED_CUSTOMERS) {
    const { user, created } = await upsertUser(c, hashedPassword);
    usersByEmail[c.email] = user;
    if (created) createdUsers += 1;
  }

  for (const w of SEED_WORKERS) {
    const { user, created } = await upsertUser(w, hashedPassword);
    usersByEmail[w.email] = user;
    if (created) createdUsers += 1;
  }

  const createdBookings = await seedBookings(usersByEmail);
  console.log(
    `Seed complete: ${SEED_CUSTOMERS.length} customers, ${SEED_WORKERS.length} workers (${createdUsers} newly created), ${createdBookings} new bookings.`
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
