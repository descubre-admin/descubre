"use client";

import {
  type FormEvent,
  type ReactNode,
  useActionState,
  useEffect,
  useRef,
  useTransition,
} from "react";

import {
  updateEstablishmentDraft,
  type UpdateEstablishmentState,
} from "@/actions/updateEstablishmentActions";
import { FormPendingProvider } from "@/components/dashboard/FormSubmitButton";
import { FORM_SUBMIT_FAILED_EVENT } from "@/components/dashboard/UnsavedChangesGuard";

type UpdateEstablishmentFormProps = {
  children: ReactNode;
  initialError?: string;
};

const FORM_ID = "edit-establishment-form";

export function UpdateEstablishmentForm({
  children,
  initialError,
}: UpdateEstablishmentFormProps) {
  const initialState: UpdateEstablishmentState = {
    error: initialError ?? null,
  };

  const [state, formAction] = useActionState(
    updateEstablishmentDraft,
    initialState,
  );

  const [isPending, startTransition] =
    useTransition();

  const errorRef =
    useRef<HTMLDivElement>(null);

  const submissionStartedRef =
    useRef(false);

  const wasPendingRef =
    useRef(false);

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    const formData = new FormData(
      event.currentTarget,
    );

    submissionStartedRef.current = true;

    startTransition(() => {
      formAction(formData);
    });
  }

  useEffect(() => {
    if (!state.error) {
      return;
    }

    const animationFrame =
      requestAnimationFrame(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        errorRef.current?.focus({
          preventScroll: true,
        });
      });

    return () => {
      cancelAnimationFrame(
        animationFrame,
      );
    };
  }, [state.error]);

  useEffect(() => {
    const submissionJustFinished =
      wasPendingRef.current &&
      !isPending &&
      submissionStartedRef.current;

    if (
      submissionJustFinished &&
      state.error
    ) {
      submissionStartedRef.current = false;

      window.dispatchEvent(
        new CustomEvent(
          FORM_SUBMIT_FAILED_EVENT,
          {
            detail: {
              formId: FORM_ID,
            },
          },
        ),
      );
    }

    wasPendingRef.current = isPending;
  }, [isPending, state.error]);

  return (
    <FormPendingProvider pending={isPending}>
      {state.error && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          className="mt-8 rounded-2xl border-2 border-red-300 bg-red-50 p-5 text-sm text-red-700 shadow-sm outline-none focus:ring-4 focus:ring-red-200"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="text-lg"
            >
              ⚠️
            </span>

            <div>
              <p className="font-semibold">
                Revisá el formulario
              </p>

              <p className="mt-1">
                {state.error}
              </p>
            </div>
          </div>
        </div>
      )}

      <form
        id={FORM_ID}
        onSubmit={handleSubmit}
        className="mt-8 space-y-6"
      >
        {children}
      </form>
    </FormPendingProvider>
  );
}