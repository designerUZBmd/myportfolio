"use client";

import "./page.css";
import type { HomeSettings } from "@/types/database";
import type { HomeBrand, HomeDirection, HomeProject } from "@/components/home/types";
import type { Contacts } from "@/lib/siteContent";
import fallback from "@/data/homeFallback.json";
import HomeStage from "@/components/home/HomeStage";
import HomeStatement from "@/components/home/HomeStatement";
import HomeDirections from "@/components/home/HomeDirections";
import HomeOrbit from "@/components/home/HomeOrbit";
import HomeBrands from "@/components/home/HomeBrands";
import HomeFooter from "@/components/home/HomeFooter";
import { useNavTheme } from "@/components/home/useNavTheme";

interface HomeClientProps {
  initialSettings: HomeSettings | null;
  initialProjects?: HomeProject[];
  initialDirections?: HomeDirection[];
  initialBrands?: HomeBrand[];
  contacts: Contacts;
}

const filled = <T,>(list: T[] | undefined | null, spare: T[]): T[] =>
  list && list.length > 0 ? list : spare;

export default function HomeClient({
  initialSettings: s,
  initialProjects,
  initialDirections,
  initialBrands,
  contacts,
}: HomeClientProps) {
  useNavTheme();
  const spare = fallback.settings;
  const portrait = s?.hero_image || spare.hero_image;
  const showcase = filled(s?.directions_marquee_images, spare.directions_marquee_images);
  // Bosh sahifada faqat oxirgi 4 ta loyiha, qolgani Portfolio sahifasida
  const projects = filled(initialProjects, fallback.projects).slice(0, 4);

  return (
    <main className="home">
      <HomeStage projects={projects} bio={s?.hero_bio || spare.hero_bio} portrait={portrait} />
      <HomeStatement
        text={s?.process_text || spare.process_text}
        images={filled(s?.process_images, spare.process_images).slice(0, 3)}
        portrait={portrait}
      />
      <HomeDirections items={filled(initialDirections, fallback.directions)} />
      <HomeOrbit
        text={s?.directions_statement || spare.directions_statement}
        images={showcase}
      />
      <HomeBrands
        label={(s?.brands_label || spare.brands_label).replace(/\s*\/\s*$/, "")}
        brands={filled(initialBrands, fallback.brands)}
      />
      <HomeFooter statement={s?.footer_statement || spare.footer_statement} contacts={contacts} />
    </main>
  );
}
