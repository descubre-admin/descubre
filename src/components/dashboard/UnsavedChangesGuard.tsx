"use client";

import {
  type ReactNode,
  useEffect,
  useRef,
} from "react";

type UnsavedChangesGuardProps = {
  formId: string;
  children: ReactNode;
};

const warningMessage =
  "Tenés cambios sin guardar. ¿Seguro que querés salir de esta página?";

export const FORM_SUBMIT_FAILED_EVENT =
  "descubre:form-submit-failed";

export const FORM_SUBMIT_SUCCEEDED_EVENT =
  "descubre:form-submit-succeeded";

export function UnsavedChangesGuard({
  formId,
  children,
}: UnsavedChangesGuardProps) {
  const isDirtyRef = useRef(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const form = document.getElementById(
      formId,
    ) as HTMLFormElement | null;

    if (!form) {
      return;
    }

    const markAsDirty = () => {
      if (!isSubmittingRef.current) {
        isDirtyRef.current = true;
      }
    };

    const handleSubmit = () => {
      isSubmittingRef.current = true;
    };

    const handleSubmitFailed = (
      event: Event,
    ) => {
      const customEvent =
        event as CustomEvent<{
          formId?: string;
        }>;

      if (
        customEvent.detail?.formId &&
        customEvent.detail.formId !== formId
      ) {
        return;
      }

      isSubmittingRef.current = false;
      isDirtyRef.current = true;
    };

    const handleSubmitSucceeded = (
      event: Event,
    ) => {
      const customEvent =
        event as CustomEvent<{
          formId?: string;
        }>;

      if (
        customEvent.detail?.formId &&
        customEvent.detail.formId !== formId
      ) {
        return;
      }

      isSubmittingRef.current = true;
      isDirtyRef.current = false;
    };

    const handleBeforeUnload = (
      event: BeforeUnloadEvent,
    ) => {
      if (
        !isDirtyRef.current ||
        isSubmittingRef.current
      ) {
        return;
      }

      event.preventDefault();
      event.returnValue = "";
    };

    const handleDocumentClick = (
      event: MouseEvent,
    ) => {
      if (
        !isDirtyRef.current ||
        isSubmittingRef.current
      ) {
        return;
      }

      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const link = target.closest("a");

      if (!link) {
        return;
      }

      const href = link.getAttribute("href");

      if (
        !href ||
        href.startsWith("#") ||
        link.target === "_blank" ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const shouldLeave =
        window.confirm(warningMessage);

      if (shouldLeave) {
        isDirtyRef.current = false;
        isSubmittingRef.current = true;
        return;
      }

      event.preventDefault();
      event.stopPropagation();
    };

    form.addEventListener(
      "input",
      markAsDirty,
    );

    form.addEventListener(
      "change",
      markAsDirty,
    );

    form.addEventListener(
      "submit",
      handleSubmit,
    );

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload,
    );

    window.addEventListener(
      FORM_SUBMIT_FAILED_EVENT,
      handleSubmitFailed,
    );

    window.addEventListener(
      FORM_SUBMIT_SUCCEEDED_EVENT,
      handleSubmitSucceeded,
    );

    document.addEventListener(
      "click",
      handleDocumentClick,
      true,
    );

    return () => {
      form.removeEventListener(
        "input",
        markAsDirty,
      );

      form.removeEventListener(
        "change",
        markAsDirty,
      );

      form.removeEventListener(
        "submit",
        handleSubmit,
      );

      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload,
      );

      window.removeEventListener(
        FORM_SUBMIT_FAILED_EVENT,
        handleSubmitFailed,
      );

      window.removeEventListener(
        FORM_SUBMIT_SUCCEEDED_EVENT,
        handleSubmitSucceeded,
      );

      document.removeEventListener(
        "click",
        handleDocumentClick,
        true,
      );
    };
  }, [formId]);

  return <>{children}</>;
}