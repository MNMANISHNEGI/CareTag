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
