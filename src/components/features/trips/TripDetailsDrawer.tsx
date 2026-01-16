import { Drawer } from "vaul";
import {
  Star,
  MapPin,
  CalendarClock,
  Armchair,
  Wallet,
  Trash2,
  Heart,
  Phone,
  MessageCircle,
  ArrowUpRight,
  Copy,
  LoaderCircle,
} from "lucide-react";
import { Avatar, AvatarImage } from "@/components/ui/avatar/Avatar";
import { AvatarPreviewSheet } from "@/components/shared/AvatarPreviewSheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator/Separator";
import type { TripWithDriver } from "./useAvailableTrips";
import { cancelTrip } from "@/features/trips/cancelTrip";
import {
  bookTrip,
  updateBookingStatus,
  cancelBooking,
} from "@/features/bookings/bookingActions";
import { useTripBookings } from "@/features/bookings/useTripBookings";
import { togglePassengerPayment } from "@/features/payments/tripPayments";
import type React from "react";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/components/ui/toast";
import { Check, X } from "lucide-react";

type TripDetailsDrawerProps = {
  trip: TripWithDriver | null;
  isOpen: boolean;
  onClose: () => void;
  currentUserId?: string;
  hasActiveTrip?: boolean;
};

type PaymentProvider = "bit" | "paybox";

export function TripDetailsDrawer({
  trip,
  isOpen,
  onClose,
  currentUserId,
  hasActiveTrip,
}: TripDetailsDrawerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  // Payment Sheet state
  const [isPaySheetOpen, setPaySheetOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<{
    imageUrl?: string | null;
    name?: string;
    fallbackText?: string;
  } | null>(null);
  const [isAvatarSheetOpen, setAvatarSheetOpen] = useState(false);
  const [paidMap, setPaidMap] = useState<Record<string, boolean>>({});
  const [paymentLoadingId, setPaymentLoadingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  useEffect(() => {
    if (!copySuccess) return;
    const timeout = window.setTimeout(() => setCopySuccess(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copySuccess]);

  const openAvatar = (payload: {
    imageUrl?: string | null;
    name?: string;
    fallbackText?: string;
  }) => {
    setAvatarPreview(payload);
    setAvatarSheetOpen(true);
  };

  const handleAvatarKeyDown = (
    event: React.KeyboardEvent,
    payload: {
      imageUrl?: string | null;
      name?: string;
      fallbackText?: string;
    },
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAvatar(payload);
    }
  };

  // Hooks always run, but are enabled conditionally inside
  const isDriver = trip ? currentUserId === trip.driverId : false;
  const tripId = trip?.id ?? "";

  const { requests, myBooking, refetchRequests, refetchMyBooking } =
    useTripBookings(tripId, isDriver, currentUserId);

  const { data: avatarData } = useQuery({
    queryKey: ["booking-avatar", currentUserId],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id;
      if (!userId) return null;

      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", userId)
        .single();

      return {
        avatarUrl:
          profile?.avatar_url ??
          userData.user?.user_metadata?.avatar_url ??
          null,
      };
    },
    enabled: !!currentUserId,
    staleTime: 60 * 1000,
  });

  const hasAvatar = Boolean(avatarData?.avatarUrl);

  useEffect(() => {
    if (!trip) {
      setPaidMap({});
      return;
    }

    const nextPaid: Record<string, boolean> = {};
    trip.passengers?.forEach((passenger) => {
      nextPaid[passenger.id] = Boolean(passenger.hasPaid);
    });
    setPaidMap(nextPaid);
  }, [trip]);

  if (!trip) return null;

  const driverPhoneDigits = trip.driverPhoneNumber?.replace(/\D/g, "") ?? "";
  const normalizedWhatsAppNumber = driverPhoneDigits.startsWith("0")
    ? `972${driverPhoneDigits.slice(1)}`
    : driverPhoneDigits;
  const telHref = trip.driverPhoneNumber
    ? `tel:${trip.driverPhoneNumber}`
    : null;
  const whatsappHref =
    normalizedWhatsAppNumber.length >= 9
      ? `https://wa.me/${normalizedWhatsAppNumber}`
      : null;
  const driverPhoneLocal = driverPhoneDigits.startsWith("0")
    ? driverPhoneDigits
    : driverPhoneDigits.length === 9
      ? `0${driverPhoneDigits}`
      : driverPhoneDigits;
  const driverPhoneInternational = normalizedWhatsAppNumber;
  const driverPhoneInternationalWithPlus = driverPhoneInternational
    ? driverPhoneInternational.startsWith("+")
      ? driverPhoneInternational
      : `+${driverPhoneInternational}`
    : "";
  const driverPhoneInternationalEncoded = driverPhoneInternationalWithPlus
    ? encodeURIComponent(driverPhoneInternationalWithPlus)
    : "";
  const driverHasPhone = driverPhoneDigits.length >= 9;

  const handleCancelTrip = async () => {
    if (!window.confirm("האם את/ה בטוח/ה שברצונך לבטל את הנסיעה?")) {
      return;
    }

    setIsProcessing(true);
    try {
      await cancelTrip(trip.id);
      await queryClient.invalidateQueries({ queryKey: ["available-trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver-status"] });
      await queryClient.invalidateQueries({ queryKey: ["sidebar-user-data"] });
      onClose();
    } catch (error) {
      console.error("Failed to cancel trip:", error);
      toast({
        title: "שגיאה בביטול הנסיעה",
        description: "אנא נסו שוב.",
        variant: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!window.confirm("האם ברצונך לבטל את ההרשמה לנסיעה?")) return;

    setIsProcessing(true);
    try {
      await cancelBooking(trip.id);
      await refetchMyBooking();
      await queryClient.invalidateQueries({ queryKey: ["available-trips"] });
      await queryClient.invalidateQueries({ queryKey: ["driver-status"] });
      await queryClient.invalidateQueries({ queryKey: ["sidebar-user-data"] });
      onClose();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to cancel booking";
      toast({
        title: "שגיאה בביטול הרשמה",
        description: message,
        variant: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBookTrip = async () => {
    if (hasActiveTrip && !myBooking) return; // Prevention

    if (!hasAvatar) {
      toast({
        title: "דרושה תמונת פרופיל",
        description: "העלה תמונת פרופיל לפני הזמנת או הצטרפות לנסיעה.",
        variant: "error",
      });
      return;
    }

    setIsProcessing(true);
    try {
      await bookTrip(trip.id);
      await refetchMyBooking();
      await queryClient.invalidateQueries({ queryKey: ["sidebar-user-data"] });
      // Optimistic UI update or wait for refetch
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to book trip";
      toast({
        title: "שגיאה בהרשמה לנסיעה",
        description: message,
        variant: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRequestAction = async (
    bookingId: string,
    action: "confirmed" | "rejected",
  ) => {
    try {
      await updateBookingStatus(bookingId, trip.id, action);
      await refetchRequests();
      await queryClient.invalidateQueries({ queryKey: ["available-trips"] }); // To update passengers list/seats
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Action failed";
      toast({
        title: "פעולה נכשלה",
        description: message,
        variant: "error",
      });
    }
  };

  const handleOpenPayment = (provider: PaymentProvider) => {
    if (!driverHasPhone || typeof window === "undefined") {
      toast({
        title: "לא ניתן לפתוח תשלום",
        description: "נדרש מספר טלפון תקין של הנהג.",
        variant: "error",
      });
      return;
    }

    const amountValue =
      Number.isFinite(trip.fee) && trip.fee > 0
        ? Math.round(trip.fee)
        : undefined;
    const amountQuery = amountValue ? `&amount=${amountValue}` : "";

    const deepLinks: Record<
      PaymentProvider,
      { primary: string | null; fallback: string | null }
    > = {
      bit: {
        primary: driverPhoneLocal
          ? `bit://pay?phone=${driverPhoneLocal}${amountQuery}`
          : null,
        fallback: driverPhoneInternationalEncoded
          ? `bit://pay?phone=${driverPhoneLocal}${amountQuery}`
          : null,
      },
      paybox: {
        primary: driverPhoneInternationalWithPlus
          ? `paybox://pay?phone=${driverPhoneInternationalWithPlus}${amountQuery}`
          : null,
        fallback: driverPhoneInternationalEncoded
          ? `https://payboxapp.page.link/?link=${encodeURIComponent(
              `https://pbx.app/pay?phone=${driverPhoneInternationalEncoded}${amountQuery}`,
            )}`
          : null,
      },
    };

    const { primary, fallback } = deepLinks[provider];

    if (!primary && !fallback) {
      toast({
        title: "שגיאה בפתיחת אפליקציית התשלום",
        description: "לא ניתן לפתוח את אפליקציית התשלום שבחרת.",
        variant: "error",
      });
      return;
    }

    const openLink = (url: string, forceNewTab = false) => {
      if (url.startsWith("http") || forceNewTab) {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      window.location.href = url;
    };

    if (primary) {
      openLink(primary);
      if (!primary.startsWith("http") && fallback) {
        window.setTimeout(() => openLink(fallback, true), 1200);
      }
    } else if (fallback) {
      openLink(fallback, true);
    }

    setPaySheetOpen(false);
  };

  const handleCopyDriverPhone = async () => {
    if (!trip.driverPhoneNumber) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(trip.driverPhoneNumber);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = trip.driverPhoneNumber;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopySuccess(true);
    } catch (error) {
      console.error("Failed to copy driver number", error);
      toast({
        title: "העתקה נכשלה",
        description: "לא הצלחנו להעתיק את המספר, נסו שוב.",
        variant: "error",
      });
    }
  };

  const handleTogglePassengerPayment = async (passengerId: string) => {
    if (!trip || !isDriver) return;

    const currentValue = paidMap[passengerId] ?? false;
    const nextValue = !currentValue;

    setPaidMap((prev) => ({ ...prev, [passengerId]: nextValue }));
    setPaymentLoadingId(passengerId);

    try {
      await togglePassengerPayment(trip.id, passengerId, nextValue);
      await queryClient.invalidateQueries({ queryKey: ["available-trips"] });
    } catch (error) {
      console.error("Failed to toggle payment state", error);
      setPaidMap((prev) => ({ ...prev, [passengerId]: currentValue }));
      toast({
        title: "עדכון תשלום נכשל",
        description: "לא ניתן היה לעדכן את סטטוס התשלום, נסה שוב.",
        variant: "error",
      });
    } finally {
      setPaymentLoadingId(null);
    }
  };

  const departureDate = new Date(trip.departureTime);
  const formattedDate = new Intl.DateTimeFormat("he-IL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(departureDate);

  const hasBlockingBooking =
    myBooking?.status === "pending" || myBooking?.status === "confirmed";
  const activeBookingStatus = hasBlockingBooking
    ? myBooking?.status
    : undefined;
  const canBook = hasAvatar && !hasActiveTrip && !hasBlockingBooking;
  const canContactDriver = isDriver || activeBookingStatus === "confirmed";
  const canPayDriver = !isDriver && activeBookingStatus === "confirmed";
  const canInitiatePayment = canPayDriver && driverHasPhone;

  const paymentOptions = [
    {
      id: "bit" as PaymentProvider,
      label: "Bit",
      description: "העברה מהירה ומיידית",
      accent: "from-blue-50 to-white border-blue-200 text-blue-700",
    },
    {
      id: "paybox" as PaymentProvider,
      label: "PayBox",
      description: "לחלוקת תשלום בין חברים",
      accent: "from-emerald-50/80 to-white border-emerald-200 text-emerald-700",
    },
  ];
  return (
    <>
      <Drawer.Root
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            onClose();
            setAvatarSheetOpen(false);
            setAvatarPreview(null);
          }
        }}
        direction="bottom"
      >
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[state=open]:opacity-100 data-[state=closed]:opacity-0" />
          <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mt-24 max-h-[96vh] overflow-hidden rounded-t-[2rem] bg-slate-50 outline-none shadow-[0_-10px_40px_rgba(0,0,0,0.1)] transition-transform duration-300 ease-out data-[state=open]:translate-y-0 data-[state=closed]:translate-y-full data-[state=open]:opacity-100 data-[state=closed]:opacity-0">
            <div className="flex max-h-[96vh] flex-col overflow-y-auto overscroll-contain items-center p-4">
              <div className="h-1.5 w-12 rounded-full bg-slate-200 mb-6 shrink-0" />
              {/* Header / Driver Info */}
              <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                  <Avatar
                    className="h-16 w-16 border-4 border-slate-50 shadow-md cursor-zoom-in active:scale-[0.98]"
                    onClick={() =>
                      openAvatar({
                        imageUrl: trip.driverAvatarUrl,
                        name: trip.driverName ?? "",
                        fallbackText: trip.driverName?.charAt(0),
                      })
                    }
                    onKeyDown={(event) =>
                      handleAvatarKeyDown(event, {
                        imageUrl: trip.driverAvatarUrl,
                        name: trip.driverName ?? "",
                        fallbackText: trip.driverName?.charAt(0),
                      })
                    }
                    tabIndex={0}
                    role="button"
                    aria-label="הגדלת תמונת נהג"
                  >
                    <AvatarImage src={trip.driverAvatarUrl ?? undefined} />
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-slate-900 truncate">
                      {trip.driverName}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1 text-slate-600">
                      <div className="flex items-center text-amber-400">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-sm font-bold text-slate-700 mr-1.5">
                          {trip.driverRating
                            ? trip.driverRating.toFixed(1)
                            : "חדש"}
                        </span>
                      </div>
                      {trip.driverRating && (
                        <span className="text-xs text-slate-400">
                          • נהג ותיק
                        </span>
                      )}
                    </div>
                    {(telHref || whatsappHref) &&
                      (canContactDriver ? (
                        <div className="mt-3 flex gap-2">
                          {telHref && (
                            <Button
                              size="sm"
                              className="h-11 flex-1 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                              onClick={() => (window.location.href = telHref)}
                            >
                              <span
                                className="inline-flex items-center gap-2"
                                dir="rtl"
                              >
                                <Phone className="h-4 w-4" />
                                התקשר לנהג
                              </span>
                            </Button>
                          )}
                          {whatsappHref && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-11 flex-1 rounded-xl border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              onClick={() =>
                                window.open(
                                  whatsappHref,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                            >
                              <span
                                className="inline-flex items-center gap-2"
                                dir="rtl"
                              >
                                <MessageCircle className="h-4 w-4" />
                                וואטסאפ
                              </span>
                            </Button>
                          )}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-slate-500" dir="rtl">
                          פרטי הנהג יוצגו לאחר אישור ההצטרפות לנסיעה.
                        </p>
                      ))}
                  </div>
                </div>

                <Separator className="my-4" />

                {/* Trip Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {trip.isWomenOnly && (
                    <div className="col-span-2 flex items-center justify-center gap-2 p-2 rounded-xl bg-pink-100 text-pink-700 border border-pink-200">
                      <Heart className="h-4 w-4 fill-current" />
                      <span className="text-sm font-bold">
                        נסיעה לנשים בלבד
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50">
                    <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">
                        יציאה
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {formattedDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">
                        השתתפות
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        ₪{trip.fee}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50">
                    <div className="p-2 rounded-xl bg-violet-100 text-violet-600">
                      <Armchair className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">
                        מקומות
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {trip.seatsRemaining}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50">
                    <div className="p-2 rounded-xl bg-sky-100 text-sky-600">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">מוצא</p>
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {trip.originAddress || "נקודת יציאה"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50">
                    <div className="p-2 rounded-xl bg-rose-100 text-rose-600">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">יעד</p>
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {trip.destinationAddress || "הצג על המפה"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Driver: Pending Requests */}
                {isDriver && requests.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                        בקשות הצטרפות ({requests.length})
                      </h4>
                      <div className="space-y-2">
                        {requests.map((req) => (
                          <div
                            key={req.id}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar
                                className="h-11 w-11 min-h-11 min-w-11 border border-white shadow-sm cursor-zoom-in active:scale-[0.98]"
                                onClick={() =>
                                  openAvatar({
                                    imageUrl: req.passengerAvatarUrl,
                                    name: req.passengerName,
                                    fallbackText: req.passengerName.charAt(0),
                                  })
                                }
                                onKeyDown={(event) =>
                                  handleAvatarKeyDown(event, {
                                    imageUrl: req.passengerAvatarUrl,
                                    name: req.passengerName,
                                    fallbackText: req.passengerName.charAt(0),
                                  })
                                }
                                tabIndex={0}
                                role="button"
                                aria-label="הגדלת תמונת נוסע"
                              >
                                <AvatarImage
                                  src={req.passengerAvatarUrl ?? undefined}
                                />
                              </Avatar>
                              <span className="text-sm font-bold text-slate-800">
                                {req.passengerName}
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                className="h-11 w-11 min-h-11 min-w-11 p-0 rounded-full bg-white text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-100 shadow-sm border border-emerald-100"
                                onClick={() =>
                                  handleRequestAction(req.id, "confirmed")
                                }
                                aria-label="אשר בקשת הצטרפות"
                              >
                                <Check className="h-5 w-5 text-emerald-600" />
                              </Button>
                              <Button
                                size="sm"
                                className="h-11 w-11 min-h-11 min-w-11 p-0 rounded-full bg-white text-rose-600 hover:bg-rose-50 hover:text-rose-700 active:bg-rose-100 shadow-sm border border-rose-100"
                                onClick={() =>
                                  handleRequestAction(req.id, "rejected")
                                }
                                aria-label="דחה בקשת הצטרפות"
                              >
                                <X className="h-5 w-5 text-rose-600" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Passengers Section */}
                {trip.passengers?.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-slate-900">
                        נוסעים ({trip.passengers.length})
                      </h4>
                      <div className="space-y-2">
                        {trip.passengers.map((passenger) => {
                          // Permission: driver or confirmed passenger
                          const isCurrentUser = passenger.id === currentUserId;
                          const isConfirmedPassenger =
                            myBooking?.status === "confirmed";
                          const canContact =
                            isDriver ||
                            (isConfirmedPassenger && !isCurrentUser);

                          // Prepare phone/whatsapp links
                          const digits =
                            passenger.phoneNumber?.replace(/\D/g, "") ?? "";
                          const normalizedWhatsApp = digits.startsWith("0")
                            ? `972${digits.slice(1)}`
                            : digits;
                          const telHref = passenger.phoneNumber
                            ? `tel:${passenger.phoneNumber}`
                            : null;
                          const whatsappHref =
                            normalizedWhatsApp.length >= 9
                              ? `https://wa.me/${normalizedWhatsApp}`
                              : null;
                          const hasContactOption =
                            canContact && (telHref || whatsappHref);
                          const isPassengerPaid =
                            paidMap[passenger.id] ?? passenger.hasPaid ?? false;
                          const isUpdatingPayment =
                            paymentLoadingId === passenger.id;

                          return (
                            <div
                              key={passenger.id}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                              <Avatar
                                className="h-11 w-11 min-h-11 min-w-11 border border-slate-100 cursor-zoom-in active:scale-[0.98]"
                                onClick={() =>
                                  openAvatar({
                                    imageUrl: passenger.avatarUrl,
                                    name: passenger.fullName,
                                    fallbackText: passenger.fullName.charAt(0),
                                  })
                                }
                                onKeyDown={(event) =>
                                  handleAvatarKeyDown(event, {
                                    imageUrl: passenger.avatarUrl,
                                    name: passenger.fullName,
                                    fallbackText: passenger.fullName.charAt(0),
                                  })
                                }
                                tabIndex={0}
                                role="button"
                                aria-label="הגדלת תמונת נוסע"
                              >
                                <AvatarImage
                                  src={passenger.avatarUrl ?? undefined}
                                />
                              </Avatar>
                              <span className="text-sm font-medium text-slate-700">
                                {passenger.fullName}
                              </span>
                              <div className="ml-auto flex items-center gap-2 justify-end w-full">
                                {!isDriver && (
                                  <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                                      isPassengerPaid
                                        ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                        : "bg-slate-100 text-slate-600 border-slate-200"
                                    }`}
                                    dir="rtl"
                                  >
                                    {isPassengerPaid ? "שולם" : "טרם שולם"}
                                  </span>
                                )}
                                {hasContactOption && (
                                  <div className="flex items-center gap-1">
                                    {telHref && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-11 w-11 min-h-11 min-w-11 rounded-full text-blue-600 hover:bg-blue-50"
                                        onClick={() =>
                                          (window.location.href = telHref)
                                        }
                                        aria-label="התקשר לנוסע"
                                      >
                                        <Phone className="h-5 w-5" />
                                      </Button>
                                    )}
                                    {whatsappHref && (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-11 w-11 min-h-11 min-w-11 rounded-full text-emerald-600 hover:bg-emerald-50"
                                        onClick={() =>
                                          window.open(
                                            whatsappHref,
                                            "_blank",
                                            "noopener,noreferrer",
                                          )
                                        }
                                        aria-label="שלח וואטסאפ לנוסע"
                                      >
                                        <MessageCircle className="h-5 w-5" />
                                      </Button>
                                    )}
                                  </div>
                                )}
                                {isDriver && (
                                  <Button
                                    size="sm"
                                    className={`h-11 px-4 rounded-full text-sm font-semibold transition ${
                                      isPassengerPaid
                                        ? "bg-emerald-600 text-white border-emerald-700"
                                        : "bg-white-600 text-black border-slate-400 hover:border-emerald-500"
                                    }`}
                                    onClick={() =>
                                      handleTogglePassengerPayment(passenger.id)
                                    }
                                    disabled={isUpdatingPayment}
                                    aria-pressed={isPassengerPaid}
                                  >
                                    <span
                                      className="inline-flex items-center gap-2"
                                      dir="rtl"
                                    >
                                      {isUpdatingPayment ? (
                                        <>
                                          <LoaderCircle className="h-4 w-4 animate-spin" />
                                          מעדכן...
                                        </>
                                      ) : (
                                        <>
                                          <Check className="h-4 w-4" />
                                          {isPassengerPaid
                                            ? "שולם"
                                            : "סמן כשולם"}
                                        </>
                                      )}
                                    </span>
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
              {/* Action Button */}
              <div className="w-full max-w-md mt-6">
                {isDriver ? (
                  <Button
                    size="lg"
                    variant="destructive"
                    className="w-full h-14 text-lg rounded-2xl bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-200 border-none"
                    onClick={handleCancelTrip}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "מבטל..." : "ביטול נסיעה"}
                    <Trash2 className="mr-2 h-5 w-5" />
                  </Button>
                ) : (
                  <>
                    <Button
                      size="lg"
                      className={`w-full h-14 text-lg rounded-2xl shadow-xl transition-all ${
                        activeBookingStatus === "confirmed"
                          ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200"
                          : activeBookingStatus === "pending"
                            ? "bg-amber-400 hover:bg-amber-500 shadow-amber-200"
                            : !canBook
                              ? "bg-slate-300 text-slate-500 shadow-none cursor-not-allowed"
                              : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                      }`}
                      onClick={canBook ? handleBookTrip : undefined}
                      disabled={isProcessing || !canBook}
                    >
                      {activeBookingStatus === "confirmed"
                        ? "התקבלת לנסיעה! 🎉"
                        : activeBookingStatus === "pending"
                          ? "ממתין לאישור נהג ⏳"
                          : !hasAvatar
                            ? "העלה תמונת פרופיל"
                            : !canBook
                              ? "רשום לנסיעה אחרת"
                              : isProcessing
                                ? "שולח בקשה..."
                                : "בקשת הצטרפות לנסיעה"}
                    </Button>
                    {!hasAvatar && (
                      <p
                        className="text-center text-xs text-amber-600 mt-3"
                        dir="rtl"
                      >
                        העלה תמונת פרופיל כדי להצטרף או להזמין נסיעה
                      </p>
                    )}
                    {!activeBookingStatus && canBook && (
                      <p className="text-center text-xs text-slate-400 mt-3">
                        התשלום יועבר לנהג רק לאחר אישור הנסיעה
                      </p>
                    )}
                    {!canBook && !activeBookingStatus && (
                      <p className="text-center text-xs text-slate-400 mt-3">
                        לא ניתן להירשם לנסיעה נוספת במקביל
                      </p>
                    )}
                    {canInitiatePayment && (
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full mt-3 h-14 rounded-2xl border-blue-200 text-blue-700 bg-white hover:bg-blue-50 active:scale-[0.99] transition"
                        onClick={() => setPaySheetOpen(true)}
                      >
                        <span
                          className="inline-flex items-center justify-center gap-2"
                          dir="rtl"
                        >
                          <Wallet className="h-5 w-5" />
                          תשלום לנהג
                        </span>
                      </Button>
                    )}
                    {hasBlockingBooking && (
                      <Button
                        variant="ghost"
                        className="w-full mt-2 text-red-500 hover:text-red-600 hover:bg-red-50 h-12 rounded-xl"
                        onClick={handleCancelBooking}
                        disabled={isProcessing}
                      >
                        {activeBookingStatus === "pending"
                          ? "ביטול בקשה"
                          : "ביטול הרשמה"}
                      </Button>
                    )}
                  </>
                )}
              </div>
              <div className="h-8" /> {/* Bottom safe area */}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      <AvatarPreviewSheet
        open={isAvatarSheetOpen}
        onOpenChange={(open) => {
          setAvatarSheetOpen(open);
          if (!open) setAvatarPreview(null);
        }}
        imageUrl={avatarPreview?.imageUrl}
        name={avatarPreview?.name}
      />

      <Drawer.Root
        open={isPaySheetOpen}
        onOpenChange={setPaySheetOpen}
        direction="bottom"
      >
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[state=open]:opacity-100 data-[state=closed]:opacity-0" />
          <Drawer.Content className="fixed inset-x-0 bottom-0 z-[70] max-h-[85vh] overflow-y-auto overscroll-contain rounded-t-[2rem] bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-out data-[state=open]:translate-y-0 data-[state=closed]:translate-y-full data-[state=open]:opacity-100 data-[state=closed]:opacity-0">
            <div className="mx-auto w-full max-w-md p-6 pb-8">
              <div className="flex items-center justify-between" dir="rtl">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    בחרו אמצעי תשלום
                  </p>
                  <h3 className="text-lg font-bold text-slate-900">
                    תשלום ל{trip.driverName}
                  </h3>
                  {typeof trip.fee === "number" && trip.fee > 0 && (
                    <p className="text-xs text-slate-500 mt-1">
                      סכום מומלץ: ₪{trip.fee}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  className="h-10 w-10 rounded-full text-slate-500 hover:text-slate-700"
                  onClick={() => setPaySheetOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="mt-5">
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-2xl border-dashed border-slate-300 text-slate-600"
                  onClick={handleCopyDriverPhone}
                >
                  <span className="inline-flex items-center gap-2" dir="rtl">
                    <Copy className="h-4 w-4" />
                    {copySuccess
                      ? "המספר הועתק!"
                      : driverPhoneLocal || driverPhoneInternationalWithPlus}
                  </span>
                </Button>
              </div>
              <div className="mt-6 space-y-3">
                {paymentOptions.map((option) => (
                  <button
                    key={option.id}
                    className={`w-full rounded-2xl border px-4 py-4 text-right bg-gradient-to-br ${option.accent} shadow-sm active:scale-[0.99] transition focus:outline-none`}
                    onClick={() => handleOpenPayment(option.id)}
                  >
                    <div
                      className="flex items-center justify-between gap-3"
                      dir="rtl"
                    >
                      <div>
                        <p className="text-base font-bold">{option.label}</p>
                        <p className="text-xs text-slate-500">
                          {option.description}
                        </p>
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  );
}
