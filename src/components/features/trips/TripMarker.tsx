import { OverlayView } from "@react-google-maps/api";
import {
  Avatar,
  AvatarImage,
} from "@/components/ui/avatar/Avatar";
import type { TripWithDriver } from "./useAvailableTrips";

type TripMarkerProps = {
  trip: TripWithDriver;
  onClick?: () => void;
};

export function TripMarker({ trip, onClick }: TripMarkerProps) {
  // Use first letter of name as fallback
  const initials = trip.driverName
    ? trip.driverName.charAt(0).toUpperCase()
    : "?";

  return (
    <OverlayView
      position={trip.origin}
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
    >
      <div
        className="relative -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
        onClick={onClick}
        role="button"
        aria-label={`Trip by ${trip.driverName}`}
      >
        {/* Avatar Container */}
        <div className="relative rounded-full p-0.5 shadow-md transition-transform duration-200 group-hover:scale-110">
          <Avatar
            className={`h-10 w-10 border-2 shadow-sm bg-slate-100 ${
              trip.isWomenOnly ? "border-pink-500" : "border-white"
            }`}
          >
            <AvatarImage
              src={trip.driverAvatarUrl ?? undefined}
              alt={trip.driverName ?? "Driver"}
            />
          </Avatar>
        </div>

        {/* Tooltip */}
        <div className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900/90 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 pointer-events-none backdrop-blur-sm">
          {trip.driverName}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/90" />
        </div>
      </div>
    </OverlayView>
  );
}
