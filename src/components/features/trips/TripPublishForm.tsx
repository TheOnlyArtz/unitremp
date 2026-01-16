import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, MapPin } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox/Checkbox";
import {
  HiddenCoordinateInputs,
  TripBanner,
  TripField,
  type TripRouteSnapshot,
  TripSubmitButton,
  tripInputClass,
  TripAutocompleteList,
} from "./TripPublishFormParts";
import {
  createTripAction,
  type CreateTripActionResult,
} from "@/features/trips/createTripAction";
import { useTripLocations } from "./useTripLocations";
import TripNumbersRow from "./TripNumbersRow";
import { useDriverStatus } from "@/features/profile/useDriverStatus";

export default function TripPublishForm({
  snapshot,
  onSuccess,
  onSnapshotChange,
}: {
  snapshot?: TripRouteSnapshot;
  onSuccess?: (tripId?: string) => void;
  onSnapshotChange?: (next: TripRouteSnapshot) => void;
}) {
  const [womenOnly, setWomenOnly] = useState(snapshot?.womenOnly ?? false);
  const [seats, setSeats] = useState(snapshot?.seats ?? 4);
  const [fee, setFee] = useState(snapshot?.fee ?? 20);
  const [isFree, setIsFree] = useState(
    snapshot?.fee == null || snapshot?.fee === 0,
  );
  const [state, formAction] = useActionState<CreateTripActionResult, FormData>(
    createTripAction,
    { success: false, error: null },
  );

  const lastSnapshotKeyRef = useRef<string | null>(null);

  const {
    origin,
    destination,
    originInputRef,
    destinationInputRef,
    onOriginInput,
    onDestinationInput,
    hasRoute,
    originPredictions,
    destinationPredictions,
    onOriginSelect,
    onDestinationSelect,
    clearOriginPredictions,
    clearDestinationPredictions,
  } = useTripLocations(snapshot);

  const { gender } = useDriverStatus();
  const isFemale = gender === "female";

  const queryClient = useQueryClient();

  useEffect(() => {
    if (state.success) {
      queryClient.invalidateQueries({ queryKey: ["driver-status"] });
      queryClient.invalidateQueries({ queryKey: ["available-trips"] });
      queryClient.invalidateQueries({ queryKey: ["sidebar-user-data"] });
      onSuccess?.(state.tripId);
    }
    setWomenOnly(snapshot?.womenOnly ?? false);
    setSeats(snapshot?.seats ?? 4);
    setFee(snapshot?.fee ?? 20);
    setIsFree(snapshot?.fee == null || snapshot?.fee === 0);
  }, [
    state.success,
    state.tripId,
    onSuccess,
    snapshot?.womenOnly,
    snapshot?.seats,
    snapshot?.fee,
    queryClient,
  ]);

  const defaultDepartureValue = useMemo(
    () => (snapshot?.departureTimeISO ?? new Date().toISOString()).slice(0, 16),
    [snapshot?.departureTimeISO],
  );

  useEffect(() => {
    if (!onSnapshotChange) return;

    const safeSeats =
      Number.isFinite(seats) && seats > 0 ? Math.min(8, seats) : 4;
    const safeFee =
      isFree || !Number.isFinite(fee) ? 0 : Math.min(120, Math.max(0, fee));

    const payload: TripRouteSnapshot = {
      origin: {
        lat: origin.lat ?? undefined,
        lng: origin.lng ?? undefined,
        label: origin.label,
      },
      destination: {
        lat: destination.lat ?? undefined,
        lng: destination.lng ?? undefined,
        label: destination.label,
      },
      seats: safeSeats,
      fee: safeFee,
      distanceText: snapshot?.distanceText,
      durationText: snapshot?.durationText,
      polyline: snapshot?.polyline,
      departureTimeISO: snapshot?.departureTimeISO,
      womenOnly,
    };

    const payloadKey = JSON.stringify(payload);
    if (payloadKey === lastSnapshotKeyRef.current) return;
    lastSnapshotKeyRef.current = payloadKey;

    onSnapshotChange(payload);
  }, [
    onSnapshotChange,
    origin,
    destination,
    seats,
    fee,
    isFree,
    womenOnly,
    snapshot?.distanceText,
    snapshot?.durationText,
    snapshot?.polyline,
    snapshot?.departureTimeISO,
  ]);

  return (
    <form action={formAction} className="flex flex-col gap-5" dir="rtl">
      <TripField label="מוצא" icon={<MapPin className="h-4 w-4" />}>
        <div className="relative">
          <input
            ref={originInputRef}
            className={tripInputClass}
            name="originLabel"
            value={origin.label}
            placeholder="חפשו מוצא (קמפוס, עיר או כתובת מדויקת)"
            minLength={3}
            autoComplete="off"
            onChange={onOriginInput}
            onBlur={clearOriginPredictions}
            required
          />
          <TripAutocompleteList
            predictions={originPredictions}
            onSelect={onOriginSelect}
          />
        </div>
      </TripField>

      <TripField label="יעד" icon={<MapPin className="h-4 w-4" />}>
        <div className="relative">
          <input
            ref={destinationInputRef}
            className={tripInputClass}
            name="destinationLabel"
            value={destination.label}
            placeholder="חפשו יעד (קמפוס, עיר או כתובת מדויקת)"
            minLength={3}
            autoComplete="off"
            onChange={onDestinationInput}
            onBlur={clearDestinationPredictions}
            required
          />
          <TripAutocompleteList
            predictions={destinationPredictions}
            onSelect={onDestinationSelect}
          />
        </div>
      </TripField>

      <TripField label="שעת יציאה" icon={<CalendarClock className="h-4 w-4" />}>
        <input
          type="datetime-local"
          name="departureTime"
          className={tripInputClass}
          defaultValue={defaultDepartureValue}
          min={defaultDepartureValue}
          required
        />
      </TripField>

      <TripNumbersRow
        seats={seats}
        fee={fee}
        isFree={isFree}
        onSeatsChange={(value) => setSeats(Math.min(8, Math.max(1, value)))}
        onFeeChange={(value) =>
          setFee(Number.isFinite(value) ? Math.max(0, Math.min(120, value)) : 0)
        }
      />

      <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">נסיעה בחינם</p>
          <p className="text-xs text-slate-500">
            סמנו אם אינכם גובים תשלום מהנוסעים.
          </p>
        </div>
        <Checkbox
          id="free-ride"
          checked={isFree}
          onCheckedChange={(checked) => {
            const next = Boolean(checked);
            setIsFree(next);
            if (next) setFee(0);
          }}
        />
        <input type="hidden" name="isFree" value={String(isFree)} />
      </div>

      {isFemale && (
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              נסיעה לנשים בלבד
            </p>
            <p className="text-xs text-slate-500">הנסיעה תוצג רק לנוסעות.</p>
          </div>
          <Checkbox
            id="women-only"
            checked={womenOnly}
            onCheckedChange={(checked) => setWomenOnly(Boolean(checked))}
          />
          <input type="hidden" name="isWomenOnly" value={String(womenOnly)} />
        </div>
      )}

      {!hasRoute && (
        <TripBanner tone="warning">
          בחרו נקודות מוצא ויעד אוטומטיות כדי להבטיח קואורדינטות מדויקות.
        </TripBanner>
      )}

      {state.error && <TripBanner tone="error">{state.error}</TripBanner>}

      <HiddenCoordinateInputs
        waypoint={
          origin.lat != null && origin.lng != null
            ? { lat: origin.lat, lng: origin.lng }
            : undefined
        }
        prefix="origin"
      />
      <HiddenCoordinateInputs
        waypoint={
          destination.lat != null && destination.lng != null
            ? { lat: destination.lat, lng: destination.lng }
            : undefined
        }
        prefix="destination"
      />
      <input
        type="hidden"
        name="routePolyline"
        value={snapshot?.polyline ?? ""}
      />

      <TripSubmitButton disabled={!hasRoute} />
    </form>
  );
}
