import type { InputHTMLAttributes } from "react";
import { GENDER_OPTIONS } from "@/constants/auth";

export type SignupFieldType = "text" | "email" | "password" | "tel" | "select";

export type SignupFieldOption = {
  label: string;
  value: string;
};

export type SignupFieldConfig = {
  name: string;
  label: string;
  type: SignupFieldType;
  placeholder?: string;
  helper?: string;
  minLength?: number;
  required?: boolean;
  options?: SignupFieldOption[];
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
};

export const signupFields: SignupFieldConfig[] = [
  {
    name: "firstName",
    label: "שם פרטי",
    type: "text",
    placeholder: "נועה",
    minLength: 2,
    required: true,
  },
  {
    name: "lastName",
    label: "שם משפחה",
    type: "text",
    placeholder: "כהן",
    minLength: 2,
    required: true,
  },
  {
    name: "phone_number",
    label: "מספר טלפון נייד",
    type: "tel",
    placeholder: "05X-XXXXXXX",
    helper: "יש להזין מספר ישראלי מאומת (‎+972 או 05X).",
    required: true,
    inputMode: "tel",
  },
  {
    name: "email",
    label: "דואר אלקטרוני ‎.ac.il",
    type: "email",
    placeholder: "student@campus.ac.il",
    required: true,
    inputMode: "email",
  },
  {
    name: "password",
    label: "סיסמה",
    type: "password",
    placeholder: "••••••••",
    helper: "לפחות 8 תווים כולל ספרה אחת.",
    minLength: 8,
    required: true,
  },
  {
    name: "confirmPassword",
    label: "אימות סיסמה",
    type: "password",
    placeholder: "••••••••",
    helper: "יש להזין את הסיסמה שוב לאימות.",
    minLength: 8,
    required: true,
  },
  {
    name: "gender",
    label: "מגדר",
    type: "select",
    required: true,
    options: [...GENDER_OPTIONS],
  },
];
