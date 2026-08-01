"use client";

import {
  createContext,
  type FormEvent,
  type ReactNode,
  useActionState,
  useContext,
  useEffect,
  useRef,
  useTransition,
} from "react";

import {
  createEstablishmentDraft,
  type CreateEstablishmentState,
} from "@/actions/establishmentActions";

type CreateEstablishmentFormProps = {
  children: ReactNode;
  initialError?: string;
};

const CreateEstablishmentPendingContext =
  createContext(false);

export function useCreateEstablishmentPending() {
  return useContext(
    CreateEstablishmentPendingContext,
  );
}

export function CreateEstablishmentForm({
  children,
  initialError,
}: CreateEstablishmentFormProps) {
  const initialState: CreateEstablishmentState = {
    error: initialError ?? null,
  };

  const [state, formAction] = useActionState(
    createEstablishmentDraft,
    initialState,
  );

  const [isPending, startTransition] =
    useTransition();

  const errorRef =
    useRef<HTMLDivElement>(null);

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

        errorRef.current?.focus();
      });

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [state.error]);

  return (
    <CreateEstablishmentPendingContext.Provider
      value={isPending}
    >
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
        id="new-establishment-form"
        onSubmit={handleSubmit}
        className="mt-8 space-y-6"
      >
        {children}
      </form>
    </CreateEstablishmentPendingContext.Provider>
  );
}