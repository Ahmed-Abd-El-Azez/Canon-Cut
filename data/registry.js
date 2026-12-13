// data/registry.js
// Every data file (mcu.js, sw.js, ...) stores its entries in DATA, e.g. DATA.mcu = [...]
var DATA = {};

// One object per universe: info + theme colors
var FRANCHISES = [
  {
    id: "mcu",
    title: "Marvel Cinematic Universe",
    subtitle: "Infinity Saga, Multiverse Saga & Legacy Marvel Universes",
    targetGoal: "Prep for Avengers: Doomsday",
    bannerImage: "photos/marvel.jpg",
    logoImage: "photos/Avengers.png",
    logoTone: "white",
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
    bannerImage: "photos/dcamu.jpg",
    logoImage: "photos/dc_icon.png",
    logoTone: "color",
    bgBase: "#070d19",
    bgSurface: "#0c1526",
    bgCard: "#111e36",
    accentColor: "#0750ed",
    secondaryColor: "#38bdf8",
    bgTint: "rgba(37, 99, 235, 0.22)"
  },
  {
    id: "dceu",
    title: "DC Extended Universe",
    subtitle: "Man of Steel to Aquaman and the Lost Kingdom",
    targetGoal: "Complete Snyderverse & DCEU Timeline",
    bannerImage: "photos/dceu.jpg",
    logoImage: "photos/dc_icon.png",
    logoTone: "white",
    bgBase: "#0a1830",
    bgSurface: "#111822",
    bgCard: "#17202e",
    accentColor: "#0ea5e9",
    secondaryColor: "#f59e0b",
    bgTint: "rgba(14, 165, 233, 0.20)"
  },
  {
    id: "sw",
    title: "Star Wars",
    subtitle: "Skywalker Saga, Series & Canon Story Games",
    targetGoal: "Complete Canon Chronology",
    bannerImage: "photos/starwars.jpg",
    logoImage: "photos/Star-wars.png",
    logoTone: "white",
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
    bannerImage: "photos/AssassinCreed.jpg",
    logoImage: "photos/Assassins_creed_icon.png",
    logoTone: "white",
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
    bannerImage: "photos/MetalGearSolid.jpg",
    logoImage: "photos/Metal_Gear_Solid.png",
    logoTone: "color",
    logoShape: "wide",
    bgBase: "#080f0a",
    bgSurface: "#0e1a12",
    bgCard: "#142419",
    accentColor: "#22c55e",
    secondaryColor: "#a3e635",
    bgTint: "rgba(34, 197, 94, 0.20)"
  }
];
