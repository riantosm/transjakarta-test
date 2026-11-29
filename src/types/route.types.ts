import type { JsonApiResource } from "./jsonapi.types";

/** 0 Light rail, 1 Subway, 2 Commuter rail, 3 Bus, 4 Ferry (GTFS route_type). */
export type RouteType = 0 | 1 | 2 | 3 | 4;

export interface RouteAttributes {
  color: string;
  text_color: string;
  short_name: string;
  long_name: string;
  description: string;
  type: RouteType;
  direction_names: (string | null)[];
  direction_destinations: (string | null)[];
  fare_class: string;
  sort_order: number;
}

export type RouteResource = JsonApiResource<"route", RouteAttributes>;

export interface Route {
  id: string;
  shortName: string;
  longName: string;
  description: string;
  type: RouteType;
  /** Hex dengan `#`, siap dipakai sebagai `style.backgroundColor`. */
  color: string;
  textColor: string;
  directionNames: (string | null)[];
  directionDestinations: (string | null)[];
}

export interface RoutePage {
  routes: Route[];
  nextOffset: number | null;
}
