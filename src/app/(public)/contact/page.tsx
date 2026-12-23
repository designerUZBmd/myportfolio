import ContactClient from "./ContactClient";
import { getContacts } from "@/lib/siteContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — Obloqulov Muhammad",
  description:
    "Yangi loyiha, hamkorlik yoki maslahat uchun bog'laning. UX/UI dizayn, 3D va raqamli mahsulotlar.",
};

export const revalidate = 3600;

export default async function Contact() {
  return <ContactClient contacts={await getContacts()} />;
}
