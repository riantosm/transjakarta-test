import type { JsonApiResource } from "./jsonapi.types";

export interface StopAttributes {
  name: string;
  description: string | null;
  platform_name: string | null;
  municipality: string | null;
  latitude: number;
  longitude: number;
}

export type StopResource = JsonApiResource<"stop", StopAttributes>;

export interface Stop {
  id: string;
  name: string;
  description: string | null;
  platformName: string | null;
  municipality: string | null;
  latitude: number;
  longitude: number;
}
