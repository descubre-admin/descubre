import { CategoryCard } from "@/components/category/CategoryCard";

import { categories } from "@/constants/categories";

export function CategorySection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Explorá Reta
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            ¿Qué estás buscando?
          </h2>

          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Toda la información local organizada para que encuentres lo que
            necesitás de forma rápida y sencilla.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.href}
              category={category}
            />
          ))}
        </div>
      </div>
    </section>
  );
}