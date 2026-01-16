import { useEffect, useRef, useState, useCallback } from "react";

export type PlaceSelection = {
  label: string;
  lat: number;
  lng: number;
  placeId?: string;
  formattedAddress?: string;
  rawPlace?: google.maps.places.PlaceResult;
};

export type PlacePrediction = {
  description: string;
  placeId: string;
  mainText: string;
  secondaryText: string;
};

type UsePlaceAutocompleteOptions = {
  country?: string;
};

/**
 * Manages Google Places Autocomplete predictions manually using the AutocompleteService
 * and PlacesService (for details), utilizing Session Tokens for billing optimization.
 */
export function usePlaceAutocomplete({
  country = "il",
}: UsePlaceAutocompleteOptions = {}) {
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [sessionToken, setSessionToken] =
    useState<google.maps.places.AutocompleteSessionToken | null>(null);

  const autocompleteService =
    useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);

  // Initialize services and session token
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !(window as any).google?.maps?.places
    ) {
      return;
    }

    autocompleteService.current = new google.maps.places.AutocompleteService();
    // PlacesService requires a container, but we can use a dummy div
    placesService.current = new google.maps.places.PlacesService(
      document.createElement("div"),
    );

    setSessionToken(new google.maps.places.AutocompleteSessionToken());
  }, []);

  const updatePredictions = useCallback(
    (input: string) => {
      if (!autocompleteService.current || !sessionToken || !input.trim()) {
        setPredictions([]);
        return;
      }

      autocompleteService.current.getPlacePredictions(
        {
          input,
          sessionToken,
          componentRestrictions: country ? { country } : undefined,
        },
        (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            setPredictions(
              results.map((place) => ({
                description: place.description,
                placeId: place.place_id,
                mainText: place.structured_formatting.main_text,
                secondaryText: place.structured_formatting.secondary_text,
              })),
            );
          } else {
            setPredictions([]);
          }
        },
      );
    },
    [sessionToken, country],
  );

  const selectPlace = useCallback(
    (placeId: string): Promise<PlaceSelection | null> => {
      return new Promise((resolve) => {
        if (!placesService.current || !sessionToken) {
          resolve(null);
          return;
        }

        const request: google.maps.places.PlaceDetailsRequest = {
          placeId,
          sessionToken,
          fields: [
            "geometry.location",
            "formatted_address",
            "name",
            "place_id",
          ],
        };

        placesService.current.getDetails(request, (place, status) => {
          if (
            status === google.maps.places.PlacesServiceStatus.OK &&
            place &&
            place.geometry?.location
          ) {
            // Session concluded. Generate new token.
            setSessionToken(new google.maps.places.AutocompleteSessionToken());
            setPredictions([]); // Clear predictions

            const selection: PlaceSelection = {
              label: place.formatted_address ?? place.name ?? "",
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
              placeId: place.place_id ?? placeId,
              formattedAddress: place.formatted_address,
              rawPlace: place,
            };
            resolve(selection);
          } else {
            resolve(null);
          }
        });
      });
    },
    [sessionToken],
  );

  const clearPredictions = useCallback(() => {
    setPredictions([]);
  }, []);

  return { predictions, updatePredictions, selectPlace, clearPredictions };
}
