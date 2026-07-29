import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { Category } from "@/types/category";

type CategoryCardProps = {
  category: Category;
};

export function CategoryCard({
  category,
}: CategoryCardProps) {
  const Icon = category.icon;

  return (
    <Link
      href={category.href}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <Card className="h-full transition duration-200 group-hover:-translate-y-1 group-hover:shadow-md">
        <CardHeader>
          <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
            <Icon className="size-6" />
          </div>

          <CardTitle className="text-xl">
            {category.name}
          </CardTitle>

          <CardDescription className="leading-6">
            {category.description}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            Explorar

            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}