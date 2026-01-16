import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import Label from "@/components/ui/label/Label";
import type { PlacePrediction } from "./usePlaceAutocomplete";

export type TripWaypoint = {
  lat: number;
  lng: number;
  label?: string;
};

export type TripRouteSnapshot = {
  origin?: TripWaypoint;
  destination?: TripWaypoint;
  polyline?: string;
  distanceText?: string;
  durationText?: string;
  departureTimeISO?: string;
  seats?: number;
  fee?: number;
  womenOnly?: boolean;
};

export const tripInputClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200";

type FieldProps = {
  label: string;
  icon?: ReactNode;
  hint?: string;
  children: ReactNode;
};

export function TripField({ label, icon, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        {icon}
        {label}
      </Label>
      {children}
      {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

type HiddenCoordinatesProps = {
  prefix: "origin" | "destination";
  waypoint?: TripWaypoint;
};

export function HiddenCoordinateInputs({
  waypoint,
  prefix,
}: HiddenCoordinatesProps) {
  return (
    <>
      <input type="hidden" name={`${prefix}Lat`} value={waypoint?.lat ?? ""} />
      <input type="hidden" name={`${prefix}Lng`} value={waypoint?.lng ?? ""} />
    </>
  );
}

type BannerProps = {
  tone: "warning" | "error";
  children: ReactNode;
};

const toneStyles: Record<BannerProps["tone"], string> = {
  warning: "bg-amber-50 text-amber-700",
  error: "bg-rose-50 text-rose-600",
};

export function TripBanner({ tone, children }: BannerProps) {
  return (
    <p
      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${toneStyles[tone]}`}
    >
      {children}
    </p>
  );
}

type StatCardProps = {
  title: string;
  value: string;
  icon?: ReactNode;
};

export function TripStatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="text-lg font-semibold text-slate-900">{value}</p>
      </div>
      {icon ? <div className="text-blue-600">{icon}</div> : null}
    </div>
  );
}

type TripSubmitButtonProps = {
  disabled?: boolean;
  label?: string;
};

export function TripSubmitButton({
  disabled = false,
  label = "פרסום הנסיעה",
}: TripSubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      className="w-full bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
      disabled={pending || disabled}
    >
      {pending ? "שומרים..." : label}
    </Button>
  );
}

export function TripAutocompleteList({
  predictions,
  onSelect,
}: {
  predictions: PlacePrediction[];
  onSelect: (placeId: string) => void;
}) {
  if (predictions.length === 0) return null;

  return (
    <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-100 bg-white py-1 shadow-xl ring-1 ring-slate-200">
      {predictions.map((p) => (
        <li
          key={p.placeId}
          onMouseDown={(e) => {
            // Prevent input blur before click registers
            e.preventDefault();
          }}
          onClick={() => onSelect(p.placeId)}
          className="cursor-pointer px-4 py-2 text-right hover:bg-slate-50"
        >
          <div className="text-sm font-medium text-slate-900">{p.mainText}</div>
          <div className="text-xs text-slate-500">{p.secondaryText}</div>
        </li>
      ))}
    </ul>
  );
}
