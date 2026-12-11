const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

// A sample so anyone can see the scan page. Its buttons never contact a real person.
export const DEMO_ANIMAL = {
  code: "demo",
  demo: true,
  active: true,
  name: "Minto",
  species: "Dog",
  area: "Gali No. 4, near the park gate",
  description: "Brown with a cream muzzle. Friendly, a little shy of loud noises.",
  medical: "Sample note: please do not give any medicine.",
  vaccinated: true,
  sterilised: true,
  photo: `${basePath}/minto.svg`,
  vet_name: "Sample Animal Clinic",
  vet_phone: "910000000000",
  contacts: [
    { name: "Caretaker (sample)", phone: "910000000000" },
    { name: "Neighbour (sample)", phone: "910000000000" },
  ],
};

// Samples for demo mode only, so the Spot and Paw-blog pages are not empty. Never shown on the live site.
export const DEMO_SPOT = {
  id: "demo",
  demo: true,
  species: "Puppy",
  area: "Sample lane, behind the tea stall",
  lat: null,
  lng: null,
  description: "Sample post. Three-month-old, cream coloured, drinks water but looks hungry.",
  poster_name: "Sample poster",
  poster_phone: "910000000000",
  photos: [`${basePath}/minto.svg`],
  thumb: `${basePath}/minto.svg`,
  status: "open",
  hidden: false,
  listed_at: "2026-12-01T09:00:00.000Z",
};

export const DEMO_POST = {
  id: "demo",
  demo: true,
  author: "Sample author",
  title: "How Minto taught our street to share",
  body:
    "Sample story.\n\nWhen Minto first appeared at the gate, nobody knew whose dog he was. Now every house on the lane keeps a bowl of water outside, and the children say goodbye to him on the way to school.",
  excerpt: "Sample story. When Minto first appeared at the gate, nobody knew whose dog he was.",
  photo: `${basePath}/minto.svg`,
  thumb: `${basePath}/minto.svg`,
  created_at: "2026-12-01T09:00:00.000Z",
};
