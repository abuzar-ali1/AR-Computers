export const catalog = [
  {
    id: "laptop", category: "Laptops", title: "Performance laptop",
    detail: "Portable power for gaming and creative work. Choose a display size, memory, and storage to suit your daily routine.",
    options: ["15 or 16 inch", "Dedicated graphics", "Backlit keyboard"],
  },
  {
    id: "desktop", category: "Desktop PCs", title: "Custom gaming PC",
    detail: "A full-size tower built around the games or software you use. Plan your own build or ask for a quote for this setup.",
    options: ["Glass side panel", "Liquid cooling", "Custom graphics"],
  },
  {
    id: "gpu", category: "Components", title: "Graphics card",
    detail: "For smoother gameplay, rendering, or video editing. Share your case and power supply details so the shop can check the fit.",
    options: ["Triple-fan cooling", "PCIe", "Dedicated graphics"],
  },
  {
    id: "monitor", category: "Monitors", title: "Widescreen monitor",
    detail: "A wide display for work and gaming. Ask about available panel sizes and refresh rates for your computer.",
    options: ["Slim bezels", "Desktop stand", "Multiple sizes"],
  },
  {
    id: "accessories", category: "Accessories", title: "Keyboard & mouse",
    detail: "A compact mechanical keyboard and matching mouse. Choose switch feel and connectivity to suit your desk.",
    options: ["Mechanical keys", "Compact layout", "Matching mouse"],
  },
  {
    id: "audio", category: "Audio", title: "Over-ear headset",
    detail: "A padded headset with a boom microphone for calls, gaming and streaming. Ask for a connector that works with your device.",
    options: ["Over-ear", "Boom microphone", "Padded headband"],
  },
  {
    id: "slim", category: "Laptops", title: "Everyday ultrabook",
    detail: "A light laptop for study, work calls and commuting. Ask about screen size, keyboard layout and battery condition.",
    options: ["Portable", "SSD storage", "Office & study"],
  },
  {
    id: "office", category: "Desktop PCs", title: "Compact office PC",
    detail: "Make room on a smaller desk. Start with a compact tower for accounts and everyday work, then add the memory and storage you need.",
    options: ["Small form factor", "Integrated graphics", "SSD options"],
  },
  {
    id: "studio", category: "Desktop PCs", title: "Creator workstation",
    detail: "A desktop for rendering, video editing and large design files. Tell us the software you use and the size of your projects.",
    options: ["Dedicated graphics", "White case", "Expandable memory"],
  },
  {
    id: "ultrawide", category: "Monitors", title: "Curved ultrawide",
    detail: "Keep a timeline, browser and preview window in view. Confirm screen resolution and connections with the shop.",
    options: ["Curved display", "Ultrawide format", "Editing & gaming"],
  },
  {
    id: "mouse", category: "Accessories", title: "Wireless gaming mouse",
    detail: "Free up desk space with a wireless mouse. Ask for a grip, weight and sensor suited to your hand and the games you play.",
    options: ["Wireless", "Side buttons", "Ergonomic grip"],
  },
  {
    id: "speakers", category: "Audio", title: "Desktop speakers",
    detail: "A stereo pair for a home office or desktop setup. Share your available desk space and audio connections.",
    options: ["Stereo pair", "Compact", "Desktop audio"],
  },
  {
    id: "cpu", category: "Components", title: "Desktop processor",
    detail: "Choose an Intel Core or AMD Ryzen processor. Include your current motherboard model for upgrade enquiries.",
    options: ["CPU", "Intel Core", "AMD Ryzen"],
  },
  {
    id: "board", category: "Components", title: "Motherboard",
    detail: "Match your CPU socket, memory generation, case size and storage needs before choosing a board.",
    options: ["ATX or microATX", "AMD or Intel", "M.2 storage"],
  },
  {
    id: "ram", category: "Components", title: "Desktop RAM kit",
    detail: "Add room for large projects or more browser tabs. The shop can check your board’s memory type and free slots.",
    options: ["Dual channel", "DDR4 or DDR5", "16 to 64 GB"],
  },
  {
    id: "ssd", category: "Components", title: "NVMe SSD",
    detail: "Storage for applications, games and project files. Include your device model so the shop can verify the M.2 slot.",
    options: ["M.2", "NVMe", "512 GB to 2 TB"],
  },
  {
    id: "psu", category: "Components", title: "Modular power supply",
    detail: "Tell us your graphics card and CPU so we can check power requirements, dimensions and connectors.",
    options: ["PSU", "Modular cabling", "ATX"],
  },
  {
    id: "cooler", category: "Components", title: "Tower CPU cooler",
    detail: "An air cooling option for a custom build. Case clearance and socket support need to match your system.",
    options: ["Air cooling", "Heat pipes", "Tower heatsink"],
  },
] as const;

export const categories = catalog.filter((item, i) => catalog.findIndex(other => other.category === item.category) === i);
export function matchProducts(query: string, group = "") {
  const terms = query.toLowerCase().trim().split(/\s+/).map(word => word.replace(/s$/, ""));
  return catalog.filter(item => {
    const text = [item.category, item.title, item.detail, ...item.options, item.id].join(" ").toLowerCase();
    return (!group || group === item.category) && terms.every(term => text.includes(term));
  });
}

export function categoryUrl(group: string) {
  return "/shop?category=" + encodeURIComponent(group);
}

export type Item = (typeof catalog)[number];
export type ItemId = Item["id"];
export type Bag = Partial<Record<ItemId, number>>;
export type Panel =
  | { name: "catalog"; search?: boolean }
  | { name: "product"; item: Item }
  | { name: "repair"; issue?: import("./settings").Service; claim?: boolean }
  | { name: "bag" | "builder" | "contact" | "navigation" | "track" | "review" | "privacy" };

export type Open = (panel: Panel) => void;

export const imageUrl = (key: string) => "/images/" + key + ".webp";
export { directions } from "./settings";
export const rupees = (value: number) => "PKR " + value.toLocaleString("en-US");
