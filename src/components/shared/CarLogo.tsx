import React from "react";

type CarLogoProps = {
  className?: string;
};

const CarLogo = ({ className = "" }: CarLogoProps) => (
  <div
    className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 ${className}`}
  >
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      role="img"
      aria-label="Car icon"
    >
      <path
        fill="currentColor"
        d="M5 11h14l-1.5-4.5A2 2 0 0 0 15.6 5H8.4a2 2 0 0 0-1.9 1.5zM3 12.5v4.75A1.75 1.75 0 0 0 4.75 19h.5A1.75 1.75 0 0 0 7 17.25V17h10v.25A1.75 1.75 0 0 0 18.75 19h.5A1.75 1.75 0 0 0 21 17.25V12.5a1.5 1.5 0 0 0-1.5-1.5h-15A1.5 1.5 0 0 0 3 12.5m3 1.25A1.25 1.25 0 1 1 4.75 15 1.25 1.25 0 0 1 6 13.75m12 0A1.25 1.25 0 1 1 16.75 15 1.25 1.25 0 0 1 18 13.75"
      />
    </svg>
  </div>
);

export default CarLogo;
