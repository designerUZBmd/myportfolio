import AboutClient from "./AboutClient";
import { supabase } from "@/lib/supabase";
import { getProfile } from "@/lib/siteContent";
import fallback from "@/data/siteFallback.json";
import type { AboutSettings } from "@/types/database";

import { unstable_cache } from "next/cache";

// ISR: Cache pre-rendered static HTML at CDN edge for 1 hour; purged instantly via revalidatePath("/about")
export const revalidate = 3600;

// Admin panel to'ldirilmagan yoki baza ulanmagan holat uchun saytdagi so'nggi nusxa
const DEFAULT_SETTINGS: AboutSettings = fallback.about;

const getCachedAboutSettings = unstable_cache(
  async (): Promise<AboutSettings> => {
    try {
      const { data, error } = await supabase
        .from("about_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle();

      if (!error && data) {
        return {
          id: data.id || "default",
          sections:
            Array.isArray(data.sections) && data.sections.length >= 5
              ? data.sections
              : DEFAULT_SETTINGS.sections,
          career_list:
            Array.isArray(data.career_list) && data.career_list.length > 0
              ? data.career_list
              : DEFAULT_SETTINGS.career_list,
          resume_url: data.resume_url || DEFAULT_SETTINGS.resume_url,
          resume_filename:
            data.resume_filename || DEFAULT_SETTINGS.resume_filename,
          telegram_url: data.telegram_url || DEFAULT_SETTINGS.telegram_url,
          telegram_handle:
            data.telegram_handle || DEFAULT_SETTINGS.telegram_handle,
          email: data.email || DEFAULT_SETTINGS.email,
        };
      }
    } catch (err) {
      console.error("About sahifasi sozlamalarini serverda olishda xatolik:", err);
    }
    return DEFAULT_SETTINGS;
  },
  ["about_settings_cache"],
  { revalidate: 3600, tags: ["about"] }
);

export default async function AboutPage() {
  const [settings, { portrait, statement }] = await Promise.all([getCachedAboutSettings(), getProfile()]);
  return <AboutClient settings={settings} portrait={portrait} statement={statement} />;
}
