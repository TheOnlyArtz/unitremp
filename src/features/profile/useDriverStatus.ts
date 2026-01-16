import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type DriverStatusResult = {
  isDriver: boolean;
  hasActiveTrip: boolean;
  activeTripId?: string;
  activeTripRole?: "driver" | "passenger";
  userId?: string;
  gender?: string;
  isLoading: boolean;
  isError: boolean;
};

async function fetchDriverStatus() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("לא זוהתה התחברות פעילה.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("is_driver, gender")
    .eq("id", user.id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  // Check if user is a driver of an active trip
  const { data: driverTrip } = await supabase
    .from("trips")
    .select("id")
    .eq("driver_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  let activeTripId: string | undefined;
  let activeTripRole: "driver" | "passenger" | undefined;

  if (driverTrip) {
    activeTripId = driverTrip.id;
    activeTripRole = "driver";
  } else {
    // Check if user is a passenger in an confirmed active trip
    const { data: passengerBooking } = await supabase
      .from("bookings")
      .select("trip_id, trips!inner(status)")
      .eq("passenger_id", user.id)
      .eq("status", "confirmed")
      .eq("trips.status", "active")
      .maybeSingle();

    if (passengerBooking) {
      activeTripId = passengerBooking.trip_id;
      activeTripRole = "passenger";
    }
  }

  return {
    userId: user.id,
    isDriver: Boolean(data?.is_driver),
    gender: data?.gender,
    hasActiveTrip: !!activeTripId,
    activeTripId,
    activeTripRole,
  };
}

export function useDriverStatus(): DriverStatusResult {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["driver-status"],
    queryFn: fetchDriverStatus,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  return {
    userId: data?.userId,
    isDriver: data?.isDriver ?? false,
    gender: data?.gender,
    hasActiveTrip: data?.hasActiveTrip ?? false,
    activeTripId: data?.activeTripId,
    activeTripRole: data?.activeTripRole,
    isLoading,
    isError,
  };
}
