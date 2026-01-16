import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";
import { parseEWKB } from "@/lib/utils";

export type TripPassenger = {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  phoneNumber: string | null;
  hasPaid: boolean;
  paymentId: string | null;
  paidAt: string | null;
  markedBy: string | null;
};

export type TripWithDriver = {
  id: string;
  driverId: string;
  driverName: string | null;
  driverAvatarUrl: string | null;
  driverRating: number | null;
  driverPhoneNumber: string | null;
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number } | null;
  originAddress: string | null;
  destinationAddress: string | null;
  routePolyline?: string | null;
  departureTime: string;
  fee: number;
  seatsRemaining: number;
  isWomenOnly: boolean;
  passengers: TripPassenger[];
};

type TripProfileRow = {
  id?: string;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  rating?: number | null;
  phone_number?: string | null;
};

type TripBookingRow = {
  status?: string | null;
  profiles?: TripProfileRow | null;
};

type TripPaymentRow = {
  id: string;
  passenger_id: string;
  marked_by: string;
  paid_at: string;
  created_at: string;
};

type TripRow = {
  id: string;
  driver_id: string;
  origin_geog: string;
  destination_geog?: string | null;
  origin_address?: string | null;
  destination_address?: string | null;
  route_polyline?: string | null;
  departure_time: string;
  total_fee_nis?: number | null;
  available_seats?: number | null;
  is_women_only?: boolean | null;
  profiles?: TripProfileRow | null;
  bookings?: TripBookingRow[] | null;
  trip_payments?: TripPaymentRow[] | null;
};

const AVAILABLE_TRIPS_QUERY_KEY = ["available-trips"] as const;

function mapTripData(trip: TripRow): TripWithDriver | null {
  const origin = parseEWKB(trip.origin_geog);
  const destination = trip.destination_geog
    ? parseEWKB(trip.destination_geog)
    : null;

  if (!origin) return null;

  const firstName = trip.profiles?.first_name ?? "";
  const lastName = trip.profiles?.last_name ?? "";
  const fullName = `${firstName} ${lastName}`.trim() || "נהג לא ידוע";

  const paymentMap = (trip.trip_payments ?? []).reduce<
    Record<string, TripPaymentRow>
  >((acc, payment) => {
    if (payment?.passenger_id) {
      acc[payment.passenger_id] = payment;
    }
    return acc;
  }, {});

  const passengers: TripPassenger[] = (trip.bookings ?? [])
    .filter((booking) => booking?.status === "confirmed" && booking.profiles)
    .map((booking) => {
      const passengerId = booking.profiles?.id ?? "";
      const payment = passengerId ? paymentMap[passengerId] : undefined;

      return {
        id: passengerId,
        fullName:
          `${booking.profiles?.first_name ?? ""} ${booking.profiles?.last_name ?? ""}`.trim() ||
          "נוסע",
        avatarUrl: booking.profiles?.avatar_url ?? null,
        phoneNumber: booking.profiles?.phone_number ?? null,
        hasPaid: Boolean(payment),
        paymentId: payment?.id ?? null,
        paidAt: payment?.paid_at ?? null,
        markedBy: payment?.marked_by ?? null,
      };
    })
    .filter((p) => p.id);

  const availableSeats = trip.available_seats ?? 0;
  const seatsRemaining = Math.max(0, availableSeats - passengers.length);

  return {
    id: trip.id,
    driverId: trip.driver_id,
    driverName: fullName || null,
    driverAvatarUrl: trip.profiles?.avatar_url ?? null,
    driverRating: trip.profiles?.rating ?? null,
    driverPhoneNumber: trip.profiles?.phone_number ?? null,
    origin,
    destination,
    originAddress: trip.origin_address ?? null,
    destinationAddress: trip.destination_address ?? null,
    routePolyline: trip.route_polyline ?? null,
    departureTime: trip.departure_time,
    fee: trip.total_fee_nis ?? 0,
    seatsRemaining,
    isWomenOnly: trip.is_women_only ?? false,
    passengers,
  };
}

export async function fetchTripById(
  tripId: string,
): Promise<TripWithDriver | null> {
  const { data, error } = await supabase
    .from("trips")
    .select(
      `
      id,
      driver_id,
      origin_geog,
      destination_geog,
      origin_address,
      destination_address,
      route_polyline,
      departure_time,
      total_fee_nis,
      available_seats,
      is_women_only,
      profiles (
        id,
        first_name,
        last_name,
        avatar_url,
        rating,
        phone_number
      ),
      bookings (
        status,
        profiles!bookings_passenger_id_fkey (
          id,
          first_name,
          last_name,
          avatar_url,
          phone_number
        )
      ),
      trip_payments (
        id,
        passenger_id,
        marked_by,
        paid_at,
        created_at
      )
    `,
    )
    .eq("id", tripId)
    .single();

  if (error) {
    console.error("Error fetching trip:", error);
    return null;
  }

  return data ? mapTripData(data as TripRow) : null;
}

async function fetchAvailableTrips(): Promise<TripWithDriver[]> {
  const now = new Date().toISOString();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isFemale = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("gender")
      .eq("id", user.id)
      .single();
    isFemale = profile?.gender === "female";
  }

  const { data, error } = await supabase
    .from("trips")
    .select(
      `
      id,
      driver_id,
      origin_geog,
      destination_geog,
      origin_address,
      destination_address,
      route_polyline,
      departure_time,
      total_fee_nis,
      available_seats,
      is_women_only,
      profiles (
        id,
        first_name,
        last_name,
        avatar_url,
        rating,
        phone_number
      ),
      bookings (
        status,
        profiles!bookings_passenger_id_fkey (
          id,
          first_name,
          last_name,
          avatar_url,
          phone_number
        )
      ),
      trip_payments (
        id,
        passenger_id,
        marked_by,
        paid_at,
        created_at
      )
    `,
    )
    .eq("status", "active")
    .gt("departure_time", now)
    .order("departure_time", { ascending: true });

  if (error) {
    console.error("Error fetching trips:", error);
    throw new Error(error.message);
  }

  return (
    (data as TripRow[] | null | undefined)
      ?.filter((trip) => (isFemale ? true : !trip.is_women_only))
      .map(mapTripData)
      .filter((trip): trip is TripWithDriver => Boolean(trip)) ?? []
  );
}

export function useAvailableTrips() {
  return useQuery({
    queryKey: AVAILABLE_TRIPS_QUERY_KEY,
    queryFn: fetchAvailableTrips,
    staleTime: 1000 * 60, // 1 minute on mobile
  });
}
