"use client";

import type { AboutSettings } from "@/types/database";
import { useNavTheme } from "@/components/home/useNavTheme";
import HomeFooter from "@/components/home/HomeFooter";
import Lens from "@/components/home/Lens";
import AboutChapter, { type ChapterTone } from "@/components/about/AboutChapter";
import home from "@/data/homeFallback.json";
import "./about.css";

const TONES: ChapterTone[] = ["paper", "cobalt", "flame", "ink", "sky"];

export default function AboutClient({ settings }: { settings: AboutSettings }) {
  useNavTheme({ inner: true });

  return (
    <main className="ov about">
      <header className="about__hero" data-nav-theme="light">
        <h1>
          {["Muhammad", "Obloqulov"].map((name) => (
            <span key={name}>
              <span>{name}</span>{" "}
            </span>
          ))}
        </h1>
        <Lens className="about__portrait" src={home.settings.hero_image} alt="Muhammad Obloqulov" sizes="50vw" />
      </header>

      {settings.sections.map((section, i) => (
        <AboutChapter key={section.id} section={section} tone={TONES[i % TONES.length]} />
      ))}

      <section className="career" data-nav-theme="light">
        <h2>Qayerda ishlaganman</h2>
        <ol>
          {settings.career_list.map((job, i) => (
            <li key={i}>
              <span className="career__company">{job.company}</span>
              <span>{job.role}</span>
              <span>{job.year}</span>
            </li>
          ))}
        </ol>
        <a className="career__resume" href={settings.resume_url} target="_blank" rel="noopener">
          <span>Rezyumeni ochish</span>
          <span>PDF</span>
        </a>
      </section>

      <HomeFooter statement={home.settings.footer_statement} contacts={settings} />
    </main>
  );
}
