"use client";

import {
  createContext,
  type ReactNode,
  useContext,
} from "react";
import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

type FormSubmitButtonProps = {
  idleText: string;
  pendingText: string;
};

type FormPendingProviderProps = {
  pending: boolean;
  children: ReactNode;
};

const FormPendingContext =
  createContext(false);

export function FormPendingProvider({
  pending,
  children,
}: FormPendingProviderProps) {
  return (
    <FormPendingContext.Provider
      value={pending}
    >
      {children}
    </FormPendingContext.Provider>
  );
}

export function FormSubmitButton({
  idleText,
  pendingText,
}: FormSubmitButtonProps) {
  const { pending: nativePending } =
    useFormStatus();

  const manualPending =
    useContext(FormPendingContext);

  const pending =
    nativePending || manualPending;

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173C59] focus:outline-none focus:ring-4 focus:ring-border disabled:cursor-not-allowed disabled:bg-muted-foreground/50"
    >
      {pending && (
        <LoaderCircle
          aria-hidden="true"
          className="size-4 animate-spin"
        />
      )}

      {pending
        ? pendingText
        : idleText}
    </button>
  );
}