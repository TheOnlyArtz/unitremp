import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import CarLogo from "@/components/shared/CarLogo";

type Feature = {
  title: string;
  description: string;
  bullets?: string[];
  accent?: string;
};

const features: Feature[] = [
  {
    title: "אימות אקדמי קשוח",
    description:
      "כניסה לסטודנטים בלבד עם אימות מוסדי. פרופילים עם מסלול לימוד ושנתון.",
    bullets: [
      "התאמה למייל מוסדי",
      "דגלים לחשבונות חריגים",
      "אישור סטטוס סטודנט",
    ],
  },
  {
    title: "חיסכון אמיתי",
    description:
      "שיתוף דלק וחניה, תמחור הוגן ותשלומי Bit/PayBox כדי להגיע בזמן בלי לבזבז.",
    bullets: ["חלוקה שקופה", "עדכוני עומסים בזמן אמת", "תשלום מיידי באפליקציה"],
  },
  {
    title: "קהילה בטוחה",
    description:
      "דירוגי נהגים ונוסעים, תמונות והיסטוריית נסיעות יוצרות ביטחון לפני שעולים.",
    bullets: ["תגובות ציבוריות", "שיתוף מסלול עם חברים", "תמיכה מלאה ב־RTL"],
  },
  {
    title: "תיאום חכם",
    description: "התאמה לפי שעה, שכונה ומסלול כדי לחסוך עיקופים וזמן.",
    bullets: ["פילטר מגדר ורכב", "התראות שינויי מסלול", "תזכורות לפני יציאה"],
  },
  {
    title: "Pink Mode 💖",
    description:
      "מצב לסטודנטיות שמעדיף נהגות ונוסעות עם חוויית ויז'ואל ורודה ונעימה.",
    bullets: [
      "עדיפות לנסיעות נשים",
      "התראות בזמן אמת לנוסעות",
      "בקרות פרטיות מותאמות",
    ],
    accent: "from-pink-400 via-rose-300 to-pink-200 text-pink-900",
  },
];

const LandingPage = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const firstName = session?.user?.user_metadata?.first_name?.trim();
  const lastName = session?.user?.user_metadata?.last_name?.trim();
  const fullName = session?.user?.user_metadata?.full_name?.trim();
  const emailPrefix = session?.user?.email?.split("@")[0];
  const userName =
    [firstName, lastName].filter(Boolean).join(" ").trim() ||
    fullName ||
    emailPrefix ||
    "חבר/ה";

  useEffect(() => {
    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => mounted && setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange(
      (_evt, newSession) => mounted && setSession(newSession),
    );
    return () => {
      mounted = false;
      data.subscription?.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await supabase.auth.signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-white to-blue-50 text-slate-900"
    >
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <CarLogo />
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                UniTremp
              </p>
              <p className="text-lg font-semibold text-slate-900">
                נסיעה בטוחה לקמפוס
              </p>
            </div>
          </div>
          {session ? (
            <div className="flex items-center gap-3">
              <span
                className="text-sm font-semibold text-slate-700"
                aria-label={`hey ${userName}`}
              >
                היי <span className="text-blue-600">{userName}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex h-11 items-center rounded-full border border-blue-200 px-5 text-sm font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSigningOut ? "מתנתקים..." : "התנתקות"}
              </button>
            </div>
          ) : (
            <a
              href="/login"
              className="inline-flex h-11 items-center rounded-full border border-blue-200 px-5 text-sm font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white"
            >
              התחברות
            </a>
          )}
        </div>
      </header>

      <main className="flex-1 px-4">
        <section className="mx-auto flex max-w-6xl flex-col gap-6 py-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">
            PWA לסטודנטים בישראל
          </p>
          <h1 className="text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
            יודעים עם מי עולים. נוסעים חכם. מגיעים בזמן.
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600">
            קארפול מאובטח לסטודנטים בלבד: אימות אקדמי, התאמות מסלול, תשלומי
            Bit/PayBox ו-Pink Mode לנסיעות בטוחות ומעצימות.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <a
              href="/signup"
              className="w-full rounded-full bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:translate-y-px sm:w-auto"
            >
              התחילו הרשמה לסטודנטים
            </a>
            <a
              href="#features"
              className="w-full rounded-full border border-slate-200 px-6 py-3 text-base font-semibold text-slate-900 transition hover:border-slate-300 sm:w-auto"
            >
              לראות מה מקבלים
            </a>
          </div>
          <div className="mx-auto max-w-xl rounded-2xl border border-pink-100 bg-gradient-to-r from-pink-50 via-white to-blue-50 px-4 py-4 text-sm text-pink-700 shadow-sm shadow-pink-100">
            <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
              <span className="inline-flex items-center rounded-full bg-pink-600/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-pink-700">
                פיצ'ר חדש
              </span>
              <span className="text-center sm:text-right">
                💖 Pink Mode: עדיפות לנהגות ונוסעות, ויזואל ורוד נעים, וניווט
                אינטואיטיבי לנוסעות.
              </span>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="mx-auto grid max-w-6xl gap-6 pb-16 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <article
              key={feature.title}
              className={`flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-blue-900/5 ${
                feature.accent ? `bg-gradient-to-br ${feature.accent}` : ""
              }`}
            >
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-500">
                {feature.title}
              </span>
              <p className="text-base leading-relaxed text-slate-700">
                {feature.description}
              </p>
              {feature.bullets && (
                <ul className="flex flex-col gap-2 text-sm text-slate-600">
                  {feature.bullets.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} UniTremp · כל הזכויות שמורות.</p>
          <p>RTL, Bit/PayBox, אימות אקדמי ו-Pink Mode לסטודנטיות.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
