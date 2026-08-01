"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

import { useCreateEstablishmentPending } from "@/components/dashboard/CreateEstablishmentForm";

type FormSubmitButtonProps = {
  idleText: string;
  pendingText: string;
};

export function FormSubmitButton({
  idleText,
  pendingText,
}: FormSubmitButtonProps) {
  const { pending: nativePending } =
    useFormStatus();

  const establishmentPending =
    useCreateEstablishmentPending();

  const pending =
    nativePending || establishmentPending;

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173C59] focus:outline-none focus:ring-4 focus:ring-border disabled:cursor-not-allowed disabled:bg-muted-foreground/50"
    >
      {pending && (
        <LoaderCircle
          aria-hidden
          className="size-4 animate-spin"
        />
      )}

      {pending ? pendingText : idleText}
    </button>
  );
}