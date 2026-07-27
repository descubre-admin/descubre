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

      document.removeEventListener(
        "click",
        handleDocumentClick,
        true,
      );
    };
  }, [formId]);

  return <>{children}</>;
}