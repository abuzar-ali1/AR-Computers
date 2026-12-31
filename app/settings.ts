export const offer = {
  code: "ARFIX10",
  percent: 10,
  description: "10% off labour on your first repair. Parts are excluded.",
};

const rawNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[^0-9]/g, "");
export const phone = /^[1-9][0-9]{7,14}$/.test(rawNumber) ? rawNumber : "";
export const shopAddress = process.env.NEXT_PUBLIC_SHOP_LOCATION?.trim();
export const directions = "https://www.google.com/maps/search/?api=1&query=Hafeez+Center+Gulberg+Lahore";
export const kinds = ["Repair", "Build", "Product quote", "Enquiry"] as const;
export type RequestKind = typeof kinds[number];
export const stages = ["Received", "In review", "Contacted", "Confirmed", "In progress", "Ready", "Completed", "Cancelled"] as const;
export type Stage = typeof stages[number];
export const services = [
  "Screen or display", "Won’t power on", "Overheating", "Running slowly",
  "Keyboard or ports", "Upgrade or cleaning", "Something else",
] as const;
export type Service = typeof services[number];
export type CustomerReview = { name: string; comment: string; topic: string; rating: number };
export const reviewTopics = ["Laptop repair", "Desktop repair", "PC build", "Accessories", "Upgrade"];

export const exampleReviews: CustomerReview[] = [
  { name: "Hira K.", topic: "Laptop repair", rating: 5,
    comment: "My laptop kept turning off halfway through lectures. They showed me the blocked fan and explained what the clean-up would cost before starting." },
  { name: "Hamza A.", topic: "PC build", rating: 5,
    comment: "I brought in a list of games and a budget. We spent less on the case and put the difference toward the graphics card. That was the right call." },
  { name: "Sana R.", topic: "Upgrade", rating: 5,
    comment: "I thought I needed a new computer for work. An SSD and more memory made my old one feel usable again, and I kept my existing setup." },
  { name: "Ali M.", topic: "Desktop repair", rating: 5,
    comment: "The PC would switch on, but the monitor stayed black. They tested each part and found a loose connection. I was glad to skip a new graphics card." },
];
