import { supabase } from "@/lib/supabase";

export type TripPayment = {
  id: string;
  tripId: string;
  passengerId: string;
  markedBy: string;
  paidAt: string;
  createdAt: string;
};

type TripPaymentRow = {
  id: string;
  trip_id: string;
  passenger_id: string;
  marked_by: string;
  paid_at: string;
  created_at: string;
};

export type TripPaymentMap = Record<string, TripPayment>;

const TABLE = "trip_payments";

function mapRow(row: TripPaymentRow): TripPayment {
  return {
    id: row.id,
    tripId: row.trip_id,
    passengerId: row.passenger_id,
    markedBy: row.marked_by,
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

export function mapPaymentsToRecord(payments: TripPayment[]): TripPaymentMap {
  return payments.reduce<TripPaymentMap>((acc, payment) => {
    acc[payment.passengerId] = payment;
    return acc;
  }, {});
}

async function requireCurrentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    throw new Error("הפעולה דורשת התחברות עם חשבון תקף.");
  }

  return user.id;
}

export async function fetchTripPayments(tripId: string): Promise<TripPayment[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("trip_id", tripId);

  if (error) {
    throw new Error(error.message || "נכשלה טעינת הסטטוס הכספי.");
  }

  return (data ?? []).map(mapRow);
}

export async function markPassengerPayment(
  tripId: string,
  passengerId: string,
): Promise<TripPayment> {
  const userId = await requireCurrentUserId();

  const { data, error } = await supabase
    .from(TABLE)
    .upsert(
      {
        trip_id: tripId,
        passenger_id: passengerId,
        marked_by: userId,
      },
      { onConflict: "trip_id,passenger_id" },
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "לא ניתן היה לסמן את התשלום.");
  }

  return mapRow(data);
}

export async function unmarkPassengerPayment(
  tripId: string,
  passengerId: string,
): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .match({ trip_id: tripId, passenger_id: passengerId });

  if (error) {
    throw new Error(error.message || "לא ניתן היה להסיר את סימון התשלום.");
  }
}

export async function togglePassengerPayment(
  tripId: string,
  passengerId: string,
  shouldMark: boolean,
): Promise<TripPayment | null> {
  if (shouldMark) {
    return markPassengerPayment(tripId, passengerId);
  }

  await unmarkPassengerPayment(tripId, passengerId);
  return null;
}
