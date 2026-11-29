import type { JsonApiRelationship, JsonApiResource } from "./jsonapi.types";

/** 0 = tidak ada info, 1 = bisa, 2 = tidak bisa. */
export type AccessibilityFlag = 0 | 1 | 2;

export interface TripAttributes {
  headsign: string;
  name: string;
  direction_id: 0 | 1;
  wheelchair_accessible: AccessibilityFlag;
  bikes_allowed: AccessibilityFlag;
  block_id: string;
  revenue: "REVENUE" | "NON_REVENUE";
}

export type TripResource = JsonApiResource<
  "trip",
  TripAttributes,
  { route: JsonApiRelationship<"route"> }
>;

export interface Trip {
  id: string;
  headsign: string;
  name: string;
  directionId: 0 | 1;
  wheelchairAccessible: AccessibilityFlag;
  bikesAllowed: AccessibilityFlag;
  isRevenue: boolean;
  routeId: string | null;
}

export interface TripPage {
  trips: Trip[];
  nextOffset: number | null;
}
