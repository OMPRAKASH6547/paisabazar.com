import type {
  bookingStatuses,
  fulfillmentTypes,
  providerStatuses,
  Role,
  serviceTypes,
} from "@/config/site";

export type { Role };

export type ProviderStatus = (typeof providerStatuses)[number];
export type BookingStatus = (typeof bookingStatuses)[number];
export type ServiceType = (typeof serviceTypes)[number];
export type FulfillmentType = (typeof fulfillmentTypes)[number];
export type ProviderKind = "individual" | "business";
export type AvailabilityStatus = "available" | "unavailable";
export type SubscriptionStatus = "pending" | "active" | "expired" | "cancelled";
export type BranchStatus =
  | "draft"
  | "pending"
  | "active"
  | "suspended"
  | "relocation_pending";

export interface Address {
  full?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface OperatingHour {
  day: number;
  open: string;
  close: string;
  closed: boolean;
}

export interface LocationFix {
  latitude: number;
  longitude: number;
  accuracy?: number;
  capturedAt: string;
}

export interface PublicProviderCard {
  id: string;
  branchId: string;
  name: string;
  kind: ProviderKind;
  branchName?: string;
  area: string;
  city?: string;
  state?: string;
  distanceKm: number;
  cashAvailable: boolean;
  digitalAvailable: boolean;
  minAmount: number;
  maxAmount: number;
  pickup: boolean;
  delivery: boolean;
  availabilityStatus: AvailabilityStatus;
  rating?: number;
  reviewCount?: number;
  publicLatitude: number;
  publicLongitude: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
