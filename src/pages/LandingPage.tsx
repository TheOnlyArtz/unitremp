import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import CarLogo from "@/components/shared/CarLogo";

const features = [
  {
    title: "אימות אקדמי קשוח",
    description:
      "הרשמה מותרת רק לסטודנטים עם ‎.ac.il, כך שתמיד יודעים בדיוק מי מצטרף לנסיעה.",
  },
  {
    title: "חיסכון אמיתי",
    description:
      "סנכרנו נסיעות בוקר, חלקו דלק וחניה, והגיעו לקמפוס בלי לבזבז שעות על קווים עמוסים.",
  },
  {
    title: "קהילה בטוחה",
    description:
      "פרופילים עם דירוגים, מסלול לימוד ותמונות יוצרים תחושת ביטחון והיכרות מיידית.",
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
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!isMounted) return;
      setSession(newSession);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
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
        <section className="mx-auto flex max-w-6xl flex-col gap-10 py-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">
            PWA לסטודנטים בישראל
          </p>
          <h1 className="text-4xl font-black leading-tight text-slate-900">
            חולקים נסיעה למוסד אקדמי? תדעו בדיוק עם מי אתם עולים לרכב.
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600">
            UniTremp מחברת בין סטודנטים מאומתים בלבד, מציעה תיאומים חכמים בדרך
            לאוניברסיטה, ומבטיחה חוויית נסיעה בטוחה ונעימה בכל יום.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#features"
              className="w-full rounded-full bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:translate-y-px sm:w-auto"
            >
              למה UniTremp?
            </a>
            <a
              href="/signup"
              className="w-full rounded-full border border-slate-200 px-6 py-3 text-base font-semibold text-slate-900 transition hover:border-slate-300 sm:w-auto"
            >
              התחילו הרשמה עם ‎.ac.il
            </a>
          </div>
        </section>

        <section
          id="features"
          className="mx-auto grid max-w-6xl gap-6 pb-20 md:grid-cols-3"
        >
          {features.map((feature) => (
            <article
              key={feature.title}
              className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-blue-900/5"
            >
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-500">
                {feature.title}
              </span>
              <p className="text-base leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} UniTremp · כל הזכויות שמורות.</p>
          <p>
            תמיכה מלאה ב־RTL, תשלומי Bit/PayBox ואימות סטודנטים בכל ‎.ac.il.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
