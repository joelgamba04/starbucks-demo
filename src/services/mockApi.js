import AsyncStorage from "@react-native-async-storage/async-storage";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => new Date().toISOString();
const k = {
  users: "demo_users",
  wallets: "demo_wallets",
  ledgers: "demo_ledgers",
  offers: "demo_offers",
};

async function read(key, fallback) {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback ?? null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.warn("Corrupt storage for", key, "resetting:", e?.message);
    await AsyncStorage.removeItem(key);
    return fallback ?? null;
  }
}
async function write(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return "u_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function seed() {
  // Seed only once
  const offers = await read(k.offers);
  if (!offers) {
    const base = [
      {
        id: "offer_double_weekend",
        title: "2x Stars Weekend",
        description: "Double stars this Sat-Sun.",
        startsAt: now(),
        endsAt: null,
        multiplier: 2,
        active: true,
      },
      {
        id: "offer_welcome_25",
        title: "Welcome Bonus +25",
        description: "Get 25 stars on your first scan.",
        startsAt: now(),
        endsAt: null,
        multiplier: 1,
        bonus: 25,
        active: true,
      },
    ];
    await write(k.offers, base);
  }
  // Ensure containers exist
  if (!(await read(k.users))) await write(k.users, []);
  if (!(await read(k.wallets))) await write(k.wallets, {});
  if (!(await read(k.ledgers))) await write(k.ledgers, {});
}

export async function register({ name, email, password }) {
  await delay(500);
  email = email.trim().toLowerCase();
  const users = await read(k.users, []);
  if (users.some((u) => u.email === email))
    throw new Error("Email already registered.");
  const id = uid();
  const user = { id, name: name || "Guest", email, password }; // demo only
  users.push(user);
  await write(k.users, users);

  // Create wallet + welcome ledger
  const wallets = await read(k.wallets, {});
  const ledgers = await read(k.ledgers, {});
  const welcome = 25;
  wallets[id] = { balanceStars: welcome, lastUpdated: now() };
  ledgers[id] = [
    {
      id: uid(),
      type: "earn",
      amount: welcome,
      source: "welcome",
      refId: "welcome",
      createdAt: now(),
    },
  ];
  await write(k.wallets, wallets);
  await write(k.ledgers, ledgers);

  return { id, name: user.name, email: user.email };
}

export async function login({ email, password }) {
  await delay(400);
  email = email.trim().toLowerCase();
  const users = await read(k.users, []);
  const u = users.find((x) => x.email === email && x.password === password);
  if (!u) throw new Error("Invalid email or password.");
  return { id: u.id, name: u.name, email: u.email };
}

export async function getWallet(uid) {
  await delay(200);
  const wallets = await read(k.wallets, {});
  return wallets[uid] || { balanceStars: 0, lastUpdated: now() };
}

export async function getLedger(uid) {
  await delay(200);
  const ledgers = await read(k.ledgers, {});
  return (ledgers[uid] || []).sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1
  );
}

export async function postScan({ uid, amount }) {
  await delay(500);
  amount = Number(amount || 0);
  const rate = 50; // ₱50 = 1 star (demo)
  let stars = Math.floor(amount / rate);

  const wallets = await read(k.wallets, {});
  const ledgers = await read(k.ledgers, {});
  wallets[uid] = wallets[uid] || { balanceStars: 0, lastUpdated: now() };
  ledgers[uid] = ledgers[uid] || [];

  // Apply a simple welcome bonus only once (if no scan yet besides welcome)
  const alreadyScanned = ledgers[uid].some((e) => e.source === "scan");
  if (!alreadyScanned && stars > 0) stars += 5; // small boost on first scan in demo

  if (stars <= 0) {
    return { starsAwarded: 0, newBalance: wallets[uid].balanceStars };
  }

  const entry = {
    id: uid + "_" + Date.now(),
    type: "earn",
    amount: stars,
    source: "scan",
    refId: "session_demo",
    createdAt: now(),
  };
  ledgers[uid].unshift(entry);
  wallets[uid].balanceStars += stars;
  wallets[uid].lastUpdated = now();

  await write(k.wallets, wallets);
  await write(k.ledgers, ledgers);

  return { starsAwarded: stars, newBalance: wallets[uid].balanceStars };
}

export async function getOffers() {
  await delay(200);
  return (await read(k.offers, [])) || [];
}
