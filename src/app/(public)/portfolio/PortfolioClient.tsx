"use client";

import { useState } from "react";
import Link from "next/link";
import { useNavigation } from "@/hooks/useNavigation";
import { useNavTheme } from "@/components/home/useNavTheme";
import HomeFooter from "@/components/home/HomeFooter";
import CoverMedia from "@/components/ov/CoverMedia";
import EyeReveal from "@/components/ov/EyeReveal";
import { coverOf, phoneCoverOf, toneOf } from "@/data/covers";
import type { GalleryMedia } from "@/types/database";
import type { Contacts } from "@/lib/siteContent";
import "./portfolio.css";

export interface Category {
  id: string;
  title: string;
  slug: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  slug: string;
  year?: number | string | null;
  cover_url?: string | null;
  cover_type?: string | null;
  gallery?: GalleryMedia[] | null;
  categories?: { title: string; slug: string } | { title: string; slug: string }[] | null;
}

type Span = "full" | "major" | "minor";

const categoryOf = (item: PortfolioItem) =>
  Array.isArray(item.categories) ? item.categories[0] : item.categories;

/** Ritm: to'liq qator, 7+5, 5+7. Juftsiz qolgan loyiha to'liq qatorga chiqadi. */
function spansFor(count: number): Span[] {
  const rhythm: Span[][] = [["full"], ["major", "minor"], ["minor", "major"]];
  const spans: Span[] = [];
  for (let row = 0; spans.length < count; row++) {
    const next = rhythm[row % rhythm.length];
    spans.push(...(spans.length + next.length > count ? (["full"] as Span[]) : next));
  }
  return spans;
}

export default function PortfolioClient({
  categories,
  items,
  activeCategory,
  contacts,
}: {
  categories: Category[];
  items: PortfolioItem[];
  activeCategory?: string;
  contacts: Contacts;
}) {
  useNavTheme({ inner: true });
  const { handleNavigation } = useNavigation();
  const [active, setActive] = useState(activeCategory ?? "");

  const choose = (slug: string) => {
    setActive(slug);
    window.history.replaceState(null, "", slug ? `/portfolio?category=${slug}` : "/portfolio");
  };

  const countOf = (slug: string) => items.filter((item) => categoryOf(item)?.slug === slug).length;
  const filters = [
    { slug: "", title: "Hammasi", count: items.length },
    ...categories
      .map(({ slug, title }) => ({ slug, title, count: countOf(slug) }))
      .filter((filter) => filter.count > 0),
  ];
  const shown = active ? items.filter((item) => categoryOf(item)?.slug === active) : items;
  const spans = spansFor(shown.length);

  return (
    <main className="ov works">
      <header className="masthead" data-nav-theme="light">
        <h1 className="masthead__word works__word">
          <span>Loyihalar</span>
        </h1>
        <div className="cells works__filters" role="group" aria-label="Yo'nalish bo'yicha saralash">
          {filters.map((filter) => (
            <button
              key={filter.slug}
              type="button"
              aria-pressed={active === filter.slug}
              onClick={() => choose(filter.slug)}
            >
              <span>{filter.title}</span>
              <span>{filter.count}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="works__grid" data-nav-theme="light">
        {shown.map((item, i) => {
          const category = categoryOf(item);
          const href = `/portfolio/${category?.slug ?? "design"}/${item.slug}`;
          const cover = coverOf(item.slug, item.cover_url, phoneCoverOf(item.gallery));
          return (
            <Link
              key={`${active}-${item.id}`}
              href={href}
              onClick={handleNavigation(href)}
              className={`work work--${spans[i]}`}
            >
              <EyeReveal className="work__frame" ring={toneOf(cover).background}>
                <CoverMedia
                  cover={cover}
                  type={item.cover_type === "video" ? "video" : "image"}
                  frame={spans[i] === "minor" ? "tall" : "wide"}
                  sizes={spans[i] === "full" ? "100vw" : "(max-width: 992px) 100vw, 58vw"}
                  eager={i === 0}
                />
              </EyeReveal>
              <span className="work__caption">
                <span className="work__title">{item.title}</span>
                <span className="work__meta">
                  {category?.title}
                  {item.year ? `, ${item.year}` : ""}
                </span>
              </span>
            </Link>
          );
        })}
        {shown.length === 0 && <p className="works__empty">Bu yo&apos;nalishda hozircha loyiha yo&apos;q.</p>}
      </div>

      <HomeFooter statement="Keyingi loyiha sizniki bo'lishi mumkin. Yozing, gaplashamiz." contacts={contacts} />
    </main>
  );
}
