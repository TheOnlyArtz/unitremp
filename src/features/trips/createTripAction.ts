import { supabase } from "@/lib/supabase";

export type CreateTripActionResult = {
  success: boolean;
  error: string | null;
  tripId?: string;
};

const MIN_SEATS = 1;
const MAX_SEATS = 8;
const MAX_FEE = 120;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const toNumber = (value: FormDataEntryValue | null) => {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toBoolean = (value: FormDataEntryValue | null) => {
  if (value == null) return false;
  if (typeof value === "string") {
    return ["true", "1", "yes"].includes(value.toLowerCase());
  }
  return Boolean(value);
};

const toEWKB = (lat: number, lng: number): string => {
  const buffer = new ArrayBuffer(25);
  const view = new DataView(buffer);

  // Byte order: Little Endian (1)
  view.setUint8(0, 1);

  // Type: Point (1) + SRID (0x20000000) = 0x20000001
  view.setUint32(1, 0x20000001, true);

  // SRID: 4326
  view.setUint32(5, 4326, true);

  // X (Longitude)
  view.setFloat64(9, lng, true);

  // Y (Latitude)
  view.setFloat64(17, lat, true);

  // Convert to Hex string
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
};

export async function createTripAction(
  _prevState: CreateTripActionResult,
  formData: FormData,
): Promise<CreateTripActionResult> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "יש להתחבר לפני פרסום נסיעה.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_driver, gender")
    .eq("id", user.id)
    .single();

  if (profileError || !profile?.is_driver) {
    return {
      success: false,
      error: "רק נהגים רשאים לפרסם נסיעות.",
    };
  }

  // Check if user is already booked as a passenger on an active trip
  const { data: passengerBookings, error: bookingCheckError } = await supabase
    .from("bookings")
    .select("id, trips!inner(status)")
    .eq("passenger_id", user.id)
    .in("status", ["confirmed", "pending"])
    .eq("trips.status", "active");

  if (bookingCheckError) {
    console.error("Error checking passenger bookings:", bookingCheckError);
    return {
      success: false,
      error: "שגיאה בבדיקת נסיעות קיימות.",
    };
  }

  if (passengerBookings && passengerBookings.length > 0) {
    return {
      success: false,
      error: "לא ניתן לפרסם נסיעה כשיש לך נסיעה פעילה כנוסע/ת.",
    };
  }

  const originLat = toNumber(formData.get("originLat"));
  const originLng = toNumber(formData.get("originLng"));
  const destinationLat = toNumber(formData.get("destinationLat"));
  const destinationLng = toNumber(formData.get("destinationLng"));
  const originAddress = String(formData.get("originLabel") ?? "").trim();
  const destinationAddress = String(
    formData.get("destinationLabel") ?? "",
  ).trim();
  const departureTimeInput = String(formData.get("departureTime") ?? "").trim();
  const routePolyline = String(formData.get("routePolyline") ?? "").trim();
  const totalSeatsInput = toNumber(formData.get("totalSeats"));
  const totalFeeInput = toNumber(formData.get("totalFeeNIS"));
  const womenOnly = toBoolean(formData.get("isWomenOnly"));
  const isFree = toBoolean(formData.get("isFree"));

  if (womenOnly && profile?.gender !== "female") {
    return {
      success: false,
      error: "רק נהגות יכולות לפרסם נסיעה לנשים בלבד.",
    };
  }

  if (
    originLat == null ||
    originLng == null ||
    destinationLat == null ||
    destinationLng == null
  ) {
    return {
      success: false,
      error: "מיקום מוצא ויעד חייבים להגיע מהמפה.",
    };
  }

  const originGeog = toEWKB(originLat, originLng);
  const destinationGeog = toEWKB(destinationLat, destinationLng);

  if (!departureTimeInput) {
    return {
      success: false,
      error: "בחרו זמן יציאה מתוכנן.",
    };
  }

  const departureDate = new Date(departureTimeInput);
  if (Number.isNaN(departureDate.getTime())) {
    return {
      success: false,
      error: "זמן היציאה אינו תקין.",
    };
  }

  if (departureDate < new Date()) {
    return {
      success: false,
      error: "אי אפשר לפרסם נסיעה לזמן שכבר עבר.",
    };
  }

  if (totalSeatsInput == null) {
    return {
      success: false,
      error: "נא לבחור מספר מקומות ברכב.",
    };
  }

  const totalSeats = clamp(Math.round(totalSeatsInput), MIN_SEATS, MAX_SEATS);

  if (!isFree && (totalFeeInput == null || totalFeeInput <= 0)) {
    return {
      success: false,
      error: "נא להזין סכום השתתפות חוקי.",
    };
  }

  const totalFeeNis = isFree ? 0 : clamp(Math.round(totalFeeInput ?? 0), 0, MAX_FEE);

  const { data, error } = await supabase.rpc("create_trip_for_driver", {
    _origin_geog: originGeog,
    _destination_geog: destinationGeog,
    _origin_address: originAddress,
    _destination_address: destinationAddress,
    _route_polyline: routePolyline,
    _departure_time: departureDate.toISOString(),
    _available_seats: totalSeats,
    _total_fee_nis: totalFeeNis,
    _is_women_only: womenOnly,
  });

  if (error) {
    const message =
      error.message === "not_authenticated"
        ? "יש להתחבר לפני פרסום נסיעה."
        : error.message === "not_driver"
          ? "רק נהגים רשאים לפרסם נסיעות."
          : error.message === "only_female_drivers_for_women_only"
            ? "רק נהגות יכולות לפרסם נסיעה לנשים בלבד."
            : error.message === "passenger_has_active_trip"
              ? "לא ניתן לפרסם נסיעה כשיש לך נסיעה פעילה כנוסע/ת."
              : (error.message ?? "שמירת הנסיעה נכשלה, נסו שוב מאוחר יותר.");
    return {
      success: false,
      error: message,
    };
  }

  return {
    success: true,
    error: null,
    tripId: data ?? undefined,
  };
}
