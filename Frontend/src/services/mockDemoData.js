const makeQrSvgDataUri = (label) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
    <rect width="220" height="220" rx="18" fill="#ffffff"/>
    <rect x="18" y="18" width="54" height="54" rx="8" fill="#0F172A"/>
    <rect x="28" y="28" width="34" height="34" rx="4" fill="#ffffff"/>
    <rect x="37" y="37" width="16" height="16" rx="2" fill="#4F46E5"/>
    <rect x="148" y="18" width="54" height="54" rx="8" fill="#0F172A"/>
    <rect x="158" y="28" width="34" height="34" rx="4" fill="#ffffff"/>
    <rect x="167" y="37" width="16" height="16" rx="2" fill="#4F46E5"/>
    <rect x="18" y="148" width="54" height="54" rx="8" fill="#0F172A"/>
    <rect x="28" y="158" width="34" height="34" rx="4" fill="#ffffff"/>
    <rect x="37" y="167" width="16" height="16" rx="2" fill="#4F46E5"/>
    <g fill="#0F172A">
      <rect x="88" y="24" width="14" height="14" rx="3"/>
      <rect x="112" y="24" width="22" height="14" rx="3"/>
      <rect x="88" y="48" width="26" height="14" rx="3"/>
      <rect x="122" y="48" width="14" height="14" rx="3"/>
      <rect x="24" y="88" width="18" height="18" rx="3"/>
      <rect x="52" y="88" width="28" height="18" rx="3"/>
      <rect x="92" y="88" width="36" height="36" rx="8" fill="#4F46E5"/>
      <rect x="138" y="88" width="22" height="18" rx="3"/>
      <rect x="170" y="88" width="26" height="18" rx="3"/>
      <rect x="24" y="116" width="32" height="18" rx="3"/>
      <rect x="64" y="116" width="18" height="18" rx="3"/>
      <rect x="138" y="116" width="26" height="22" rx="3"/>
      <rect x="174" y="116" width="22" height="22" rx="3"/>
      <rect x="88" y="148" width="22" height="22" rx="3"/>
      <rect x="120" y="148" width="28" height="14" rx="3"/>
      <rect x="158" y="148" width="38" height="22" rx="3"/>
      <rect x="88" y="180" width="44" height="16" rx="3"/>
      <rect x="142" y="180" width="24" height="16" rx="3"/>
      <rect x="176" y="180" width="20" height="16" rx="3"/>
    </g>
    <text x="110" y="212" font-family="monospace" font-size="9" text-anchor="middle" fill="#64748B">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEMO_WORKERS = [
  {
    _id: "demo-w1",
    username: "Aarav Sharma",
    email: "aarav.sharma@hirenfix.demo",
    phone: "+1 (415) 890-3321",
    address: "Mission District, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    qrUrl: makeQrSvgDataUri("VERIFIED-PRO-01"),
    role: "worker",
    skills: ["Plumbing", "Pipe Fitting", "Water Heater Repair"],
    dailyRate: 145,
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
    _id: "demo-w2",
    username: "Elena Rostova",
    email: "elena.rostova@hirenfix.demo",
    phone: "+1 (415) 602-9184",
    address: "SoMa, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    qrUrl: makeQrSvgDataUri("VERIFIED-PRO-02"),
    role: "worker",
    skills: ["Electrical", "Smart Home", "Solar Wiring"],
    dailyRate: 175,
    portfolio: [
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.405, 37.7785] },
  },
  {
    _id: "demo-w3",
    username: "Marcus Vance",
    email: "marcus.vance@hirenfix.demo",
    phone: "+1 (415) 741-5520",
    address: "Noe Valley, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    qrUrl: makeQrSvgDataUri("VERIFIED-PRO-03"),
    role: "worker",
    skills: ["Carpentry", "Custom Cabinetry", "Wood Flooring"],
    dailyRate: 160,
    portfolio: [
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.4312, 37.7502] },
  },
  {
    _id: "demo-w4",
    username: "Priya Nair",
    email: "priya.nair@hirenfix.demo",
    phone: "+1 (415) 390-8812",
    address: "Sunset District, San Francisco, CA",
    avatarUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
    qrUrl: makeQrSvgDataUri("VERIFIED-PRO-04"),
    role: "worker",
    skills: ["Painting", "Interior Finishing", "Drywall"],
    dailyRate: 125,
    portfolio: [
      "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
    ],
    isAvailable: true,
    isProfileComplete: true,
    location: { type: "Point", coordinates: [-122.486, 37.759] },
  },
];

export const DEMO_REVIEWS = {
  "demo-w1": {
    totalReviews: 3,
    averageRating: "4.9",
    reviews: [
      {
        _id: "r1",
        rating: 5,
        review: "Replaced our tankless water heater in half a day. Spotless cleanup!",
        user: "u-1",
        createdAt: "2026-11-18T10:00:00.000Z",
      },
      {
        _id: "r2",
        rating: 5,
        review: "Super transparent pricing and arrived right on time.",
        user: "u-2",
        createdAt: "2026-11-05T15:30:00.000Z",
      },
    ],
  },
  "demo-w2": {
    totalReviews: 2,
    averageRating: "5.0",
    reviews: [
      {
        _id: "r3",
        rating: 5,
        review: "Rewired our kitchen panel and installed smart dimmers seamlessly.",
        user: "u-3",
        createdAt: "2026-11-22T14:20:00.000Z",
      },
    ],
  },
  "demo-w3": {
    totalReviews: 2,
    averageRating: "4.8",
    reviews: [
      {
        _id: "r4",
        rating: 5,
        review: "Built custom oak shelving that looks magazine-ready.",
        user: "u-4",
        createdAt: "2026-10-29T09:15:00.000Z",
      },
    ],
  },
  "demo-w4": {
    totalReviews: 2,
    averageRating: "4.7",
    reviews: [
      {
        _id: "r5",
        rating: 5,
        review: "Crisp lines and zero paint splatter. Highly recommend!",
        user: "u-5",
        createdAt: "2026-11-12T17:45:00.000Z",
      },
    ],
  },
};

export const getDemoProfile = (role) =>
  role === "worker"
    ? {
        ...DEMO_WORKERS[1],
        _id: "demo-worker-me",
        username: "Elena Rostova (Demo Pro)",
        email: "elena.demo@hirenfix.com",
        bio: "Master licensed electrician & smart home specialist with 9+ years experience.",
        experience: "9 years",
      }
    : {
        _id: "demo-user-me",
        username: "Alex Mercer (Demo)",
        email: "alex.demo@hirenfix.com",
        phone: "+1 (415) 555-0199",
        address: "742 Valencia St, San Francisco, CA",
        avatarUrl:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
        qrUrl: makeQrSvgDataUri("DEMO-USER-QR"),
        role: "user",
      };

export const DEMO_WORKER_BOOKINGS = {
  pending: [
    {
      _id: "demo-b-101",
      user: {
        _id: "u-201",
        username: "Sophia Lin",
        email: "sophia.lin@example.com",
        phone: "+1 (415) 812-4402",
        avatarUrl:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      },
      worker: "demo-worker-me",
      status: "pending",
      startDate: "2026-12-10T09:00:00.000Z",
      endDate: "2026-12-11T17:00:00.000Z",
      totalCost: 350,
      workAddress: "1840 Folsom St, Apt 4B, San Francisco, CA",
      location: { lat: 37.7675, lng: -122.4152 },
      workDetails: "Smart Home",
      paymentStatus: "pending",
    },
    {
      _id: "demo-b-102",
      user: {
        _id: "u-202",
        username: "Daniel Brooks",
        email: "dan.brooks@example.com",
        phone: "+1 (415) 442-1109",
      },
      worker: "demo-worker-me",
      status: "pending",
      startDate: "2026-12-14T09:00:00.000Z",
      endDate: "2026-12-16T17:00:00.000Z",
      totalCost: 525,
      workAddress: "510 Hayes St, San Francisco, CA",
      location: { lat: 37.7768, lng: -122.4249 },
      workDetails: "Electrical",
      paymentStatus: "pending",
    },
  ],
  accepted: [
    {
      _id: "demo-b-103",
      user: {
        _id: "u-203",
        username: "Maya Patel",
        email: "maya.p@example.com",
        phone: "+1 (415) 990-7713",
        avatarUrl:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      },
      worker: "demo-worker-me",
      status: "accepted",
      acceptedAt: "2026-12-03T12:00:00.000Z",
      startDate: "2026-12-08T09:00:00.000Z",
      endDate: "2026-12-09T17:00:00.000Z",
      totalCost: 350,
      workAddress: "920 Bryant St, San Francisco, CA",
      location: { lat: 37.7745, lng: -122.4062 },
      workDetails: "Solar Wiring",
      paymentStatus: "paid",
      paymentId: "PAYPAL-DEMO-9981",
    },
  ],
  rejected: [],
};
