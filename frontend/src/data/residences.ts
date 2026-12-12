export type TowerId = "north" | "south";
export type LightingMode = "day" | "sunset" | "night";
export type AvailabilityStatus = "Available" | "Reserved" | "Sold";
export type LayoutKey =
  | "corner-3br"
  | "atelier-2br"
  | "sanctuary-1br"
  | "marina-3br"
  | "penthouse-4br";

export interface RoomPlanBox {
  id: string;
  label: string;
  dimensions: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "living" | "kitchen" | "bedroom" | "bath" | "balcony" | "utility";
}

export interface ApartmentUnit {
  id: string;
  unitNumber: string;
  tower: TowerId;
  towerName: string;
  level: number;
  type: string;
  collectionName: string;
  areaSqFt: number;
  areaSqM: number;
  interiorSqFt: number;
  balconySqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  balconyLabel: string;
  ceilingHeight: string;
  exposure: string;
  priceDisplay: string;
  status: AvailabilityStatus;
  layoutKey: LayoutKey;
  /** Position & size on the 3D cutaway floor plate (meters in local floor space) */
  plateRect: {
    x: number;
    z: number;
    w: number;
    d: number;
    balconySide: "north" | "south" | "east" | "west" | "wrap";
  };
  rooms: RoomPlanBox[];
}

export interface FloorSummary {
  id: string;
  tower: TowerId;
  towerName: string;
  level: number;
  label: string;
  elevationLabel: string;
  units: ApartmentUnit[];
  availableCount: number;
}

export interface PanoramaRoom {
  id: string;
  label: string;
  subtitle: string;
  imageUrl: string;
  sourceCredit: string;
  initialYaw: number;
  highlights: string[];
}

export const PROJECT_INFO = {
  name: "AURELIA RESIDENCES",
  shortName: "AURELIA",
  tagline: "Sculpted Glass, Suspended Serenity — Harborfront Sky Residences",
  location: "88 Sovereign Quay, Harborfront District",
  completion: "Q4 2028",
  architects: "Atelier Vance & Solis",
  developer: "Aurelia Urban Developments",
};

export const TOWERS: Record<
  TowerId,
  {
    id: TowerId;
    name: string;
    subtitle: string;
    minLevel: number;
    maxLevel: number;
    xOffset: number;
    zOffset: number;
    width: number;
    depth: number;
  }
> = {
  north: {
    id: "north",
    name: "North Tower",
    subtitle: "20 Residential Levels · Harbor & Sunset Horizon",
    minLevel: 1,
    maxLevel: 20,
    xOffset: -5.4,
    zOffset: -1.1,
    width: 6.4,
    depth: 5.4,
  },
  south: {
    id: "south",
    name: "South Tower",
    subtitle: "15 Residential Levels · Park & Marina Promenade",
    minLevel: 1,
    maxLevel: 15,
    xOffset: 5.4,
    zOffset: 1.4,
    width: 6.0,
    depth: 5.2,
  },
};

export const PANORAMA_ROOMS: PanoramaRoom[] = [
  {
    id: "living-kitchen",
    label: "Living + Kitchen",
    subtitle: "Open-plan great room with travertine waterfall island & harbor glazing",
    imageUrl: "/panoramas/living-kitchen.jpg",
    sourceCredit: "AI-generated architectural equirectangular render",
    initialYaw: 0.2,
    highlights: [
      "10'6\" Acoustic Floor-to-Ceiling Glazing",
      "Honed Roman Travertine Waterfall Island",
      "Wide-Plank European White Oak Flooring",
    ],
  },
  {
    id: "primary-bedroom",
    label: "Primary Bedroom",
    subtitle: "Corner waterfront sanctuary with fluted walnut joinery & private terrace",
    imageUrl: "/panoramas/primary-bedroom.jpg",
    sourceCredit: "AI-generated architectural equirectangular render",
    initialYaw: 0,
    highlights: [
      "Dual-Aspect Sunrise & Harbor Views",
      "Fluted American Walnut Acoustic Wall",
      "Motorized Linen & Blackout Drapery Tracks",
    ],
  },
  {
    id: "marble-bath",
    label: "Spa Bathroom",
    subtitle: "Architectural stone wet room with soaking tub & rain shower enclosure",
    imageUrl: "/panoramas/marble-bath.jpg",
    sourceCredit: "Poly Haven (modern_bathroom, CC0 1.0)",
    initialYaw: -0.6,
    highlights: [
      "Radiant Heated Large-Format Stone Slab",
      "Frameless Walk-In Rain Shower Enclosure",
      "Brushed Champagne Brass Thermostatic Fixtures",
    ],
  },
];

interface UnitTemplate {
  suffix: string;
  type: string;
  collectionName: string;
  areaSqFt: number;
  interiorSqFt: number;
  balconySqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  balconyLabel: string;
  exposure: string;
  basePrice: number;
  layoutKey: LayoutKey;
  plateRect: ApartmentUnit["plateRect"];
  rooms: RoomPlanBox[];
}

const TYPICAL_TEMPLATES: UnitTemplate[] = [
  {
    suffix: "A",
    type: "3 Bed Corner",
    collectionName: "The Horizon Corner",
    areaSqFt: 2480,
    interiorSqFt: 2170,
    balconySqFt: 310,
    bedrooms: 3,
    bathrooms: 3.5,
    balconies: 2,
    balconyLabel: "2 Wrap-Around Terraces",
    exposure: "North-West · Sunset & Harbor",
    basePrice: 2850000,
    layoutKey: "corner-3br",
    plateRect: { x: -4.2, z: -3.2, w: 7.4, d: 5.4, balconySide: "wrap" },
    rooms: [
      { id: "living", label: "Living & Dining", dimensions: "26'4\" × 18'0\"", x: 40, y: 40, w: 290, h: 195, kind: "living" },
      { id: "kitchen", label: "Chef's Kitchen", dimensions: "15'0\" × 12'6\"", x: 330, y: 40, w: 165, h: 145, kind: "kitchen" },
      { id: "terrace-1", label: "Sunset Terrace", dimensions: "28'0\" × 7'6\"", x: 40, y: 235, w: 290, h: 68, kind: "balcony" },
      { id: "primary", label: "Primary Suite", dimensions: "17'6\" × 14'4\"", x: 495, y: 40, w: 215, h: 175, kind: "bedroom" },
      { id: "primary-bath", label: "Primary Bath", dimensions: "12'0\" × 10'0\"", x: 495, y: 215, w: 130, h: 110, kind: "bath" },
      { id: "wic", label: "Walk-In Wardrobe", dimensions: "9'0\" × 10'0\"", x: 625, y: 215, w: 85, h: 110, kind: "utility" },
      { id: "bed-2", label: "Bedroom 2", dimensions: "13'8\" × 12'0\"", x: 40, y: 325, w: 185, h: 155, kind: "bedroom" },
      { id: "bath-2", label: "En-Suite 2", dimensions: "8'6\" × 7'6\"", x: 225, y: 325, w: 105, h: 85, kind: "bath" },
      { id: "powder", label: "Powder & Utility", dimensions: "8'6\" × 6'6\"", x: 225, y: 410, w: 105, h: 70, kind: "utility" },
      { id: "bed-3", label: "Bedroom 3 / Study", dimensions: "13'4\" × 12'0\"", x: 330, y: 325, w: 185, h: 155, kind: "bedroom" },
      { id: "bath-3", label: "Bath 3", dimensions: "8'0\" × 9'6\"", x: 515, y: 325, w: 95, h: 155, kind: "bath" },
      { id: "terrace-2", label: "Private Loggia", dimensions: "11'0\" × 10'0\"", x: 610, y: 325, w: 100, h: 155, kind: "balcony" },
    ],
  },
  {
    suffix: "B",
    type: "2 Bed + Study",
    collectionName: "The Atelier Residence",
    areaSqFt: 1640,
    interiorSqFt: 1460,
    balconySqFt: 180,
    bedrooms: 2,
    bathrooms: 2.5,
    balconies: 1,
    balconyLabel: "1 Deep Waterfront Loggia",
    exposure: "North-East · Harbor & City",
    basePrice: 1890000,
    layoutKey: "atelier-2br",
    plateRect: { x: 4.2, z: -3.2, w: 7.4, d: 5.4, balconySide: "east" },
    rooms: [
      { id: "living", label: "Great Room", dimensions: "23'0\" × 16'4\"", x: 40, y: 40, w: 280, h: 190, kind: "living" },
      { id: "kitchen", label: "Show Kitchen", dimensions: "14'0\" × 11'6\"", x: 320, y: 40, w: 165, h: 145, kind: "kitchen" },
      { id: "balcony", label: "Harbor Loggia", dimensions: "23'0\" × 7'6\"", x: 40, y: 230, w: 280, h: 68, kind: "balcony" },
      { id: "primary", label: "Primary Suite", dimensions: "16'0\" × 13'8\"", x: 485, y: 40, w: 225, h: 180, kind: "bedroom" },
      { id: "primary-bath", label: "Marble En-Suite", dimensions: "11'6\" × 9'6\"", x: 485, y: 220, w: 135, h: 110, kind: "bath" },
      { id: "study", label: "Private Study", dimensions: "11'0\" × 10'0\"", x: 620, y: 220, w: 90, h: 110, kind: "utility" },
      { id: "bed-2", label: "Bedroom 2", dimensions: "13'0\" × 12'0\"", x: 40, y: 330, w: 220, h: 150, kind: "bedroom" },
      { id: "bath-2", label: "Bath 2", dimensions: "9'0\" × 8'6\"", x: 260, y: 330, w: 120, h: 150, kind: "bath" },
      { id: "foyer", label: "Gallery Foyer & Powder", dimensions: "16'0\" × 8'6\"", x: 380, y: 330, w: 330, h: 150, kind: "utility" },
    ],
  },
  {
    suffix: "C",
    type: "1 Bed Grand",
    collectionName: "The Sanctuary Suite",
    areaSqFt: 1080,
    interiorSqFt: 955,
    balconySqFt: 125,
    bedrooms: 1,
    bathrooms: 1.5,
    balconies: 1,
    balconyLabel: "1 Private Garden Balcony",
    exposure: "South · Landscaped Courtyard",
    basePrice: 1220000,
    layoutKey: "sanctuary-1br",
    plateRect: { x: -4.2, z: 3.2, w: 7.4, d: 5.4, balconySide: "south" },
    rooms: [
      { id: "living", label: "Living & Dining", dimensions: "21'6\" × 15'8\"", x: 50, y: 50, w: 315, h: 210, kind: "living" },
      { id: "kitchen", label: "Galley Kitchen", dimensions: "13'4\" × 10'0\"", x: 365, y: 50, w: 165, h: 145, kind: "kitchen" },
      { id: "balcony", label: "Courtyard Terrace", dimensions: "21'6\" × 6'6\"", x: 50, y: 260, w: 315, h: 72, kind: "balcony" },
      { id: "primary", label: "Primary Bedroom", dimensions: "15'8\" × 13'6\"", x: 530, y: 50, w: 180, h: 220, kind: "bedroom" },
      { id: "bath", label: "Spa Bath & Dressing", dimensions: "13'0\" × 10'6\"", x: 365, y: 270, w: 195, h: 200, kind: "bath" },
      { id: "powder", label: "Entry Foyer & Powder", dimensions: "11'0\" × 9'0\"", x: 50, y: 332, w: 315, h: 138, kind: "utility" },
      { id: "laundry", label: "Utility & Storage", dimensions: "8'0\" × 9'0\"", x: 560, y: 270, w: 150, h: 200, kind: "utility" },
    ],
  },
  {
    suffix: "D",
    type: "3 Bed Waterfront",
    collectionName: "The Marina Corner",
    areaSqFt: 2310,
    interiorSqFt: 2040,
    balconySqFt: 270,
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    balconyLabel: "2 Panoramic Corner Balconies",
    exposure: "South-East · Marina & Park",
    basePrice: 2620000,
    layoutKey: "marina-3br",
    plateRect: { x: 4.2, z: 3.2, w: 7.4, d: 5.4, balconySide: "wrap" },
    rooms: [
      { id: "living", label: "Corner Salon", dimensions: "25'0\" × 17'4\"", x: 40, y: 40, w: 280, h: 195, kind: "living" },
      { id: "kitchen", label: "Kitchen & Breakfast Bar", dimensions: "14'8\" × 12'0\"", x: 320, y: 40, w: 170, h: 145, kind: "kitchen" },
      { id: "balcony-1", label: "Marina Balcony", dimensions: "25'0\" × 7'0\"", x: 40, y: 235, w: 280, h: 68, kind: "balcony" },
      { id: "primary", label: "Primary Suite", dimensions: "16'8\" × 14'0\"", x: 490, y: 40, w: 220, h: 185, kind: "bedroom" },
      { id: "primary-bath", label: "Dual-Vanity Bath", dimensions: "11'8\" × 9'8\"", x: 490, y: 225, w: 135, h: 105, kind: "bath" },
      { id: "balcony-2", label: "Sunrise Loggia", dimensions: "9'0\" × 9'8\"", x: 625, y: 225, w: 85, h: 105, kind: "balcony" },
      { id: "bed-2", label: "Bedroom 2", dimensions: "13'0\" × 11'8\"", x: 40, y: 330, w: 195, h: 150, kind: "bedroom" },
      { id: "bath-2", label: "Bath 2", dimensions: "8'0\" × 8'6\"", x: 235, y: 330, w: 110, h: 150, kind: "bath" },
      { id: "bed-3", label: "Bedroom 3", dimensions: "12'8\" × 11'8\"", x: 345, y: 330, w: 205, h: 150, kind: "bedroom" },
      { id: "bath-3", label: "Bath 3 & Laundry", dimensions: "10'0\" × 8'6\"", x: 550, y: 330, w: 160, h: 150, kind: "bath" },
    ],
  },
];

const PENTHOUSE_TEMPLATES: UnitTemplate[] = [
  {
    suffix: "PH-W",
    type: "4 Bed Sky Penthouse",
    collectionName: "The Aurelia Crown West",
    areaSqFt: 4150,
    interiorSqFt: 3520,
    balconySqFt: 630,
    bedrooms: 4,
    bathrooms: 4.5,
    balconies: 3,
    balconyLabel: "3 Sky Terraces + Plunge Deck",
    exposure: "270° West · Harbor, Sunset & Bay",
    basePrice: 6450000,
    layoutKey: "penthouse-4br",
    plateRect: { x: -4.2, z: 0, w: 7.6, d: 11.4, balconySide: "wrap" },
    rooms: [
      { id: "living", label: "Double-Height Sky Salon", dimensions: "34'0\" × 20'6\"", x: 40, y: 40, w: 325, h: 185, kind: "living" },
      { id: "kitchen", label: "Sculptural Show Kitchen", dimensions: "18'0\" × 14'0\"", x: 365, y: 40, w: 175, h: 145, kind: "kitchen" },
      { id: "terrace-main", label: "Skyline Sunset Terrace", dimensions: "34'0\" × 9'0\"", x: 40, y: 225, w: 325, h: 72, kind: "balcony" },
      { id: "primary", label: "Owner's Wing", dimensions: "20'0\" × 15'6\"", x: 540, y: 40, w: 170, h: 185, kind: "bedroom" },
      { id: "primary-bath", label: "Travertine Spa Bath", dimensions: "14'0\" × 11'0\"", x: 540, y: 225, w: 170, h: 95, kind: "bath" },
      { id: "bed-2", label: "Guest Suite 2", dimensions: "14'6\" × 13'0\"", x: 40, y: 320, w: 175, h: 160, kind: "bedroom" },
      { id: "bed-3", label: "Guest Suite 3", dimensions: "14'6\" × 13'0\"", x: 215, y: 320, w: 175, h: 160, kind: "bedroom" },
      { id: "bed-4", label: "Library / Bedroom 4", dimensions: "14'0\" × 12'6\"", x: 390, y: 320, w: 165, h: 160, kind: "bedroom" },
      { id: "terrace-2", label: "Private East Loggia", dimensions: "12'0\" × 12'6\"", x: 555, y: 320, w: 155, h: 160, kind: "balcony" },
    ],
  },
  {
    suffix: "PH-E",
    type: "4 Bed Sky Penthouse",
    collectionName: "The Aurelia Crown East",
    areaSqFt: 3980,
    interiorSqFt: 3390,
    balconySqFt: 590,
    bedrooms: 4,
    bathrooms: 4.5,
    balconies: 3,
    balconyLabel: "3 Panoramic Sky Terraces",
    exposure: "270° East · Sunrise, Marina & Skyline",
    basePrice: 6180000,
    layoutKey: "penthouse-4br",
    plateRect: { x: 4.2, z: 0, w: 7.6, d: 11.4, balconySide: "wrap" },
    rooms: [
      { id: "living", label: "Grand Harbor Salon", dimensions: "32'6\" × 20'0\"", x: 40, y: 40, w: 325, h: 185, kind: "living" },
      { id: "kitchen", label: "Chef's Atelier Kitchen", dimensions: "17'6\" × 14'0\"", x: 365, y: 40, w: 175, h: 145, kind: "kitchen" },
      { id: "terrace-main", label: "Sunrise Sky Terrace", dimensions: "32'6\" × 9'0\"", x: 40, y: 225, w: 325, h: 72, kind: "balcony" },
      { id: "primary", label: "Owner's Suite", dimensions: "19'6\" × 15'2\"", x: 540, y: 40, w: 170, h: 185, kind: "bedroom" },
      { id: "primary-bath", label: "Private Spa Sanctuary", dimensions: "13'6\" × 11'0\"", x: 540, y: 225, w: 170, h: 95, kind: "bath" },
      { id: "bed-2", label: "Bedroom 2", dimensions: "14'0\" × 13'0\"", x: 40, y: 320, w: 175, h: 160, kind: "bedroom" },
      { id: "bed-3", label: "Bedroom 3", dimensions: "14'0\" × 13'0\"", x: 215, y: 320, w: 175, h: 160, kind: "bedroom" },
      { id: "bed-4", label: "Sky Study / Bedroom 4", dimensions: "13'8\" × 12'6\"", x: 390, y: 320, w: 165, h: 160, kind: "bedroom" },
      { id: "terrace-2", label: "Garden Sky Terrace", dimensions: "12'0\" × 12'6\"", x: 555, y: 320, w: 155, h: 160, kind: "balcony" },
    ],
  },
];

function computeStatus(
  tower: TowerId,
  level: number,
  unitIndex: number
): AvailabilityStatus {
  // Deterministic realistic availability; Level 10 keeps all flagship units available for exploration
  if (level === 10) {
    return unitIndex === 2 && tower === "south" ? "Reserved" : "Available";
  }
  const hash = (level * 7 + unitIndex * 13 + (tower === "north" ? 3 : 11)) % 10;
  if (hash <= 5) return "Available";
  if (hash <= 7) return "Reserved";
  return "Sold";
}

function formatPrice(usd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

export function getFloorData(tower: TowerId, level: number): FloorSummary {
  const towerMeta = TOWERS[tower];
  const isPenthouse = tower === "north" && level >= 19;
  const templates = isPenthouse ? PENTHOUSE_TEMPLATES : TYPICAL_TEMPLATES;

  const units: ApartmentUnit[] = templates.map((tpl, idx) => {
    const floorPremium = level * (isPenthouse ? 120000 : 48000);
    const towerMultiplier = tower === "north" ? 1.05 : 1.0;
    const price = Math.round((tpl.basePrice + floorPremium) * towerMultiplier);
    const unitNumber = `${level}${tpl.suffix}`;

    return {
      id: `${tower === "north" ? "N" : "S"}-${unitNumber}`,
      unitNumber: `Residence ${unitNumber}`,
      tower,
      towerName: towerMeta.name,
      level,
      type: tpl.type,
      collectionName: tpl.collectionName,
      areaSqFt: tpl.areaSqFt,
      areaSqM: Math.round(tpl.areaSqFt * 0.0929),
      interiorSqFt: tpl.interiorSqFt,
      balconySqFt: tpl.balconySqFt,
      bedrooms: tpl.bedrooms,
      bathrooms: tpl.bathrooms,
      balconies: tpl.balconies,
      balconyLabel: tpl.balconyLabel,
      ceilingHeight: isPenthouse ? "12'0\" (3.65m)" : "10'6\" (3.20m)",
      exposure: tpl.exposure,
      priceDisplay: formatPrice(price),
      status: computeStatus(tower, level, idx),
      layoutKey: tpl.layoutKey,
      plateRect: tpl.plateRect,
      rooms: tpl.rooms,
    };
  });

  const elevationMeters = 12 + level * 3.8;

  return {
    id: `${tower}-${level}`,
    tower,
    towerName: towerMeta.name,
    level,
    label: `Level ${level}`,
    elevationLabel: `+${elevationMeters.toFixed(1)}m Elevation`,
    units,
    availableCount: units.filter((u) => u.status === "Available").length,
  };
}

export function getAllFloorsForTower(tower: TowerId): FloorSummary[] {
  const { minLevel, maxLevel } = TOWERS[tower];
  const list: FloorSummary[] = [];
  for (let lvl = maxLevel; lvl >= minLevel; lvl--) {
    list.push(getFloorData(tower, lvl));
  }
  return list;
}
