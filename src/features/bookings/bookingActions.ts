import { supabase } from "@/lib/supabase";

type BookingStatus = "confirmed" | "cancelled" | "rejected";

function mapRpcError(message: string) {
  switch (message) {
    case "not_authenticated":
      return "יש להתחבר כדי לבצע פעולה זו.";
    case "trip_not_available":
      return "הנסיעה אינה זמינה.";
    case "cannot_book_own_trip":
      return "לא ניתן להירשם לנסיעה שפרסמת.";
    case "driver_has_active_trip":
      return "נהג עם נסיעה פעילה לא יכול להירשם כנוסע.";
    case "already_booked":
      return "כבר הזמנת מקום לנסיעה זו.";
    case "no_capacity":
      return "לא נותרו מקומות פנויים.";
    case "unauthorized":
    case "unauthorized_or_not_found":
      return "אין לך הרשאה לביצוע פעולה זו.";
    case "booking_not_found":
      return "ההזמנה לא נמצאה או בוטלה.";
    case "missing_avatar":
    case "avatar_missing":
    case "avatar_required":
      return "יש להעלות תמונת פרופיל לפני הצטרפות או הזמנת נסיעה.";
    default:
      return message || "אירעה שגיאה, נסה שוב.";
  }
}

export async function bookTrip(tripId: string) {
  const { error } = await supabase.rpc("request_trip_booking", {
    _trip_id: tripId,
  });

  if (error) {
    throw new Error(mapRpcError(error.message));
  }

  return true;
}

export async function updateBookingStatus(
  bookingId: string,
  tripId: string,
  newStatus: BookingStatus,
) {
  const { error } = await supabase.rpc("driver_update_booking_status", {
    _booking_id: bookingId,
    _trip_id: tripId,
    _new_status: newStatus,
  });

  if (error) {
    throw new Error(mapRpcError(error.message));
  }

  return true;
}

export async function cancelBooking(tripId: string) {
  const { error } = await supabase.rpc("cancel_my_booking", {
    _trip_id: tripId,
  });

  if (error) {
    throw new Error(mapRpcError(error.message));
  }

  return true;
}
