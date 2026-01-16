import { useRef, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import {
  GoogleMap,
  useJsApiLoader,
  DirectionsRenderer,
  Marker,
  type Libraries,
} from "@react-google-maps/api";
import { DriverTripLauncher } from "@/components/features/trips/DriverTripLauncher";
import type { TripRouteSnapshot } from "@/components/features/trips/TripPublishFormParts";
import { useDriverStatus } from "@/features/profile/useDriverStatus";
import { SidebarDrawer } from "@/components/ui/SidebarDrawer";
import {
  useAvailableTrips,
  fetchTripById,
} from "@/components/features/trips/useAvailableTrips";
import { TripMarker } from "@/components/features/trips/TripMarker";
import { TripDetailsDrawer } from "@/components/features/trips/TripDetailsDrawer";
import { RelevantTripsDrawer } from "@/components/features/trips/RelevantTripsDrawer";
import type { TripWithDriver } from "@/components/features/trips/useAvailableTrips";
import { usePinkMode } from "@/features/pink-mode/PinkModeContext";

const containerStyle = {
  width: "100vw",
  height: "100vh",
};

const flatMapStyle = [
  {
    featureType: "all",
    elementType: "geometry",
    stylers: [{ color: "#f5f5f5" }],
  },
  {
    featureType: "all",
    elementType: "labels.text.fill",
    stylers: [{ color: "#888888" }],
  },
  {
    featureType: "all",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#e0e0e0" }],
  },
  {
    featureType: "poi",
    elementType: "labels.icon",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#cccccc" }],
  },
  {
    featureType: "road",
    elementType: "labels.icon",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#e0e0e0" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#b3d1ff" }],
  },
];

const center = {
  lat: 32.0853, // Tel Aviv default, can be changed dynamically
  lng: 34.7818,
};

const toWktLinestring = (points?: google.maps.LatLng[] | null) => {
  if (!points || points.length === 0) return undefined;
  const coordinates = points
    .map((point) => `${point.lng().toFixed(6)} ${point.lat().toFixed(6)}`)
    .join(", ");
  return `SRID=4326;LINESTRING(${coordinates})`;
};

const routeToWkt = (route?: google.maps.DirectionsRoute) => {
  if (!route) return undefined;
  return toWktLinestring(route.overview_path);
};

const libraries: Libraries = ["places"];

const HomePage = () => {
  // Memoize the loader options to ensure stable reference
  const loaderOptions = useMemo(
    () => ({
      id: "google-map-script",
      googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
      libraries: libraries,
      language: "he",
      region: "IL",
    }),
    [],
  );
  const { isLoaded } = useJsApiLoader(loaderOptions);
  const { isDriver, hasActiveTrip, activeTripId, userId } = useDriverStatus();
  const { data: availableTrips } = useAvailableTrips();
  const { isPinkMode } = usePinkMode();

  const filteredTrips = isPinkMode
    ? availableTrips?.filter((trip) => trip.isWomenOnly)
    : availableTrips;

  const [selectedTrip, setSelectedTrip] = useState<TripWithDriver | null>(null);
  const [isRelevantDrawerOpen, setIsRelevantDrawerOpen] = useState(false);
  const [hasManuallyClosedDrawer, setHasManuallyClosedDrawer] = useState(false);

  // State for autocomplete
  const [departurePredictions, setDeparturePredictions] = useState<
    google.maps.places.AutocompletePrediction[]
  >([]);
  const [arrivalPredictions, setArrivalPredictions] = useState<
    google.maps.places.AutocompletePrediction[]
  >([]);
  const autocompleteService =
    useRef<google.maps.places.AutocompleteService | null>(null);
  const [departureSessionToken, setDepartureSessionToken] =
    useState<google.maps.places.AutocompleteSessionToken | null>(null);
  const [arrivalSessionToken, setArrivalSessionToken] =
    useState<google.maps.places.AutocompleteSessionToken | null>(null);
  const departureInputRef = useRef<HTMLInputElement>(null);
  const arrivalInputRef = useRef<HTMLInputElement>(null);
  const [departureFocused, setDepartureFocused] = useState(false);
  const [arrivalFocused, setArrivalFocused] = useState(false);

  // Directions state
  const [directions, setDirections] =
    useState<google.maps.DirectionsResult | null>(null);
  const [tripDirections, setTripDirections] =
    useState<google.maps.DirectionsResult | null>(null);

  // Use URL search params for state
  const [searchParams, setSearchParams] = useSearchParams();
  const departureValue = searchParams.get("departure") || "";
  const arrivalValue = searchParams.get("arrival") || "";

  // Local state for typing before selection
  const [departureInput, setDepartureInput] = useState(departureValue);
  const [arrivalInput, setArrivalInput] = useState(arrivalValue);

  const routeSnapshot = useMemo<TripRouteSnapshot | undefined>(() => {
    if (!directions) return undefined;
    const firstRoute = directions.routes?.[0];
    const firstLeg = firstRoute?.legs?.[0];
    if (!firstRoute || !firstLeg) return undefined;
    const startLocation = firstLeg.start_location;
    const endLocation = firstLeg.end_location;
    if (!startLocation || !endLocation) return undefined;
    const polylineWkt = routeToWkt(firstRoute);
    const departureTimeISO =
      firstLeg?.departure_time?.value != null
        ? firstLeg.departure_time.value.toISOString()
        : (() => {
            const now = new Date();
            const minutes = now.getMinutes();
            const padding = 30 - (minutes % 30);
            now.setMinutes(minutes + padding, 0, 0);
            return now.toISOString();
          })();
    const distanceText = firstLeg.distance?.text;
    const durationText = firstLeg.duration?.text;

    return {
      origin: {
        lat: startLocation.lat(),
        lng: startLocation.lng(),
        label:
          departureValue ||
          departureInput ||
          firstLeg.start_address ||
          undefined,
      },
      destination: {
        lat: endLocation.lat(),
        lng: endLocation.lng(),
        label:
          arrivalValue || arrivalInput || firstLeg.end_address || undefined,
      },
      polyline: polylineWkt,
      distanceText,
      durationText,
      departureTimeISO,
      seats: 4,
      fee: 20,
    };
  }, [directions, departureValue, departureInput, arrivalValue, arrivalInput]);

  useEffect(() => {
    setDepartureInput(departureValue);
  }, [departureValue]);
  useEffect(() => {
    setArrivalInput(arrivalValue);
  }, [arrivalValue]);

  useEffect(() => {
    if (isLoaded && !autocompleteService.current) {
      autocompleteService.current =
        new window.google.maps.places.AutocompleteService();
    }
  }, [isLoaded]);

  // Fetch predictions for departure
  useEffect(() => {
    if (autocompleteService.current && departureInput.length > 1) {
      if (!departureSessionToken) {
        setDepartureSessionToken(
          new window.google.maps.places.AutocompleteSessionToken(),
        );
        return;
      }
      autocompleteService.current.getPlacePredictions(
        {
          input: departureInput,
          componentRestrictions: { country: "il" },
          sessionToken: departureSessionToken,
        },
        (predictions) => setDeparturePredictions(predictions || []),
      );
    } else {
      setDeparturePredictions([]);
      setDepartureSessionToken(null);
    }
  }, [departureInput, departureSessionToken]);

  // Fetch predictions for arrival
  useEffect(() => {
    if (autocompleteService.current && arrivalInput.length > 1) {
      if (!arrivalSessionToken) {
        setArrivalSessionToken(
          new window.google.maps.places.AutocompleteSessionToken(),
        );
        return;
      }
      autocompleteService.current.getPlacePredictions(
        {
          input: arrivalInput,
          componentRestrictions: { country: "il" },
          sessionToken: arrivalSessionToken,
        },
        (predictions) => setArrivalPredictions(predictions || []),
      );
    } else {
      setArrivalPredictions([]);
      setArrivalSessionToken(null);
    }
  }, [arrivalInput, arrivalSessionToken]);

  // Effect to fetch and display directions when both points are set
  useEffect(() => {
    if (!isLoaded) return;
    if (!departureValue || !arrivalValue) {
      setDirections(null);
      return;
    }

    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: departureValue,
        destination: arrivalValue,
        travelMode: window.google.maps.TravelMode.DRIVING,
        region: "IL",
      },
      (result, status) => {
        if (status === "OK" && result) {
          setDirections(result);
        } else {
          setDirections(null);
        }
      },
    );
  }, [isLoaded, departureValue, arrivalValue]);

  // Fetch directions for selected trip
  useEffect(() => {
    if (!isLoaded || !selectedTrip || !selectedTrip.destination) {
      setTripDirections(null);
      return;
    }

    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: selectedTrip.origin,
        destination: selectedTrip.destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
        region: "IL",
      },
      (result, status) => {
        if (status === "OK" && result) {
          setTripDirections(result);
        } else {
          console.error("Directions request failed due to " + status);
          setTripDirections(null);
        }
      },
    );
  }, [isLoaded, selectedTrip]);

  const activeDirections = selectedTrip ? tripDirections : directions;

  useEffect(() => {
    const hasTrips = (filteredTrips?.length ?? 0) > 0;
    if (!directions || !hasTrips) {
      setIsRelevantDrawerOpen(false);
      setHasManuallyClosedDrawer(false);
      return;
    }
    if (!hasManuallyClosedDrawer) {
      setIsRelevantDrawerOpen(true);
    }
  }, [directions, filteredTrips, hasManuallyClosedDrawer]);

  const handleShowActiveTrip = async () => {
    if (!activeTripId) return;
    try {
      const trip = await fetchTripById(activeTripId);
      if (trip) {
        setSelectedTrip(trip);
      }
    } catch (error) {
      console.error("Failed to fetch active trip", error);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative w-full h-screen overflow-hidden bg-slate-50"
    >
      {/* Modern, clean, stacked autocomplete container */}
      <div className="absolute top-18 sm:top-4 left-1/2 -translate-x-1/2 z-20 w-[95vw] max-w-md">
        <div className="bg-white rounded-2xl shadow-xl px-4 py-3 flex flex-col gap-2 items-stretch border border-slate-100">
          {/* Departure */}
          <div className="relative">
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-500 pointer-events-none"></span>
            <input
              ref={departureInputRef}
              type="text"
              className="w-full h-12 rounded-xl pr-8 pl-4 text-base border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 transition"
              placeholder="מוצא"
              value={departureInput}
              onChange={(e) => setDepartureInput(e.target.value)}
              autoComplete="off"
              style={{ minHeight: 44 }}
              onFocus={() => setDepartureFocused(true)}
              onBlur={() => setDepartureFocused(false)}
            />
            {departureFocused && departurePredictions.length > 0 && (
              <ul className="absolute w-full bg-white border border-slate-200 rounded-b-xl shadow-lg max-h-56 overflow-y-auto z-30 top-full right-0">
                {departurePredictions.map((pred) => (
                  <li
                    key={pred.place_id}
                    className="px-4 py-2 cursor-pointer hover:bg-blue-50 active:bg-blue-100"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSearchParams((prev) => {
                        const params = new URLSearchParams(prev);
                        params.set("departure", pred.description);
                        return params;
                      });
                      setDeparturePredictions([]);
                      setDepartureSessionToken(null);
                      departureInputRef.current?.blur();
                    }}
                  >
                    {pred.description}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* Arrival */}
          <div className="relative">
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-rose-500 pointer-events-none"></span>
            <input
              ref={arrivalInputRef}
              type="text"
              className="w-full h-12 rounded-xl pr-8 pl-4 text-base border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 transition"
              placeholder="יעד"
              value={arrivalInput}
              onChange={(e) => setArrivalInput(e.target.value)}
              autoComplete="off"
              style={{ minHeight: 44 }}
              onFocus={() => setArrivalFocused(true)}
              onBlur={() => setArrivalFocused(false)}
            />
            {arrivalFocused && arrivalPredictions.length > 0 && (
              <ul className="absolute w-full bg-white border border-slate-200 rounded-b-xl shadow-lg max-h-56 overflow-y-auto z-30 top-full right-0">
                {arrivalPredictions.map((pred) => (
                  <li
                    key={pred.place_id}
                    className="px-4 py-2 cursor-pointer hover:bg-blue-50 active:bg-blue-100"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSearchParams((prev) => {
                        const params = new URLSearchParams(prev);
                        params.set("arrival", pred.description);
                        return params;
                      });
                      setArrivalPredictions([]);
                      setArrivalSessionToken(null);
                      arrivalInputRef.current?.blur();
                    }}
                  >
                    {pred.description}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      {/* Sidebar/Drawer overlays the map */}
      <SidebarDrawer />
      {/* Map is always visible, fills the screen */}
      {isLoaded && (
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={12}
          options={{
            fullscreenControl: false,
            streetViewControl: false,
            mapTypeControl: false,
            gestureHandling: "greedy",
            clickableIcons: false,
            disableDefaultUI: true,
            styles: flatMapStyle,
          }}
        >
          {filteredTrips?.map((trip) => (
            <TripMarker
              key={trip.id}
              trip={trip}
              onClick={() => setSelectedTrip(trip)}
            />
          ))}

          {activeDirections && (
            <>
              <DirectionsRenderer
                directions={activeDirections}
                options={{
                  suppressMarkers: true,
                  polylineOptions: {
                    strokeColor: selectedTrip ? "#8b5cf6" : "#0052FF",
                    strokeWeight: 5,
                    strokeOpacity: 0.7,
                  },
                }}
              />
              {/* Custom origin marker - Only for planning mode, as trips have TripMarker */}
              {!selectedTrip &&
                activeDirections.routes?.[0]?.legs?.[0]?.start_location && (
                  <Marker
                    position={activeDirections.routes[0].legs[0].start_location}
                    icon={{
                      path: "M8 4a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
                      fillColor: "#10B981",
                      fillOpacity: 0.7,
                      strokeWeight: 0,
                      scale: 2,
                      anchor: new window.google.maps.Point(4, 4),
                    }}
                    zIndex={100}
                  />
                )}
              {/* Custom destination marker */}
              {activeDirections.routes?.[0]?.legs?.[0]?.end_location && (
                <Marker
                  position={activeDirections.routes[0].legs[0].end_location}
                  icon={{
                    path: "M8 4a 4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
                    fillColor: "#F43F5E",
                    fillOpacity: 0.7,
                    strokeWeight: 0,
                    scale: 2,
                    anchor: new window.google.maps.Point(4, 4),
                  }}
                  zIndex={100}
                />
              )}
            </>
          )}
        </GoogleMap>
      )}
      <RelevantTripsDrawer
        isOpen={isRelevantDrawerOpen}
        onClose={() => {
          setIsRelevantDrawerOpen(false);
          setHasManuallyClosedDrawer(true);
        }}
        trips={filteredTrips ?? []}
        userDirections={directions}
        onSelectTrip={(trip) => {
          setSelectedTrip(trip);
          setIsRelevantDrawerOpen(false);
        }}
      />
      {directions && (filteredTrips?.length ?? 0) > 0 && (
        <button
          type="button"
          aria-label="הצג נסיעות רלוונטיות"
          className="fixed bottom-28 left-1/2 z-30 -translate-x-1/2 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 active:scale-95"
          onClick={() => {
            setHasManuallyClosedDrawer(false);
            setIsRelevantDrawerOpen(true);
          }}
          style={{ minHeight: 44 }}
        >
          נסיעות רלוונטיות
        </button>
      )}
      <DriverTripLauncher
        isDriver={isDriver}
        hasActiveTrip={hasActiveTrip}
        routeSnapshot={routeSnapshot}
        onShowActiveTrip={handleShowActiveTrip}
      />
      <TripDetailsDrawer
        trip={selectedTrip}
        isOpen={!!selectedTrip}
        onClose={() => setSelectedTrip(null)}
        currentUserId={userId}
        hasActiveTrip={hasActiveTrip}
      />
    </div>
  );
};

export default HomePage;
