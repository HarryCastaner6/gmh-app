// GMH Local Data Store — localStorage-based, no external services needed
// Replace with a real backend (Supabase, Firebase, custom API) when ready

export interface GMHUser {
  id: string;
  email: string;
  full_name: string;
  password: string; // In production, never store passwords client-side
  role: "customer" | "pro";
  business_name?: string;
  service_type?: string;
  created_at: string;
}

export interface ServiceListing {
  id: string;
  owner_id: string;
  business_name: string;
  owner_name: string;
  category: string;
  description: string;
  location: string;
  service_area: string;
  phone: string;
  email: string;
  price_range: string;
  years_experience: number;
  rating: number;
  total_reviews: number;
  verified: boolean;
  photos: string[];
  reviews: { author: string; rating: number; date: string; text: string }[];
  created_at: string;
  status: "active" | "paused";
}

export interface ContactRequest {
  id: string;
  customer_id: string;
  customer_name: string;
  listing_id: string;
  business_name: string;
  message: string;
  created_at: string;
  status: "new" | "contacted" | "completed";
}

const STORE_KEYS = {
  users: "gmh_users",
  listings: "gmh_listings",
  contacts: "gmh_contacts",
  currentUser: "gmh_current_user",
};

// ============================================================
// SEED DATA — realistic service pros pre-populated
// ============================================================

const SEED_LISTINGS: ServiceListing[] = [
  {
    id: "pro-1",
    owner_id: "seed-1",
    business_name: "Martinez Painting Co.",
    owner_name: "Carlos Martinez",
    category: "Painting",
    description: "Professional interior and exterior painting for residential and commercial properties. Over 15 years of experience delivering clean, on-time finishes. We use premium paints and take care to protect your furniture, flooring, and landscaping during every job.\n\nServices include:\n- Interior wall and ceiling painting\n- Exterior siding and trim\n- Cabinet refinishing\n- Deck and fence staining\n- Color consultation",
    location: "Austin, TX",
    service_area: "Austin, TX & surrounding areas (30 mi radius)",
    phone: "(512) 555-0142",
    email: "carlos@martinezpainting.com",
    price_range: "$300 - $5,000",
    years_experience: 15,
    rating: 4.9,
    total_reviews: 127,
    verified: true,
    photos: [
      "https://placehold.co/600x400/10b981/ffffff?text=Living+Room+After",
      "https://placehold.co/600x400/059669/ffffff?text=Exterior+Paint",
      "https://placehold.co/600x400/047857/ffffff?text=Kitchen+Cabinets",
      "https://placehold.co/600x400/065f46/ffffff?text=Deck+Stain",
    ],
    reviews: [
      { author: "Sarah M.", rating: 5, date: "Mar 2026", text: "Carlos and his crew did an incredible job on our living room and hallway. On time, super clean, and the colors came out exactly how we wanted." },
      { author: "James T.", rating: 5, date: "Feb 2026", text: "Best painter I've ever hired. Fair price and the attention to detail is next level. Already booked them for our exterior next month." },
      { author: "Lisa K.", rating: 4, date: "Jan 2026", text: "Great work overall. Took a day longer than quoted but the final result was worth it. Would hire again." },
    ],
    created_at: "2025-06-15",
    status: "active",
  },
  {
    id: "pro-2",
    owner_id: "seed-2",
    business_name: "Elite Home Remodeling",
    owner_name: "David Chen",
    category: "Remodeling",
    description: "Full-service home remodeling specializing in kitchens, bathrooms, and whole-home renovations. Licensed, bonded, and insured with a portfolio of 200+ completed projects.\n\nOur services:\n- Kitchen remodels (full & partial)\n- Bathroom renovations\n- Basement finishing\n- Room additions\n- Custom cabinetry\n- Flooring installation",
    location: "Dallas, TX",
    service_area: "Dallas-Fort Worth metroplex",
    phone: "(214) 555-0198",
    email: "david@eliteremodeling.com",
    price_range: "$5,000 - $75,000",
    years_experience: 20,
    rating: 4.8,
    total_reviews: 89,
    verified: true,
    photos: [
      "https://placehold.co/600x400/0ea5e9/ffffff?text=Kitchen+Remodel",
      "https://placehold.co/600x400/0284c7/ffffff?text=Bathroom+Reno",
      "https://placehold.co/600x400/0369a1/ffffff?text=Basement",
      "https://placehold.co/600x400/075985/ffffff?text=Custom+Cabinets",
    ],
    reviews: [
      { author: "Mike R.", rating: 5, date: "Mar 2026", text: "David's team completely transformed our kitchen. From design to completion, everything was professional. Came in on budget too!" },
      { author: "Amanda P.", rating: 5, date: "Feb 2026", text: "We had our master bathroom remodeled and it looks like something out of a magazine. Highly recommend." },
      { author: "Robert H.", rating: 4, date: "Jan 2026", text: "Quality work on our basement finishing. Communication could have been slightly better but the end result is fantastic." },
    ],
    created_at: "2025-04-20",
    status: "active",
  },
  {
    id: "pro-3",
    owner_id: "seed-3",
    business_name: "Quick Fix Plumbing",
    owner_name: "Marcus Johnson",
    category: "Plumbing",
    description: "Fast, reliable plumbing services for residential and light commercial. Available for emergencies 24/7. No job too small.\n\nServices:\n- Leak repairs\n- Drain cleaning\n- Water heater install/repair\n- Pipe replacement\n- Fixture installation\n- Sewer line repair\n- Emergency calls (24/7)",
    location: "Houston, TX",
    service_area: "Greater Houston area",
    phone: "(713) 555-0167",
    email: "marcus@quickfixplumbing.com",
    price_range: "$75 - $3,000",
    years_experience: 12,
    rating: 4.9,
    total_reviews: 203,
    verified: true,
    photos: [
      "https://placehold.co/600x400/f59e0b/ffffff?text=Pipe+Repair",
      "https://placehold.co/600x400/d97706/ffffff?text=Water+Heater",
      "https://placehold.co/600x400/b45309/ffffff?text=Drain+Clean",
      "https://placehold.co/600x400/92400e/ffffff?text=Fixture+Install",
    ],
    reviews: [
      { author: "Nina A.", rating: 5, date: "Apr 2026", text: "Emergency leak at 10pm on a Sunday — Marcus was here within 45 minutes. Fixed it fast and price was fair. Lifesaver!" },
      { author: "Tom W.", rating: 5, date: "Mar 2026", text: "Had them install a new water heater. Clean work, explained everything, and cleaned up after. Will use again." },
      { author: "Karen D.", rating: 5, date: "Feb 2026", text: "Best plumber in Houston. Honest, fair, and does quality work. Highly recommend." },
    ],
    created_at: "2025-03-10",
    status: "active",
  },
  {
    id: "pro-4",
    owner_id: "seed-4",
    business_name: "Bright Spark Electric",
    owner_name: "Jason Park",
    category: "Electrical",
    description: "Licensed master electrician serving residential and commercial clients. Specializing in panel upgrades, EV charger installation, and smart home wiring.\n\nServices:\n- Panel upgrades (100A/200A)\n- EV charger installation\n- Lighting design & install\n- Outlet/switch replacement\n- Ceiling fan installation\n- Smart home wiring\n- Code compliance repairs",
    location: "San Antonio, TX",
    service_area: "San Antonio & New Braunfels area",
    phone: "(210) 555-0134",
    email: "jason@brightsparkelectric.com",
    price_range: "$100 - $8,000",
    years_experience: 18,
    rating: 4.7,
    total_reviews: 156,
    verified: true,
    photos: [
      "https://placehold.co/600x400/eab308/1e293b?text=Panel+Upgrade",
      "https://placehold.co/600x400/ca8a04/1e293b?text=EV+Charger",
      "https://placehold.co/600x400/a16207/ffffff?text=Lighting",
      "https://placehold.co/600x400/854d0e/ffffff?text=Smart+Home",
    ],
    reviews: [
      { author: "Steve B.", rating: 5, date: "Mar 2026", text: "Jason installed our Tesla charger and upgraded our panel. Professional, clean, passed inspection first try." },
      { author: "Diana L.", rating: 5, date: "Feb 2026", text: "Replaced all the outdated outlets in our 1970s home. Honest about what needed replacing vs what was fine." },
      { author: "Chris M.", rating: 4, date: "Jan 2026", text: "Good work on recessed lighting install. Scheduling took a bit but the actual work was excellent." },
    ],
    created_at: "2025-05-01",
    status: "active",
  },
  {
    id: "pro-5",
    owner_id: "seed-5",
    business_name: "Green Valley Landscaping",
    owner_name: "Miguel Torres",
    category: "Landscaping",
    description: "Full-service landscaping from design to maintenance. We create beautiful outdoor spaces that last.\n\nServices:\n- Landscape design\n- Lawn maintenance (weekly/bi-weekly)\n- Tree trimming & removal\n- Irrigation system install/repair\n- Hardscaping (patios, walkways)\n- Outdoor lighting\n- Seasonal cleanup",
    location: "Austin, TX",
    service_area: "Austin metro & surrounding Hill Country",
    phone: "(512) 555-0189",
    email: "miguel@greenvalleylandscaping.com",
    price_range: "$150 - $25,000",
    years_experience: 10,
    rating: 4.6,
    total_reviews: 74,
    verified: true,
    photos: [
      "https://placehold.co/600x400/22c55e/ffffff?text=Backyard+Design",
      "https://placehold.co/600x400/16a34a/ffffff?text=Patio+Install",
      "https://placehold.co/600x400/15803d/ffffff?text=Garden+Beds",
      "https://placehold.co/600x400/166534/ffffff?text=Outdoor+Lighting",
    ],
    reviews: [
      { author: "Rachel F.", rating: 5, date: "Mar 2026", text: "Miguel designed and installed our entire backyard — patio, plants, lighting. It's like a resort. Neighbors are jealous!" },
      { author: "Paul G.", rating: 4, date: "Feb 2026", text: "Great weekly maintenance service. Yard always looks sharp. Reasonable pricing." },
      { author: "Sandra T.", rating: 5, date: "Jan 2026", text: "Had them redo our front yard landscaping. The design Miguel came up with exceeded our expectations." },
    ],
    created_at: "2025-07-01",
    status: "active",
  },
  {
    id: "pro-6",
    owner_id: "seed-6",
    business_name: "Summit Roofing Solutions",
    owner_name: "Brian Walsh",
    category: "Roofing",
    description: "Expert roofing services for residential properties. Insurance claim specialists with 100% satisfaction guarantee.\n\nServices:\n- Full roof replacement\n- Roof repair & patching\n- Storm damage assessment\n- Insurance claim assistance\n- Gutter installation\n- Roof inspection\n- Skylight installation",
    location: "Fort Worth, TX",
    service_area: "DFW metroplex",
    phone: "(817) 555-0156",
    email: "brian@summitroofing.com",
    price_range: "$500 - $20,000",
    years_experience: 22,
    rating: 4.8,
    total_reviews: 91,
    verified: true,
    photos: [
      "https://placehold.co/600x400/ef4444/ffffff?text=Roof+Replace",
      "https://placehold.co/600x400/dc2626/ffffff?text=Storm+Repair",
      "https://placehold.co/600x400/b91c1c/ffffff?text=Gutters",
      "https://placehold.co/600x400/991b1b/ffffff?text=Inspection",
    ],
    reviews: [
      { author: "William H.", rating: 5, date: "Mar 2026", text: "Brian handled our entire insurance claim after hail damage. New roof looks amazing and we paid almost nothing out of pocket." },
      { author: "Jennifer S.", rating: 5, date: "Feb 2026", text: "Fast roof repair after a storm. Crew was professional and cleaned up everything. Would use again." },
      { author: "Mark D.", rating: 4, date: "Dec 2025", text: "Solid roof replacement. Took 2 days as promised. Good communication throughout." },
    ],
    created_at: "2025-02-15",
    status: "active",
  },
  {
    id: "pro-7",
    owner_id: "seed-7",
    business_name: "Sparkle Clean Pro",
    owner_name: "Maria Santos",
    category: "Cleaning",
    description: "Professional deep cleaning and recurring cleaning services for homes and offices. Eco-friendly products available.\n\nServices:\n- Deep cleaning\n- Move-in/move-out cleaning\n- Weekly/bi-weekly recurring\n- Office cleaning\n- Post-construction cleanup\n- Carpet cleaning\n- Window washing",
    location: "Houston, TX",
    service_area: "Houston & surrounding suburbs",
    phone: "(832) 555-0145",
    email: "maria@sparklecleanpro.com",
    price_range: "$100 - $800",
    years_experience: 8,
    rating: 4.9,
    total_reviews: 312,
    verified: true,
    photos: [
      "https://placehold.co/600x400/06b6d4/ffffff?text=Deep+Clean",
      "https://placehold.co/600x400/0891b2/ffffff?text=Kitchen+Clean",
      "https://placehold.co/600x400/0e7490/ffffff?text=Office+Clean",
      "https://placehold.co/600x400/155e75/ffffff?text=Move-Out",
    ],
    reviews: [
      { author: "Emily C.", rating: 5, date: "Apr 2026", text: "Maria's team made our house look brand new before we listed it. The deep clean was thorough — even cleaned inside the oven!" },
      { author: "David R.", rating: 5, date: "Mar 2026", text: "Weekly service for 6 months now. Always consistent, always on time. Best cleaning service we've had." },
      { author: "Angela P.", rating: 5, date: "Feb 2026", text: "Move-out cleaning was spotless. Got our full deposit back. Worth every penny." },
    ],
    created_at: "2025-08-01",
    status: "active",
  },
  {
    id: "pro-8",
    owner_id: "seed-8",
    business_name: "Comfort Zone HVAC",
    owner_name: "Ray Thompson",
    category: "HVAC",
    description: "Heating, cooling, and ventilation experts. Same-day service available for AC emergencies in Texas heat.\n\nServices:\n- AC repair & maintenance\n- Furnace repair & install\n- New HVAC system installation\n- Ductwork cleaning & repair\n- Thermostat installation\n- Indoor air quality\n- Seasonal tune-ups",
    location: "Dallas, TX",
    service_area: "Dallas-Fort Worth area",
    phone: "(972) 555-0178",
    email: "ray@comfortzonehvac.com",
    price_range: "$100 - $12,000",
    years_experience: 16,
    rating: 4.7,
    total_reviews: 184,
    verified: true,
    photos: [
      "https://placehold.co/600x400/8b5cf6/ffffff?text=AC+Install",
      "https://placehold.co/600x400/7c3aed/ffffff?text=Ductwork",
      "https://placehold.co/600x400/6d28d9/ffffff?text=Thermostat",
      "https://placehold.co/600x400/5b21b6/ffffff?text=Maintenance",
    ],
    reviews: [
      { author: "Greg N.", rating: 5, date: "Mar 2026", text: "AC died in July — Ray had it fixed same day. Fair price and honest about what needed replacing vs just a repair." },
      { author: "Linda M.", rating: 5, date: "Feb 2026", text: "New Trane system installed in a day. House has never been more comfortable. Great crew." },
      { author: "Terry K.", rating: 4, date: "Jan 2026", text: "Good annual maintenance service. Caught a small issue before it became a big problem." },
    ],
    created_at: "2025-05-15",
    status: "active",
  },
];

// ============================================================
// Store helpers
// ============================================================

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ============================================================
// Initialize seed data if empty
// ============================================================

export function initializeStore() {
  const existing = getItem<ServiceListing[]>(STORE_KEYS.listings, []);
  if (existing.length === 0) {
    setItem(STORE_KEYS.listings, SEED_LISTINGS);
  }
}

// ============================================================
// AUTH functions
// ============================================================

export function getAllUsers(): GMHUser[] {
  return getItem<GMHUser[]>(STORE_KEYS.users, []);
}

export function createUser(email: string, password: string, full_name: string, role: "customer" | "pro", extra?: { business_name?: string; service_type?: string }): { user: GMHUser | null; error: string | null } {
  const users = getAllUsers();
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { user: null, error: "An account with this email already exists." };
  }

  const newUser: GMHUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email,
    full_name,
    password,
    role,
    business_name: extra?.business_name,
    service_type: extra?.service_type,
    created_at: new Date().toISOString(),
  };

  users.push(newUser);
  setItem(STORE_KEYS.users, users);
  setItem(STORE_KEYS.currentUser, newUser);

  // If pro, auto-create a starter listing
  if (role === "pro" && extra?.business_name) {
    const listing: ServiceListing = {
      id: `listing-${Date.now()}`,
      owner_id: newUser.id,
      business_name: extra.business_name,
      owner_name: full_name,
      category: extra.service_type || "Other",
      description: "New business on GMH. Profile details coming soon!",
      location: "",
      service_area: "",
      phone: "",
      email: email,
      price_range: "Contact for pricing",
      years_experience: 0,
      rating: 0,
      total_reviews: 0,
      verified: false,
      photos: [],
      reviews: [],
      created_at: new Date().toISOString(),
      status: "active",
    };
    const listings = getListings();
    listings.push(listing);
    setItem(STORE_KEYS.listings, listings);
  }

  return { user: newUser, error: null };
}

export function loginUser(email: string, password: string): { user: GMHUser | null; error: string | null } {
  const users = getAllUsers();
  const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!found) {
    return { user: null, error: "Invalid email or password." };
  }
  setItem(STORE_KEYS.currentUser, found);
  return { user: found, error: null };
}

export function logoutUser() {
  localStorage.removeItem(STORE_KEYS.currentUser);
}

export function getCurrentUser(): GMHUser | null {
  return getItem<GMHUser | null>(STORE_KEYS.currentUser, null);
}

// ============================================================
// LISTINGS functions
// ============================================================

export function getListings(): ServiceListing[] {
  return getItem<ServiceListing[]>(STORE_KEYS.listings, []);
}

export function getListingById(id: string): ServiceListing | null {
  return getListings().find((l) => l.id === id) || null;
}

export function getListingsByCategory(category: string): ServiceListing[] {
  if (!category || category === "All") return getListings().filter((l) => l.status === "active");
  return getListings().filter((l) => l.status === "active" && l.category.toLowerCase() === category.toLowerCase());
}

export function getListingsByOwner(ownerId: string): ServiceListing[] {
  return getListings().filter((l) => l.owner_id === ownerId);
}

export function updateListing(id: string, updates: Partial<ServiceListing>) {
  const listings = getListings();
  const index = listings.findIndex((l) => l.id === id);
  if (index !== -1) {
    listings[index] = { ...listings[index], ...updates };
    setItem(STORE_KEYS.listings, listings);
  }
  return listings[index] || null;
}

export function searchListings(query: string): ServiceListing[] {
  const q = query.toLowerCase();
  return getListings().filter(
    (l) =>
      l.status === "active" &&
      (l.business_name.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q))
  );
}

// ============================================================
// CONTACT REQUESTS
// ============================================================

export function getContactRequests(): ContactRequest[] {
  return getItem<ContactRequest[]>(STORE_KEYS.contacts, []);
}

export function createContactRequest(customerId: string, customerName: string, listingId: string, businessName: string, message: string) {
  const contacts = getContactRequests();
  const newContact: ContactRequest = {
    id: `contact-${Date.now()}`,
    customer_id: customerId,
    customer_name: customerName,
    listing_id: listingId,
    business_name: businessName,
    message,
    created_at: new Date().toISOString(),
    status: "new",
  };
  contacts.push(newContact);
  setItem(STORE_KEYS.contacts, contacts);
  return newContact;
}

export function getContactsForPro(ownerId: string): ContactRequest[] {
  const proListings = getListingsByOwner(ownerId);
  const listingIds = proListings.map((l) => l.id);
  return getContactRequests().filter((c) => listingIds.includes(c.listing_id));
}
