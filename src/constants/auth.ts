// export const AC_IL_SUFFIX = ".ac.il";
export const AC_IL_SUFFIX = ""; // its for debugging purposes

export const MIN_PASSWORD_LENGTH = 8;

export const MIN_PHONE_DIGITS = 9;

export const PHONE_REGEX = /^(?:\+972|0)(\d{8,9})$/;

export const GENDER_OPTIONS = [
  { value: "female", label: "סטודנטית" },
  { value: "male", label: "סטודנט" },
  { value: "non_binary", label: "לא בינארי" },
  { value: "prefer_not", label: "מעדיף/ה לא לציין" },
] as const;

export type GenderOption = (typeof GENDER_OPTIONS)[number]["value"];
