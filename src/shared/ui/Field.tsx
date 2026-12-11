import { useId, type ReactNode } from "react";
import { cn } from "@/shared/lib/utils.ts";

export const inputClass = "w-full rounded-md border bg-background px-2 py-1";

type ControlProps = {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};

type Props = {
  label: string;
  error?: string | undefined;
  /** Reçoit les attributs d'accessibilité à poser sur le champ (input, select…). */
  children: (control: ControlProps) => ReactNode;
};

/** Un label relié à son champ par useId, et un message d'erreur annoncé par aria-describedby. */
export function Field({ label, error, children }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-1 text-sm">
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className={cn("text-destructive")}>
          {error}
        </p>
      )}
    </div>
  );
}
