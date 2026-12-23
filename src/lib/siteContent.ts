import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import savedContacts from "@/data/contacts.json";
import home from "@/data/homeFallback.json";

export type Contacts = typeof savedContacts;

/** Bo'sh maydonlar o'rniga saqlangan nusxadagi qiymatni qo'yadi */
function withSpare<T extends Record<string, string>>(spare: T, row: Partial<T>): T {
  const filled = Object.entries(row).filter(([, value]) => value);
  return { ...spare, ...Object.fromEntries(filled) };
}

const readContacts = unstable_cache(
  async () => {
    const { data, error } = await supabase
      .from("about_settings")
      .select("email, telegram_url, telegram_handle, resume_url")
      .eq("id", "default")
      .maybeSingle();
    // Xato keshga tushmasligi kerak, shuning uchun tashqarida ushlanadi
    if (error) throw error;
    return data;
  },
  ["site_contacts"],
  { revalidate: 3600, tags: ["about"] }
);

/** Email, Telegram va rezyume: admin paneldagi About bo'limidan */
export async function getContacts(): Promise<Contacts> {
  const row = await readContacts().catch(() => null);
  return withSpare(savedContacts, row ?? {});
}

const readProfile = unstable_cache(
  async () => {
    const { data, error } = await supabase
      .from("home_settings")
      .select("hero_image, footer_statement")
      .eq("id", "default")
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  ["site_profile"],
  { revalidate: 3600, tags: ["home"] }
);

/** Portret va footer matni: admin paneldagi Bosh sahifa bo'limidan */
export async function getProfile(): Promise<{ portrait: string; statement: string }> {
  const row = await readProfile().catch(() => null);
  const { hero_image, footer_statement } = home.settings;
  const profile = withSpare({ hero_image, footer_statement }, row ?? {});
  return { portrait: profile.hero_image, statement: profile.footer_statement };
}
