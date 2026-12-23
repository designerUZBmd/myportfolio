import CaseClient from "./CaseClient";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getContacts } from "@/lib/siteContent";
import fallback from "@/data/siteFallback.json";
import type { PortfolioCase } from "@/types/database";

// Baza ulanmagan (masalan, .env.local'siz lokal ko'rik) holat uchun zaxira nusxa
const SPARE = fallback.portfolio.items as unknown as PortfolioCase[];
// PostgREST: so'rov ishladi, lekin bunday yozuv yo'q
const NO_ROWS = "PGRST116";

type Props = {
  params: Promise<{
    category: string;
    slug: string;
  }>;
};

async function getCase(slug: string): Promise<PortfolioCase | null> {
  const { data, error } = await supabase
    .from("portfolio_cases")
    .select(`*, categories ( title, slug )`)
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error && error.code !== NO_ROWS) return SPARE.find((c) => c.slug === slug) ?? null;
  return data;
}

async function getNextCase(currentSlug: string) {
  const { data: rows, error } = await supabase
    .from("portfolio_cases")
    .select(`id, slug, title, cover_url, gallery, categories ( title, slug )`)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  const data = error ? SPARE : rows;

  if (!data || data.length <= 1) return null;

  const currentIndex = data.findIndex((c) => c.slug === currentSlug);
  if (currentIndex === -1) return null;

  const nextIndex = (currentIndex + 1) % data.length;
  return data[nextIndex];
}

export const revalidate = 3600;

export async function generateStaticParams() {
  const { data } = await supabase
    .from("portfolio_cases")
    .select("slug, categories ( slug )")
    .eq("is_published", true);

  if (!data) return [];

  const results: { category: string; slug: string }[] = [];

  for (const item of data) {
    const rawCat = item.categories;
    const catSlug = Array.isArray(rawCat)
      ? rawCat[0]?.slug
      : (rawCat as { slug?: string } | null)?.slug;

    if (catSlug && item.slug) {
      results.push({
        category: catSlug,
        slug: item.slug,
      });
    }
  }

  return results;
}

export default async function Page({ params }: Props) {
  const { slug } = await params;

  const item = await getCase(slug);

  if (!item) notFound();

  const [nextCase, contacts] = await Promise.all([getNextCase(slug), getContacts()]);

  return <CaseClient key={slug} item={item} nextCase={nextCase} contacts={contacts} />;
}
