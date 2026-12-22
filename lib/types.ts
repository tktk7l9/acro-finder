export type FacilityType = "tricking" | "parkour" | "mixed";

export type PhotoColor = "ok-lime" | "ok-amber" | "ok-slate";

export interface Photo {
  label: string;
  color: PhotoColor;
}

export interface HourEntry {
  day: string;
  time: string;
  closed?: boolean;
}

export interface Lessons {
  available: boolean;
  types: string[];
  schedule: string;
  price: string;
}

export interface Booking {
  required: boolean;
  walkIn: boolean;
  methods: string[];
  leadTime: string;
}

export interface FacilityLinks {
  web?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  tiktok?: string;
}

// Core fields are always present (real, sourced data). The operational fields
// below are optional — populated only where a facility publishes them.
export interface Facility {
  id: string;
  name: string;
  nameJa: string;
  type: FacilityType;
  typeLabel: string;
  address: string;
  area: string;
  distance: number;
  lat: number;
  lng: number;
  tags: string[];
  description: string;
  photos: Photo[];
  links: FacilityLinks;
  /** Hotlinked og:image from the facility's official site, when available. */
  image?: string;
  /** Facility opening date (only when it could be verified). */
  openedAt?: string;
  /** Date the facility was added to this app. */
  registeredAt: string;
  /** Date the facility information was last updated. */
  updatedAt: string;
  rating?: number;
  reviewCount?: number;
  /**
   * Never a mobile number (070/080/090): it may be the instructor's own. Set `phoneOnSite` instead
   * and the page links to the official site, where they publish it themselves.
   */
  phone?: string;
  phoneOnSite?: true;
  hours?: HourEntry[];
  isOpen?: boolean;
  closesAt?: string;
  price?: string;
  priceDay?: string;
  equipment?: string[];
  features?: string[];
  lessons?: Lessons;
  booking?: Booking;
  payment?: string[];
}

export interface EquipmentFilter {
  key: string;
  icon: string;
}

export interface TypeFilter {
  key: "all" | FacilityType;
  label: string;
}

// No facility carries a rating yet, so a rating sort would be a no-op button
// (SHIG 37). Add "rating" back once ratings exist in the data.
export type SortKey = "distance" | "price";
