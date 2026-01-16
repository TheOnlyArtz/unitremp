import { supabase } from "@/lib/supabase";

function mapRpcError(message: string) {
  switch (message) {
    case "not_authenticated":
      return "יש להתחבר כדי לבצע פעולה זו.";
    case "unauthorized_or_not_found":
      return "אין לך הרשאה לבטל את הנסיעה או שהנסיעה לא נמצאה.";
    default:
      return message || "לא ניתן לבטל את הנסיעה כעת, נסה שוב מאוחר יותר.";
  }
}

export async function cancelTrip(tripId: string) {
  const { error } = await supabase.rpc("driver_cancel_trip", {
    _trip_id: tripId,
  });

  if (error) {
    throw new Error(mapRpcError(error.message));
  }

  return true;
}
