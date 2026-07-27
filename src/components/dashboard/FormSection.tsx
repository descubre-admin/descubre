import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type FormSectionProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
};

export function FormSection({
  title,
  description,
  icon: Icon,
  children,
}: FormSectionProps) {
  return (
    <Card className="gap-0 rounded-2xl border-0 bg-white py-0 shadow-sm ring-1 ring-slate-200/80">
      <CardHeader className="border-b border-slate-100 px-5 py-5 sm:px-7">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Icon className="size-5" />
          </div>

          <div>
            <CardTitle className="text-lg font-semibold text-slate-950">
              {title}
            </CardTitle>
            <CardDescription className="mt-1 leading-6 text-slate-600">
              {description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 px-5 py-6 sm:px-7 sm:py-7">
        {children}
      </CardContent>
    </Card>
  );
}
