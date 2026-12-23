"use client";

import Link from "next/link";
import { useNavigation } from "@/hooks/useNavigation";
import { useNavTheme } from "@/components/home/useNavTheme";
import type { PortfolioCase } from "@/types/database";
import CaseOpening from "@/components/ov/CaseOpening";
import NextCase from "@/components/ov/NextCase";
import CoverMedia from "@/components/ov/CoverMedia";
import LoopVideo from "@/components/ov/LoopVideo";
import { shotsOf } from "@/data/caseShots";
import { coverOf } from "@/data/covers";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";
import "./CaseClient.css";

type CategoryRef = { title: string; slug: string };

export type NextCaseItem = Pick<PortfolioCase, "slug" | "title" | "cover_url"> & {
  categories?: CategoryRef | CategoryRef[] | null;
};

const categoryOf = ({ categories }: Pick<NextCaseItem, "categories">) =>
  Array.isArray(categories) ? categories[0] : categories;

export default function CaseClient({
  item,
  nextCase,
}: {
  item: PortfolioCase;
  nextCase?: NextCaseItem | null;
}) {
  useNavTheme({ inner: true });
  const { handleNavigation } = useNavigation();
  const cover = coverOf({ href: item.slug });
  const category = categoryOf(item);
  const sections = (item.sections ?? []).filter((section) => section.content?.trim());
  const shots = shotsOf(item.slug);
  const gallery = item.gallery ?? [];

  return (
    <main className="ov case">
      <CaseOpening title={item.title} cover={cover}>
        <CoverMedia
          cover={cover}
          url={item.cover_url}
          type={item.cover_type}
          alt={`${item.title} muqovasi`}
          eager
        />
      </CaseOpening>

      <section className="case__intro" data-nav-theme="light">
        <dl className="case__facts">
          {category && (
            <div>
              <dt>Yo&apos;nalish</dt>
              <dd>{category.title}</dd>
            </div>
          )}
          {item.year && (
            <div>
              <dt>Yil</dt>
              <dd>{item.year}</dd>
            </div>
          )}
        </dl>
        {item.excerpt && <p className="case__excerpt">{item.excerpt}</p>}
        {sections.map((section, i) => (
          <div key={i} className="case__section">
            {section.title !== item.excerpt && <h2>{section.title}</h2>}
            <p>{section.content}</p>
          </div>
        ))}
      </section>

      {shots.length + gallery.length > 0 && (
        <section className="case__gallery" data-nav-theme="light" aria-label="Loyiha ekranlari">
          {shots.map((shot) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={shot.src}
              src={shot.src}
              srcSet={shot.srcSet}
              sizes="100vw"
              width={2240}
              height={1400}
              alt={shot.alt}
              loading="lazy"
              decoding="async"
            />
          ))}
          {gallery.map((media, i) =>
            media.type === "video" ? (
              <LoopVideo key={i} src={media.url} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={sizedImage(media.url, 1920)}
                srcSet={sizedSrcSet(media.url, [900, 1920, 2880])}
                sizes="100vw"
                alt={`${item.title}, ${i + 1}-ekran`}
                loading="lazy"
                decoding="async"
              />
            )
          )}
        </section>
      )}

      {nextCase && (
        <NextCase
          title={nextCase.title}
          href={`/portfolio/${categoryOf(nextCase)?.slug ?? "design"}/${nextCase.slug}`}
          url={nextCase.cover_url}
        />
      )}
      <nav className="cells cells--stack case__end" data-nav-hide="" data-nav-theme="dark" aria-label="Sahifa oxiri">
        <Link href="/portfolio" onClick={handleNavigation("/portfolio")}>
          Barcha loyihalar
        </Link>
        <Link href="/contact" onClick={handleNavigation("/contact")}>
          Gaplashamizmi?
        </Link>
        <a href="https://t.me/obloqulo_v" target="_blank" rel="noopener">
          Telegram
        </a>
      </nav>
    </main>
  );
}
