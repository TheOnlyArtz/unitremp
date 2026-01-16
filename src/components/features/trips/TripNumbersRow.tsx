import { Users, Wallet } from "lucide-react";
import { TripField, tripInputClass } from "./TripPublishFormParts";

type TripNumbersRowProps = {
  seats?: number;
  fee?: number;
  isFree?: boolean;
  onSeatsChange?: (value: number) => void;
  onFeeChange?: (value: number) => void;
};

export function TripNumbersRow({
  seats = 4,
  fee = 20,
  isFree = false,
  onSeatsChange,
  onFeeChange,
}: TripNumbersRowProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <TripField label="מספר מקומות" icon={<Users className="h-4 w-4" />}>
        <input
          type="number"
          name="totalSeats"
          className={tripInputClass}
          min={1}
          max={8}
          step={1}
          value={seats}
          onChange={(e) => onSeatsChange?.(Number(e.target.value))}
          required
        />
      </TripField>
      {!isFree && (
        <TripField label="עלות לנוסע (₪)" icon={<Wallet className="h-4 w-4" />}>
          <input
            type="number"
            name="totalFeeNIS"
            className={tripInputClass}
            min={0}
            max={120}
            step={1}
            value={fee}
            onChange={(e) => onFeeChange?.(Number(e.target.value))}
            required
          />
        </TripField>
      )}
    </div>
  );
}

export default TripNumbersRow;
