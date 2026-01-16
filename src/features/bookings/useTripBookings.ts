import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type BookingRequest = {
  id: string;
  passengerId: string;
  passengerName: string;
  passengerAvatarUrl: string | null;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
};

async function fetchBookingRequests(tripId: string) {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id,
      passenger_id,
      status,
      created_at,
      profiles!bookings_passenger_id_fkey (
        first_name,
        last_name,
        avatar_url
      )
    `)
    .eq("trip_id", tripId)
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) throw error;

  return data.map((b: any) => ({
    id: b.id,
    passengerId: b.passenger_id,
    passengerName: `${b.profiles?.first_name || ""} ${b.profiles?.last_name || ""}`.trim() || "נוסע",
    passengerAvatarUrl: b.profiles?.avatar_url,
    status: b.status,
    createdAt: b.created_at,
  }));
}

async function fetchMyBooking(tripId: string, userId: string) {
    const { data, error } = await supabase
        .from("bookings")
        .select("id, status")
        .eq("trip_id", tripId)
        .eq("passenger_id", userId)
        .maybeSingle();

    if (error) throw error;
    return data;
}

export function useTripBookings(tripId: string, isDriver: boolean, currentUserId?: string) {
  // For Driver: Fetch pending requests
  const { data: requests, isLoading: isLoadingRequests, refetch: refetchRequests } = useQuery({
    queryKey: ["booking-requests", tripId],
    queryFn: () => fetchBookingRequests(tripId),
    enabled: isDriver && !!tripId,
  });

  // For Passenger: Fetch my booking status
  const { data: myBooking, isLoading: isLoadingMyBooking, refetch: refetchMyBooking } = useQuery({
    queryKey: ["my-booking", tripId, currentUserId],
    queryFn: () => fetchMyBooking(tripId, currentUserId!),
    enabled: !isDriver && !!tripId && !!currentUserId,
  });

  return {
    requests: requests || [],
    myBooking: myBooking || null,
    isLoading: isLoadingRequests || isLoadingMyBooking,
    refetchRequests,
    refetchMyBooking
  };
}
