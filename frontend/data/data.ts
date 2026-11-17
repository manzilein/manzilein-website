// Placeholder images come from picsum.photos. Swap for your own CDN / DB URLs.
const img = (seed: string, w = 600, h = 450): string =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export type PlanItem = {
  id: string;
  days: number;
  price: number;
  original: number;
  title: string;
  cta: string;
  href: string;
  images: string[];
};

export type Destination = {
  id: string;
  name: string;
  emoji: string;
};

export type DestinationPlan = {
  id: string;
  image: string;
  days: number;
  dates: number;
  title: string;
  route: string;
  price: number;
  original: number;
};

export const quickPlans = [
  { id: "goa-offbeat", days: 4, price: 9350, original: 11350, title: "Goa Offbeat - Beach Explore, waterfall Hunting, Party Vibes", cta: "More Goa Plans", href: "/plans?dest=goa", images: [img("goa1"), img("goa2"), img("goa3")] },
  { id: "ladakh-classic", days: 9, price: 19750, original: 21950, title: "Ladakh Classic - Monasteries, Epic Landscape, Stargazing", cta: "More Ladakh Plans", href: "/plans?dest=ladakh", images: [img("ladakh1"), img("ladakh2"), img("ladakh3")] },
  { id: "hampi-badami", days: 7, price: 16500, original: 18850, title: "Hampi Badami - Historic Travel, Monuments, Hippie Vibe", cta: "More Hampi Plans", href: "/plans?dest=hampi", images: [img("hampi1"), img("hampi2"), img("hampi3")] },
  { id: "rajasthan-classic", days: 10, price: 21600, original: 24350, title: "Rajasthan Classic - Jaipur, Jaisalmer, Jodhpur, Chittorgarh", cta: "More Rajasthan Plans", href: "/plans?dest=rajasthan", images: [img("raj1"), img("raj2"), img("raj3")] },
  { id: "arunachal-offbeat", days: 8, price: 25350, original: 31350, title: "Arunachal Offbeat - Mechuka, Anini, Zero Valley", cta: "More Arunachal Plans", href: "/plans?dest=arunachal", images: [img("arun1"), img("arun2"), img("arun3")] },
];

export const homestays = [
  { id: "pahadi-manzil", days: 4, price: 1550, original: 2000, title: "Pahadi Manzil | Manali - Beach Explore, waterfall Hunting, Party Vibes", cta: "More Stays", href: "/stays?loc=manali", images: [img("stay1"), img("stay2"), img("stay3")] },
  { id: "kasol-cabin", days: 3, price: 1250, original: 1800, title: "Parvati Cabin | Kasol - River Views, Bonfire Nights, Cafe Trails", cta: "More Stays", href: "/stays?loc=kasol", images: [img("stay4"), img("stay5"), img("stay6")] },
  { id: "spiti-mudhouse", days: 4, price: 1850, original: 2400, title: "Spiti Mud House | Kaza - Monastery Walks, Cold Desert, Stargazing", cta: "More Stays", href: "/stays?loc=spiti", images: [img("stay7"), img("stay8"), img("stay9")] },
  { id: "coorg-estate", days: 2, price: 2100, original: 2750, title: "Coffee Estate Villa | Coorg - Plantation Walks, Misty Mornings", cta: "More Stays", href: "/stays?loc=coorg", images: [img("stay10"), img("stay11"), img("stay12")] },
  { id: "jaisalmer-haveli", days: 3, price: 1700, original: 2300, title: "Desert Haveli | Jaisalmer - Camel Safari, Folk Evenings, Dune Camping", cta: "More Stays", href: "/stays?loc=jaisalmer", images: [img("stay13"), img("stay14"), img("stay15")] },
];

export const domesticDestinations = [
  { id: "rajasthan", name: "Rajasthan", emoji: "🏰" },
  { id: "hampi", name: "Hampi", emoji: "🛕" },
  { id: "goa", name: "Goa", emoji: "🏄" },
  { id: "manali", name: "Manali", emoji: "🏔️" },
  { id: "nagaland", name: "Nagaland", emoji: "🥁" },
  { id: "uttarakhand", name: "Uttarakhand", emoji: "⛰️" },
  { id: "ooty", name: "Ooty", emoji: "🌿" },
  { id: "kerala", name: "Kerala", emoji: "🛶" },
];

export const internationalDestinations = [
  { id: "bali", name: "Bali", emoji: "🌴" },
  { id: "thailand", name: "Thailand", emoji: "🏝️" },
  { id: "vietnam", name: "Vietnam", emoji: "🍜" },
  { id: "dubai", name: "Dubai", emoji: "🏙️" },
  { id: "sri-lanka", name: "Sri Lanka", emoji: "🐘" },
  { id: "nepal", name: "Nepal", emoji: "🕉️" },
  { id: "bhutan", name: "Bhutan", emoji: "🐉" },
  { id: "maldives", name: "Maldives", emoji: "🐠" },
];

// Map embed bounding boxes (lon/lat) so the map recentres per destination.
export const destinationMap: Record<string, string> = {
  rajasthan: "70.0,23.0,78.5,30.2",
  hampi: "76.4,15.2,76.6,15.4",
  goa: "73.6,14.8,74.3,15.8",
  manali: "77.1,32.1,77.3,32.4",
  nagaland: "93.3,25.2,95.3,27.1",
  uttarakhand: "77.5,28.7,81.1,31.5",
  ooty: "76.6,11.3,76.8,11.5",
  kerala: "74.8,8.2,77.5,12.8",
  bali: "114.4,-8.9,115.7,-8.0",
  thailand: "97.3,5.6,105.7,20.5",
  vietnam: "102.1,8.4,109.5,23.4",
  dubai: "54.9,24.7,55.6,25.4",
  "sri-lanka": "79.5,5.9,81.9,9.9",
  nepal: "80.0,26.3,88.2,30.5",
  bhutan: "88.7,26.7,92.2,28.4",
  maldives: "72.5,-0.8,73.8,7.2",
};

export function getPlansFor(destId: string, destName: string): DestinationPlan[] {
  const variants = [
    { n: 8, dates: 5, price: 18450, original: 20450, sub: "Jaipur (2 N) - Jodhpur (1N) - Jaisalmer (3N) - Jodhpur (1N)", tag: "Travels Through The Fort Cities, Desert Camp, Stargazing" },
    { n: 8, dates: 7, price: 17950, original: 19950, sub: "Arrival (2 N) - Heritage Stay (2N) - Countryside (2N) - Departure (1N)", tag: "Local Food Trails, Village Walks, Sunset Points" },
    { n: 6, dates: 4, price: 14250, original: 16500, sub: "City (2 N) - Offbeat Stay (2N) - Scenic Drive (1N) - Return (1N)", tag: "Hidden Gems, Cafe Hopping, Photo Spots" },
    { n: 5, dates: 6, price: 12800, original: 14900, sub: "Base Camp (2 N) - Trek Stay (2N) - Return (1N)", tag: "Adventure Activities, Campfire Nights" },
  ];
  return variants.map((v, i) => ({
    id: `${destId}-${i}`,
    image: img(`${destId}-plan-${i}`, 520, 420),
    days: v.n,
    dates: v.dates,
    title: `${destName.toUpperCase()} : ${v.tag}`,
    route: v.sub,
    price: v.price,
    original: v.original,
  }));
}

export const trustPoints = [
  { icon: "✅", title: "Verified Hosts", text: "Every homestay is visited, photographed and approved by our team before it goes live." },
  { icon: "🔒", title: "Secure Payments", text: "UPI, cards and net banking with encrypted checkout and instant confirmations." },
  { icon: "🛟", title: "24/7 Trip Support", text: "Real people on call and WhatsApp before, during and after your journey." },
  { icon: "🔁", title: "Flexible Cancellation", text: "Plans change. Reschedule or cancel with clear, upfront refund policies." },
];

export const footerColumns = [
  { heading: "Explore", links: [["All Departures", "/departures"], ["All Stays", "/stays"], ["All Locations", "/locations"], ["Quick Plans", "/plans"], ["Group Trips", "/group-trips"]] },
  { heading: "Company", links: [["About Us", "/about"], ["Become a Host", "/host"], ["Careers", "/careers"], ["Blog", "/blog"], ["Press", "/press"]] },
  { heading: "Support", links: [["Help Centre", "/help"], ["Cancellation Policy", "/cancellation"], ["Terms & Conditions", "/terms"], ["Privacy Policy", "/privacy"], ["Contact Us", "/contact"]] },
];
