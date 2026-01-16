import { useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "@/lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    // Only allow .ac.il emails
    if (!email.endsWith(".ac.il")) {
      setStatus("error");
      setMessage("יש להזין כתובת מייל אוניברסיטאית בלבד (.ac.il)");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      setStatus("error");
      setMessage("אירעה שגיאה. נסה שוב או פנה לתמיכה.");
    } else {
      setStatus("success");
      setMessage("קישור לאיפוס סיסמה נשלח למייל שלך.");
    }
  };

  return (
    <div
      dir="rtl"
      className="flex flex-col items-center justify-center min-h-screen bg-white px-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col gap-4"
        autoComplete="off"
      >
        <h1 className="text-blue-600 text-xl font-bold mb-2">איפוס סיסמה</h1>
        <input
          type="email"
          inputMode="email"
          required
          minLength={6}
          placeholder="הזן כתובת מייל אוניברסיטאית"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-12 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          className="h-12 w-full bg-blue-600 text-white rounded-lg font-semibold transition active:scale-95"
          disabled={status === "loading"}
        >
          שלח קישור איפוס
        </button>
        {message && (
          <div
            className={`text-center transition-all ${
              status === "error" ? "text-red-500" : "text-emerald-500"
            }`}
          >
            {message}
          </div>
        )}
        <button
          type="button"
          className="h-12 w-full mt-2 rounded-lg border border-blue-600 text-blue-600 bg-white font-semibold transition active:scale-95"
          onClick={() => navigate("/login")}
        >
          חזור להתחברות
        </button>
      </form>
    </div>
  );
}
