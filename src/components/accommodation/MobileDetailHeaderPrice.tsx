"use client";

import { useEffect } from "react";

type MobileDetailHeaderPriceProps = {
  price: string | null;
};

export function MobileDetailHeaderPrice({ price }: MobileDetailHeaderPriceProps) {
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("descubre:detail-header-price", {
        detail: { price },
      }),
    );

    return () => {
      window.dispatchEvent(
        new CustomEvent("descubre:detail-header-price", {
          detail: { price: null },
        }),
      );
    };
  }, [price]);

  return null;
}
