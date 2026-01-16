import { AC_IL_SUFFIX, MIN_PASSWORD_LENGTH } from "@/constants/auth";
import { supabase } from "@/lib/supabase";

export type LoginActionResult = {
  error: string | null;
  success: boolean;
};

export async function loginAction(
  formData: FormData,
): Promise<LoginActionResult> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !email.endsWith(AC_IL_SUFFIX)) {
    return {
      error: "יש להתחבר עם כתובת ‎.ac.il בלבד.",
      success: false,
    };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      error: "הסיסמה חייבת להכיל לפחות 8 תווים.",
      success: false,
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: error.message,
      success: false,
    };
  }

  return {
    error: null,
    success: true,
  };
}
