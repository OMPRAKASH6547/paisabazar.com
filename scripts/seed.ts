import bcrypt from "bcryptjs";
import { readFileSync } from "fs";
import mongoose from "mongoose";
import { resolve } from "path";
import { Branch } from "../models/Branch";
import { Business } from "../models/Business";
import { Provider } from "../models/Provider";
import { ProviderVerification } from "../models/ProviderVerification";
import { Subscription } from "../models/Subscription";
import { SystemSettings } from "../models/SystemSettings";
import { User } from "../models/User";

function loadEnv() {
  const envPath = resolve(process.cwd(), ".env.local");
  try {
    const raw = readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      const key = line.slice(0, idx).trim();
      let value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      if (value.startsWith(`${key}=`)) value = value.slice(key.length + 1);
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    /* optional */
  }
}

loadEnv();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Set MONGODB_URI in .env.local before seeding.");
  process.exit(1);
}

const demoProviders: Array<{
  name: string;
  email: string;
  password: string;
  phone: string;
  type: "individual" | "business";
  city: string;
  state: string;
  postalCode: string;
  lng: number;
  lat: number;
  cash: boolean;
  digital: boolean;
  delivery: boolean;
  minAmount: number;
  maxAmount: number;
  rating: number;
  reviews: number;
}> = [
  {
    name: "Neha Verma",
    email: "nathan.k@example.net",
    password: "Provider@123",
    phone: "9000000002",
    type: "individual",
    city: "Patna",
    state: "Bihar",
    postalCode: "800020",
    lng: 85.1376,
    lat: 25.5941,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 15000,
    rating: 4.6,
    reviews: 18,
  },
  {
    name: "Gupta Cash Connect",
    email: "wendy.h@example.net",
    password: "Business@123",
    phone: "9000000003",
    type: "business",
    city: "New Delhi",
    state: "Delhi",
    postalCode: "110001",
    lng: 77.2167,
    lat: 28.633,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 50000,
    rating: 4.8,
    reviews: 42,
  },
  {
    name: "Aisha Khan",
    email: "mumbai.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000011",
    type: "individual",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400001",
    lng: 72.8777,
    lat: 19.076,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 20000,
    rating: 4.5,
    reviews: 21,
  },
  {
    name: "Namma Cash Hub",
    email: "bangalore.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000012",
    type: "business",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560001",
    lng: 77.5946,
    lat: 12.9716,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 40000,
    rating: 4.7,
    reviews: 33,
  },
  {
    name: "Srinivas Reddy",
    email: "hyderabad.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000013",
    type: "individual",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500001",
    lng: 78.4867,
    lat: 17.385,
    cash: true,
    digital: false,
    delivery: false,
    minAmount: 500,
    maxAmount: 12000,
    rating: 4.3,
    reviews: 11,
  },
  {
    name: "Marina Pay Point",
    email: "chennai.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000014",
    type: "business",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: "600001",
    lng: 80.2707,
    lat: 13.0827,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 35000,
    rating: 4.4,
    reviews: 27,
  },
  {
    name: "Debjani Sen",
    email: "kolkata.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000015",
    type: "individual",
    city: "Kolkata",
    state: "West Bengal",
    postalCode: "700001",
    lng: 88.3639,
    lat: 22.5726,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 18000,
    rating: 4.2,
    reviews: 9,
  },
  {
    name: "Pune Quick Cash",
    email: "pune.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000016",
    type: "business",
    city: "Pune",
    state: "Maharashtra",
    postalCode: "411001",
    lng: 73.8567,
    lat: 18.5204,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 30000,
    rating: 4.6,
    reviews: 24,
  },
  {
    name: "Mehul Patel",
    email: "ahmedabad.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000017",
    type: "individual",
    city: "Ahmedabad",
    state: "Gujarat",
    postalCode: "380001",
    lng: 72.5714,
    lat: 23.0225,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 16000,
    rating: 4.1,
    reviews: 14,
  },
  {
    name: "Pink City Payments",
    email: "jaipur.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000018",
    type: "business",
    city: "Jaipur",
    state: "Rajasthan",
    postalCode: "302001",
    lng: 75.7873,
    lat: 26.9124,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 1000,
    maxAmount: 25000,
    rating: 4.5,
    reviews: 19,
  },
  {
    name: "Ankit Tiwari",
    email: "lucknow.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000019",
    type: "individual",
    city: "Lucknow",
    state: "Uttar Pradesh",
    postalCode: "226001",
    lng: 80.9462,
    lat: 26.8467,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 14000,
    rating: 4.4,
    reviews: 16,
  },
  {
    name: "Tricity Cash Desk",
    email: "chandigarh.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000020",
    type: "business",
    city: "Chandigarh",
    state: "Chandigarh",
    postalCode: "160017",
    lng: 76.7794,
    lat: 30.7333,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 28000,
    rating: 4.7,
    reviews: 22,
  },
  {
    name: "Kavita Joshi",
    email: "indore.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000021",
    type: "individual",
    city: "Indore",
    state: "Madhya Pradesh",
    postalCode: "452001",
    lng: 75.8577,
    lat: 22.7196,
    cash: true,
    digital: false,
    delivery: false,
    minAmount: 500,
    maxAmount: 10000,
    rating: 4.0,
    reviews: 8,
  },
  {
    name: "Bhopal Digital Point",
    email: "bhopal.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000022",
    type: "business",
    city: "Bhopal",
    state: "Madhya Pradesh",
    postalCode: "462001",
    lng: 77.4126,
    lat: 23.2599,
    cash: false,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 22000,
    rating: 4.3,
    reviews: 13,
  },
  {
    name: "Arun Nair",
    email: "kochi.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000023",
    type: "individual",
    city: "Kochi",
    state: "Kerala",
    postalCode: "682001",
    lng: 76.2673,
    lat: 9.9312,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 17000,
    rating: 4.6,
    reviews: 15,
  },
  {
    name: "Surat Cash Express",
    email: "surat.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000024",
    type: "business",
    city: "Surat",
    state: "Gujarat",
    postalCode: "395003",
    lng: 72.8311,
    lat: 21.1702,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 32000,
    rating: 4.5,
    reviews: 20,
  },
  {
    name: "Rohit Deshmukh",
    email: "nagpur.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000025",
    type: "individual",
    city: "Nagpur",
    state: "Maharashtra",
    postalCode: "440001",
    lng: 79.0882,
    lat: 21.1458,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 13000,
    rating: 4.2,
    reviews: 10,
  },
  {
    name: "Vizag Pay Corner",
    email: "vizag.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000026",
    type: "business",
    city: "Visakhapatnam",
    state: "Andhra Pradesh",
    postalCode: "530001",
    lng: 83.2185,
    lat: 17.6868,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 1000,
    maxAmount: 24000,
    rating: 4.4,
    reviews: 17,
  },
  {
    name: "Lakshmi Iyer",
    email: "coimbatore.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000027",
    type: "individual",
    city: "Coimbatore",
    state: "Tamil Nadu",
    postalCode: "641001",
    lng: 76.9558,
    lat: 11.0168,
    cash: true,
    digital: true,
    delivery: false,
    minAmount: 500,
    maxAmount: 15000,
    rating: 4.5,
    reviews: 12,
  },
  {
    name: "Ranchi Cash Network",
    email: "ranchi.provider@mypaisa.com",
    password: "Provider@123",
    phone: "9000000028",
    type: "business",
    city: "Ranchi",
    state: "Jharkhand",
    postalCode: "834001",
    lng: 85.3096,
    lat: 23.3441,
    cash: true,
    digital: true,
    delivery: true,
    minAmount: 1000,
    maxAmount: 26000,
    rating: 4.3,
    reviews: 14,
  },
];

async function upsertUser(input: {
  name: string;
  email: string;
  password: string;
  role: "customer" | "individual_provider" | "business_provider" | "super_admin";
  phone?: string;
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  return User.findOneAndUpdate(
    { email: input.email },
    {
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: input.role,
      status: "active",
      consents: { terms: true, privacy: true, acceptedAt: new Date() },
    },
    { upsert: true, new: true },
  );
}

async function run() {
  await mongoose.connect(uri!);
  await SystemSettings.findOneAndUpdate({ key: "global" }, { key: "global" }, { upsert: true });

  await upsertUser({
    name: "MyPaisa Admin",
    email: "oscar.d@example.net",
    password: "Admin@MyPaisa2026",
    role: "super_admin",
    phone: "9999999999",
  });

  await upsertUser({
    name: "Aarav Sharma",
    email: "maria.s@example.com",
    password: "Customer@123",
    role: "customer",
    phone: "9000000001",
  });

  const end = new Date();
  end.setMonth(end.getMonth() + 1);

  for (const item of demoProviders) {
    const role = item.type === "business" ? "business_provider" : "individual_provider";
    const user = await upsertUser({
      name: item.name,
      email: item.email,
      password: item.password,
      role,
      phone: item.phone,
    });

    const address = {
      full: `${item.city}, ${item.state} ${item.postalCode}`,
      city: item.city,
      state: item.state,
      postalCode: item.postalCode,
      country: "India",
    };
    const location = { type: "Point" as const, coordinates: [item.lng, item.lat] as [number, number] };

    let businessId;
    if (item.type === "business") {
      const business = await Business.findOneAndUpdate(
        { owner: user._id },
        { owner: user._id, name: item.name, status: "active" },
        { upsert: true, new: true },
      );
      businessId = business._id;
    }

    const provider = await Provider.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        type: item.type,
        status: "active",
        displayName: item.name,
        business: businessId,
        residentialAddress: address,
        residentialLocation: location,
        services: {
          cash: item.cash,
          digital: item.digital,
          pickup: true,
          delivery: item.delivery,
          minAmount: item.minAmount,
          maxAmount: item.maxAmount,
        },
        ratingAverage: item.rating,
        reviewCount: item.reviews,
        approvedAt: new Date(),
        authorizedAt: new Date(),
      },
      { upsert: true, new: true },
    );

    if (businessId) {
      await Business.findByIdAndUpdate(businessId, { provider: provider._id });
    }

    const branch = await Branch.findOneAndUpdate(
      { provider: provider._id, name: item.type === "business" ? `${item.city} Branch` : `${item.name} — service point` },
      {
        provider: provider._id,
        business: businessId,
        kind: item.type,
        name: item.type === "business" ? `${item.city} Branch` : `${item.name} — service point`,
        address,
        location,
        cashAvailable: item.cash,
        digitalAvailable: item.digital,
        minAmount: item.minAmount,
        maxAmount: item.maxAmount,
        pickup: true,
        delivery: item.delivery,
        availabilityStatus: "available",
        status: "active",
      },
      { upsert: true, new: true },
    );

    provider.primaryBranch = branch._id;
    const sub = await Subscription.findOneAndUpdate(
      { provider: provider._id },
      {
        provider: provider._id,
        user: user._id,
        plan: item.type,
        amountInr: item.type === "business" ? 499 : 199,
        status: "active",
        startDate: new Date(),
        endDate: end,
        paymentGateway: "simulated_dev",
      },
      { upsert: true, new: true },
    );
    provider.subscription = sub._id;
    await provider.save();

    await ProviderVerification.findOneAndUpdate(
      { provider: provider._id },
      {
        provider: provider._id,
        panLast4: "234F",
        panStatus: "simulated",
        identityStatus: "simulated",
        addressStatus: "verified",
        consentGiven: true,
        simulated: true,
      },
      { upsert: true },
    );

    user.provider = provider._id;
    if (businessId) user.business = businessId;
    await user.save();
  }

  // Keep Gupta's extra Patna branch so multi-city business demo still works.
  const gupta = await Provider.findOne({ displayName: "Gupta Cash Connect" });
  if (gupta?.business) {
    await Branch.findOneAndUpdate(
      { provider: gupta._id, name: "Patna Boring Road Branch" },
      {
        provider: gupta._id,
        business: gupta.business,
        kind: "business",
        name: "Patna Boring Road Branch",
        address: {
          full: "Boring Road, Patna, Bihar 800001",
          city: "Patna",
          state: "Bihar",
          postalCode: "800001",
          country: "India",
        },
        location: { type: "Point", coordinates: [85.1236, 25.617] },
        cashAvailable: true,
        digitalAvailable: true,
        minAmount: 1000,
        maxAmount: 40000,
        pickup: true,
        delivery: false,
        availabilityStatus: "available",
        status: "active",
      },
      { upsert: true, new: true },
    );
  }

  console.log(`Seed complete. ${demoProviders.length} providers are active and listed.`);
  console.log("Admin     oscar.d@example.net / Admin@MyPaisa2026");
  console.log("Customer  maria.s@example.com / Customer@123");
  console.log("Provider  nathan.k@example.net / Provider@123");
  console.log("Business  wendy.h@example.net / Business@123");
  console.log("Other demo providers: city.provider@mypaisa.com / Provider@123");
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
