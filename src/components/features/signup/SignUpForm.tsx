import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { signupFields } from "./config";

type SignUpFormProps = {
  action: (formData: FormData) => unknown;
  errorMessage?: string | null;
};

type FieldShellProps = {
  label: string;
  htmlFor: string;
  helper?: string;
  children: ReactNode;
};

const inputClass =
  "h-12 rounded-2xl border border-slate-200 px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200";

const FieldShell = ({ label, htmlFor, helper, children }: FieldShellProps) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
      {label}
    </label>
    {children}
    {helper ? <p className="text-xs text-slate-500">{helper}</p> : null}
  </div>
);

const SubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-12 rounded-2xl bg-blue-600 text-base font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "פותחים חשבון..." : "פתיחת חשבון מאובטח"}
    </button>
  );
};

const textFields = signupFields.filter((field) => field.type !== "select");
const selectFields = signupFields.filter((field) => field.type === "select");

const renderInputField = (field: (typeof textFields)[number]) => (
  <FieldShell
    key={field.name}
    label={field.label}
    htmlFor={field.name}
    helper={field.helper}
  >
    <input
      id={field.name}
      name={field.name}
      type={field.type === "tel" ? "tel" : field.type}
      placeholder={field.placeholder}
      required={field.required}
      minLength={field.minLength}
      inputMode={field.inputMode}
      className={inputClass}
    />
  </FieldShell>
);

const renderSelectField = (field: (typeof selectFields)[number]) => (
  <FieldShell
    key={field.name}
    label={field.label}
    htmlFor={field.name}
    helper={field.helper}
  >
    <select
      id={field.name}
      name={field.name}
      required={field.required}
      defaultValue=""
      className={inputClass}
    >
      <option value="" disabled>
        בחרו אפשרות
      </option>
      {field.options?.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </FieldShell>
);

const SignUpForm = ({ action, errorMessage }: SignUpFormProps) => (
  <form
    /*@ts-expect-error its ok */ 
    action={action}
    className="flex flex-col gap-6 rounded-3xl bg-white px-6 py-8 shadow-lg shadow-blue-900/5"
  >
    <div className="grid gap-4 sm:grid-cols-2">
      {textFields.slice(0, 2).map(renderInputField)}
    </div>

    {textFields.slice(2).map(renderInputField)}

    {selectFields.map(renderSelectField)}

    {errorMessage ? (
      <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
        {errorMessage}
      </p>
    ) : null}

    <SubmitButton />
  </form>
);

export default SignUpForm;
