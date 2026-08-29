"use client";

import { CheckCircle2, UserX } from "lucide-react";

import { reviewAccountApprovalAction } from "@/actions/accountApprovalActions";

export function AccountReviewForm({
  userId,
  userName,
  verificationNotes,
}: {
  userId: string;
  userName: string;
  verificationNotes: string | null;
}) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const nativeEvent = event.nativeEvent as SubmitEvent;
    const submitter = nativeEvent.submitter as HTMLButtonElement | null;

    if (submitter?.value !== "suspended") {
      return;
    }

    const confirmed = window.confirm(
      `¿Suspender la cuenta de ${userName}? Sus publicaciones activas dejarán de verse inmediatamente.`,
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={reviewAccountApprovalAction}
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
    >
      <input type="hidden" name="userId" value={userId} />
      <label
        htmlFor={`notes-${userId}`}
        className="text-sm font-semibold text-[#0D2B45]"
      >
        Notas internas de verificación
      </label>
      <textarea
        id={`notes-${userId}`}
        name="notes"
        defaultValue={verificationNotes ?? ""}
        rows={4}
        placeholder="Ej.: Hablé por WhatsApp, identidad confirmada y datos del alojamiento revisados."
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          name="status"
          value="active"
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#127D8B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F6975]"
        >
          <CheckCircle2 className="h-4 w-4" />
          Aprobar verificación
        </button>
        <button
          name="status"
          value="suspended"
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-card px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
        >
          <UserX className="h-4 w-4" />
          Suspender
        </button>
      </div>
    </form>
  );
}
