/**
 * Utility function for merging class names.
 * Used by Shadcn/ui and other component libraries.
 * Accepts any number of arguments (strings, arrays, objects).
 */
export function cn(
  ...inputs: Array<string | undefined | null | false | Record<string, boolean>>
) {
  return inputs
    .flatMap((input) => {
      if (!input) return [];
      if (typeof input === "string") return [input];
      if (typeof input === "object") {
        return Object.entries(input)
          .filter(([_, value]) => Boolean(value))
          .map(([key]) => key);
      }
      return [];
    })
    .join(" ");
}

/**
 * Parses a PostGIS EWKB hex string to a { lat, lng } object.
 * Assumes Point geometry with SRID 4326 (WGS 84).
 */
export function parseEWKB(hex: string): { lat: number; lng: number } | null {
  try {
    if (!hex || hex.length < 50) return null;

    const match = hex.match(/[\da-f]{2}/gi);
    if (!match) return null;

    const buffer = new Uint8Array(match.map((h) => parseInt(h, 16))).buffer;
    const view = new DataView(buffer);

    // Byte order: Little Endian (1) or Big Endian (0)
    const isLittleEndian = view.getUint8(0) === 1;

    // X (Longitude) starts at byte 9
    const lng = view.getFloat64(9, isLittleEndian);

    // Y (Latitude) starts at byte 17
    const lat = view.getFloat64(17, isLittleEndian);

    return { lat, lng };
  } catch (error) {
    console.error("Failed to parse EWKB:", error);
    return null;
  }
}
