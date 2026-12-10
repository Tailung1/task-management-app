import { AlertCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  type: string;
  placeholder: string;
  value: string;
  error?: string;
  hint?: string;
  icon: LucideIcon;
  autoComplete?: string;
  maxLength?: number;
  onChange: (value: string) => void;
  rightElement?: ReactNode;
}

export default function FormField({
  id,
  label,
  type,
  placeholder,
  value,
  error,
  hint,
  icon: Icon,
  autoComplete,
  maxLength,
  onChange,
  rightElement,
}: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div>
      <label
        htmlFor={id}
        className='mb-2 block text-sm font-semibold text-[#2b2c37] dark:text-white'
      >
        {label}
      </label>

      <div className='relative'>
        <Icon
          size={18}
          aria-hidden='true'
          className={`absolute left-4 top-1/2 -translate-y-1/2 ${
            error ? "text-red-500" : "text-[#828fa3]"
          }`}
        />

        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={`auth-input h-12 w-full rounded-xl border bg-white pl-11 ${
            rightElement ? "pr-12" : "pr-4"
          } text-sm text-[#2b2c37] outline-none transition placeholder:text-[#828fa3] dark:bg-[#2b2c37] dark:text-white ${
            error
              ? "border-red-500 focus:ring-2 focus:ring-red-500/15"
              : "border-[#dfe3e8] focus:border-[#D95D39] focus:ring-2 focus:ring-[#D95D39]/15 dark:border-[#3e3f4e] dark:focus:border-[#F39A7E]"
          }`}
        />

        {rightElement}
      </div>

      <div className='mt-2 min-h-5'>
        {error ? (
          <p
            id={errorId}
            role='alert'
            className='flex items-center gap-1.5 text-xs font-medium text-red-500'
          >
            <AlertCircle size={14} aria-hidden='true' />
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className='text-xs text-[#828fa3]'>
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
