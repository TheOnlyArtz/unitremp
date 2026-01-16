import { useEffect, useActionState } from "react";
import { Link, useNavigate } from "react-router";
import CarLogo from "@/components/shared/CarLogo";
import SignUpForm from "@/components/features/signup/SignUpForm";
import {
  signupAction,
  type SignupActionResult,
} from "@/features/auth/signupAction";

type SignupState = SignupActionResult;

const initialState: SignupState = { error: null, success: false };

const SignUpPage = () => {
  const navigate = useNavigate();
  const [state, formAction] = useActionState<SignupState, FormData>(
  // @ts-expect-error its ok
    signupAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      navigate("/home", { replace: true });
    }
  }, [state.success, navigate]);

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
              הרשמה לסטודנטים מאומתים
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            ההרשמה זמינה רק לכתובות ‎.ac.il — מלאו את הפרטים והצטרפו לקהילה
            הבטוחה בישראל.
          </p>
        </header>

        <SignUpForm action={formAction} errorMessage={state.error} />

        <footer className="text-center text-sm text-slate-500">
          <p>
            כבר יש לכם חשבון?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 underline-offset-2 hover:underline"
            >
              התחברות
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default SignUpPage;
