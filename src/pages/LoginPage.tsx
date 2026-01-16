import { useEffect, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useLocation, useNavigate, Link } from "react-router";
import CarLogo from "@/components/shared/CarLogo";
import {
  loginAction,
  type LoginActionResult,
} from "@/features/auth/loginAction";

type LoginState = LoginActionResult;

const initialState: LoginState = {
  error: null,
  success: false,
};

const handleLogin = async (
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginActionResult> => {
  return loginAction(formData);
};

const SubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="h-12 rounded-2xl bg-blue-600 text-base font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      disabled={pending}
    >
      {pending ? "מתחברים..." : "התחברות מאובטחת"}
    </button>
  );
};

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath =
    (location.state as { from?: string } | null)?.from ?? "/home";
  const [state, formAction] = useActionState<LoginState, FormData>(
    handleLogin,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      navigate(redirectPath, { replace: true });
    }
  }, [state.success, navigate, redirectPath]);

  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-white to-blue-50 px-4 py-10 text-slate-900"
    >
      <div className="mx-auto flex w-full max-w-md flex-col gap-8">
        <header className="flex flex-col items-center gap-3 text-center">
          <CarLogo />
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
              UniTremp
            </p>
            <h1 className="text-2xl font-semibold text-slate-900">
              כניסה מאובטחת לסטודנטים
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            כדי להבטיח Riding בטוח, המערכת מאפשרת כניסה רק עם כתובות ‎.ac.il
            מאומתות.
          </p>
        </header>

        <form
          action={formAction}
          className="flex flex-col gap-6 rounded-3xl bg-white px-6 py-8 shadow-lg shadow-blue-900/5"
        >
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-700"
            >
              דואר אלקטרוני ‎.ac.il
            </label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              required
              placeholder="student@campus.ac.il"
              className="h-12 rounded-2xl border border-slate-200 px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="password"
              className="text-sm font-medium text-slate-700"
            >
              סיסמה
            </label>
            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              required
              placeholder="••••••••"
              className="h-12 rounded-2xl border border-slate-200 px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          {state.error && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {state.error}
            </p>
          )}

          <SubmitButton />
        </form>

        <div className="mt-4 text-center">
          <Link
            to="/forgot-password"
            className="inline-block text-sm font-semibold text-blue-600 underline-offset-2 hover:underline"
          >
            שכחת סיסמה? לאיפוס לחץ כאן
          </Link>
        </div>

        <footer className="text-center text-sm text-slate-500 mt-2">
          <p>
            עדיין לא נרשמת?{" "}
            <Link
              to="/signup"
              className="font-semibold text-blue-600 underline-offset-2 hover:underline"
            >
              פתיחת חשבון ‎.ac.il
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default LoginPage;
