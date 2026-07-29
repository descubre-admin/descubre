"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

type AuthSubmitButtonProps = {
  idleLabel: string;
  pendingLabel: string;
};

export function AuthSubmitButton({
  idleLabel,
  pendingLabel,
}: AuthSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-4 py-3 font-semibold text-white transition hover:bg-[#173C59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden
        />
      )}

      {pending ? pendingLabel : idleLabel}
    </button>
  );
}