"use client";

import Link from "next/link";
import { useNavigation } from "@/hooks/useNavigation";
import { sizedImage } from "@/lib/imageUrl";
import type { HomeBrand } from "./types";

export default function HomeBrands({ label, brands }: { label: string; brands: HomeBrand[] }) {
  const { handleNavigation } = useNavigation();
  return (
    <section className="brands" data-nav-theme="light">
      <h2 className="brands__label">{label}</h2>
      <ul className="brands__grid">
        {brands.map((brand) => (
          <li key={brand.id}>
            {brand.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sizedImage(brand.logo_url, 480)} alt={brand.name} loading="lazy" decoding="async" />
            ) : (
              <span>{brand.name}</span>
            )}
          </li>
        ))}
        <li className="brands__you">
          <Link href="/contact" onClick={handleNavigation("/contact")}>
            Sizning brendingiz
          </Link>
        </li>
      </ul>
    </section>
  );
}
