import {
  AC_IL_SUFFIX,
  GENDER_OPTIONS,
  MIN_PASSWORD_LENGTH,
  MIN_PHONE_DIGITS,
  PHONE_REGEX,
  type GenderOption,
} from "@/constants/auth";
import { supabase } from "@/lib/supabase";

export type SignupActionResult = {
  error: string | null;
  success: boolean;
};

const genderValues = new Set<GenderOption>(
  GENDER_OPTIONS.map((option) => option.value),
);

const normalizeText = (value: string) => value.trim();

const normalizeEmail = (value: string) => normalizeText(value).toLowerCase();

const normalizePhoneNumber = (value: string) => value.replace(/\s|-/g, "");

export async function signupAction(
  formData: FormData,
): Promise<SignupActionResult> {
  const firstName = normalizeText(String(formData.get("firstName") ?? ""));
  const lastName = normalizeText(String(formData.get("lastName") ?? ""));
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const rawPhone = String(formData.get("phone_number") ?? "");
  const phoneNumber = normalizePhoneNumber(rawPhone);
  const gender = String(formData.get("gender") ?? "") as GenderOption;

  if (!firstName || firstName.length < 2) {
    return {
      success: false,
      error: "יש להזין שם פרטי באורך של לפחות 2 תווים.",
    };
  }

  if (!lastName || lastName.length < 2) {
    return {
      success: false,
      error: "יש להזין שם משפחה באורך של לפחות 2 תווים.",
    };
  }

  if (!email || !email.endsWith(AC_IL_SUFFIX)) {
    return { success: false, error: "הרשמה מותרת רק עם כתובת ‎.ac.il." };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      success: false,
      error: `הסיסמה חייבת להכיל לפחות ${MIN_PASSWORD_LENGTH} תווים.`,
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      error: "הסיסמאות אינן תואמות.",
    };
  }

  if (phoneNumber.length < MIN_PHONE_DIGITS || !PHONE_REGEX.test(phoneNumber)) {
    return {
      success: false,
      error: "מספר הטלפון חייב להיות ישראלי תקין (למשל 05X או ‎+972).",
    };
  }

  if (!genderValues.has(gender)) {
    return { success: false, error: "יש לבחור מגדר מרשימת האפשרויות." };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        phone_number: phoneNumber,
        gender,
      },
      emailRedirectTo: `${window.location.origin}/home`,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}
