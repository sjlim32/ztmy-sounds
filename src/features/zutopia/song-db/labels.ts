import type { Album } from "./types";

export const ALBUM_TYPE_ORDER = [
  "FULL",
  "MINI",
  "EP",
] as const satisfies readonly Album["album_type"][];
