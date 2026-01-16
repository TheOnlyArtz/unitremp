import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { TripRouteSnapshot, TripWaypoint } from "./TripPublishFormParts";
import {
  usePlaceAutocomplete,
  type PlaceSelection,
} from "./usePlaceAutocomplete";

type WaypointState = {
  label: string;
  lat: number | null;
  lng: number | null;
  placeId?: string;
};

const toWaypointState = (waypoint?: TripWaypoint): WaypointState => ({
  label: waypoint?.label ?? "",
  lat: waypoint?.lat ?? null,
  lng: waypoint?.lng ?? null,
});

const placeToState = (place: PlaceSelection): WaypointState => ({
  label: place.label,
  lat: place.lat,
  lng: place.lng,
  placeId: place.placeId,
});

export function useTripLocations(snapshot?: TripRouteSnapshot) {
  const [origin, setOrigin] = useState<WaypointState>(
    toWaypointState(snapshot?.origin),
  );
  const [destination, setDestination] = useState<WaypointState>(
    toWaypointState(snapshot?.destination),
  );

  const originInputRef = useRef<HTMLInputElement>(null);
  const destinationInputRef = useRef<HTMLInputElement>(null);

  const {
    predictions: originPredictions,
    updatePredictions: updateOriginPredictions,
    selectPlace: selectOriginPlace,
    clearPredictions: clearOriginPredictions,
  } = usePlaceAutocomplete();

  const {
    predictions: destinationPredictions,
    updatePredictions: updateDestinationPredictions,
    selectPlace: selectDestinationPlace,
    clearPredictions: clearDestinationPredictions,
  } = usePlaceAutocomplete();

  const resetFromSnapshot = useMemo(
    () => ({
      origin: toWaypointState(snapshot?.origin),
      destination: toWaypointState(snapshot?.destination),
    }),
    [snapshot?.origin, snapshot?.destination],
  );

  useEffect(() => {
    setOrigin(resetFromSnapshot.origin);
    setDestination(resetFromSnapshot.destination);
  }, [resetFromSnapshot.origin, resetFromSnapshot.destination]);

  const originDebounce = useRef<number | null>(null);
  const destinationDebounce = useRef<number | null>(null);

  const onOriginInput = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setOrigin({ label: val, lat: null, lng: null });

    if (originDebounce.current) clearTimeout(originDebounce.current);
    originDebounce.current = setTimeout(() => {
      updateOriginPredictions(val);
    }, 300);
  };

  const onDestinationInput = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDestination({ label: val, lat: null, lng: null });

    if (destinationDebounce.current) clearTimeout(destinationDebounce.current);
    destinationDebounce.current = setTimeout(() => {
      updateDestinationPredictions(val);
    }, 300);
  };

  const onOriginSelect = async (placeId: string) => {
    const place = await selectOriginPlace(placeId);
    if (place) {
      setOrigin(placeToState(place));
    }
  };

  const onDestinationSelect = async (placeId: string) => {
    const place = await selectDestinationPlace(placeId);
    if (place) {
      setDestination(placeToState(place));
    }
  };

  const hasRoute =
    origin.lat != null &&
    origin.lng != null &&
    destination.lat != null &&
    destination.lng != null;

  return {
    origin,
    destination,
    setOrigin,
    setDestination,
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
  };
}
