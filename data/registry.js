// data/registry.js
export const FRANCHISES = [
  {
    id: "mcu",
    title: "Marvel Cinematic Universe",
    subtitle: "Infinity Saga, Multiverse Saga & Legacy Marvel Universes",
    targetGoal: "Prep for Avengers: Doomsday",
    dataFile: "../data/mcu.js",
    bannerImage: "../photos/marvel.jpg",
    // Stark Crimson & Gold Dark Theme
    bgBase: "#14090c",
    bgSurface: "#1e0d12",
    bgCard: "#261117",
    accentColor: "#e62429",
    secondaryColor: "#f0b90b",
    bgTint: "rgba(230, 36, 41, 0.22)"
  },
  {
    id: "dcamu",
    title: "DC Animated Movie Universe",
    subtitle: "Flashpoint Paradox to Apokolips War (2013–2020)",
    targetGoal: "Prep for Justice League Dark: Apokolips War",
    dataFile: "../data/dcamu.js",
    bannerImage: "../photos/dcamu.jpg",
    bgBase: "#070d19",
    bgSurface: "#0c1526",
    bgCard: "#111e36",
    accentColor: "#0750ed",
    secondaryColor: "#38bdf8",
    bgTint: "rgba(37, 99, 235, 0.22)",
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M13 4L7 13h5l-1 7 6-9h-5l1-7z" fill="currentColor" stroke="none"/>
  </svg>`
  },
  {
    id: "dceu",
    title: "DC Extended Universe",
    subtitle: "Man of Steel to Aquaman and the Lost Kingdom",
    targetGoal: "Complete Snyderverse & DCEU Timeline",
    dataFile: "../data/dceu.js",
    bannerImage: "../photos/dceu.jpg",
    // Kryptonian Steel & Amber Theme
    bgBase: "#0a1830",
    bgSurface: "#111822",
    bgCard: "#17202e",
    accentColor: "#0ea5e9",
    secondaryColor: "#f59e0b",
    bgTint: "rgba(14, 165, 233, 0.20)",
    iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M6 4h12l4 5-10 12L2 9l4-5z"/>
    <path d="M7 9h10l-5 6-5-6z" fill="currentColor" stroke="none"/>
  </svg>`
  },
  {
    id: "sw",
    title: "Star Wars",
    subtitle: "Skywalker Saga, Series & Canon Story Games",
    targetGoal: "Complete Canon Chronology",
    dataFile: "../data/sw.js",
    bannerImage: "../photos/starwars.jpg",
    // Hyperspace Obsidian & Saber Gold Theme
    bgBase: "#09090b",
    bgSurface: "#121216",
    bgCard: "#19191f",
    accentColor: "#eab308",
    secondaryColor: "#ef4444",
    bgTint: "rgba(234, 179, 8, 0.18)"
  },
  {
    id: "ac",
    title: "Assassin's Creed",
    subtitle: "Desmond Miles to Modern Animus Chronicles",
    targetGoal: "Complete Core Narrative Order",
    dataFile: "../data/ac.js",
    bannerImage: "../photos/AssassinCreed.jpg",
    // Animus Teal & Eagle Crimson Theme
    bgBase: "#061114",
    bgSurface: "#0b1c21",
    bgCard: "#10272e",
    accentColor: "#14b8a6",
    secondaryColor: "#f43f5e",
    bgTint: "rgba(20, 184, 166, 0.20)"
  },
  {
    id: "mgs",
    title: "Metal Gear Solid",
    subtitle: "Big Boss & Solid Snake Tactical Espionage Saga",
    targetGoal: "Prep for Metal Gear Solid Delta",
    dataFile: "../data/mgs.js",
    bannerImage: "../photos/MetalGearSolid.jpg",
    // Tactical Codec Olive & Phosphor Green Theme
    bgBase: "#080f0a",
    bgSurface: "#0e1a12",
    bgCard: "#142419",
    accentColor: "#22c55e",
    secondaryColor: "#a3e635",
    bgTint: "rgba(34, 197, 94, 0.20)"
  }
];