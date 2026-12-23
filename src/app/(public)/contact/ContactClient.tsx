"use client";

import { useState } from "react";
import { useNavTheme } from "@/components/home/useNavTheme";
import WatchingEye from "@/components/contact/WatchingEye";
import type { Contacts } from "@/lib/siteContent";
import "./contact.css";

const SERVICES = ["Web design", "Mobile app", "3D & Spatial", "Branding", "Design system", "Development"];

type Status = "idle" | "submitting" | "success" | "error";

const EMPTY = { name: "", contact: "", message: "" };

export default function ContactClient({ contacts }: { contacts: Contacts }) {
  useNavTheme({ inner: true });
  const [form, setForm] = useState(EMPTY);
  const [services, setServices] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // Keyingi savol oldingisiga javob berilganda chiqadi
  const asksContact = form.name.trim().length >= 2 || form.contact !== "" || form.message !== "";
  const asksMessage = form.contact.trim().length >= 3 || form.message !== "";
  const canSend = form.message.trim() !== "";
  const sent = status === "success";

  const fill = (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const toggle = (service: string) =>
    setServices((prev) => (prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          contact: form.contact.trim(),
          message: form.message.trim(),
          service: services.join(", ") || "General inquiry",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
        return;
      }
      setError(data.error || "Xabar yuborilmadi. Qayta urinib ko'ring.");
    } catch {
      setError("Server bilan aloqa uzildi. Internetni tekshirib, qayta yuboring.");
    }
    setStatus("error");
  };

  const reset = () => {
    setForm(EMPTY);
    setServices([]);
    setStatus("idle");
  };

  return (
    <main className="ov contact" data-nav-theme="light">
      <h1 className="contact__title" aria-live="polite">
        <span key={sent ? "sent" : "ask"}>{sent ? "Rahmat!" : "Gaplashamizmi?"}</span>
      </h1>

      <div className="contact__body">
        {sent ? (
          <div className="contact__sent">
            <p>{form.name.trim()}, xabaringiz yetib keldi. Tez orada javob yozaman.</p>
            <button type="button" className="contact__send" onClick={reset}>
              Yana xabar yozish
            </button>
          </div>
        ) : (
          <form className="contact__form" onSubmit={submit}>
            <label className="contact__line">
              <span>Ismim</span>
              <input value={form.name} onChange={fill("name")} autoComplete="name" required placeholder="Ismingiz" />
            </label>
            {asksContact && (
              <label className="contact__line">
                <span>Menga yozing</span>
                <input
                  value={form.contact}
                  onChange={fill("contact")}
                  required
                  placeholder="Telegram, email yoki telefon"
                />
              </label>
            )}
            {asksMessage && (
              <label className="contact__line">
                <span>Loyiham</span>
                <textarea
                  value={form.message}
                  onChange={fill("message")}
                  required
                  rows={2}
                  placeholder="G'oya, maqsad yoki savol"
                />
              </label>
            )}
            {canSend && (
              <div className="contact__finish">
                <div className="contact__services" role="group" aria-label="Kerakli xizmatlar">
                  {SERVICES.map((service) => (
                    <button
                      key={service}
                      type="button"
                      aria-pressed={services.includes(service)}
                      onClick={() => toggle(service)}
                    >
                      {service}
                    </button>
                  ))}
                </div>
                <button type="submit" className="contact__send" disabled={status === "submitting"}>
                  {status === "submitting" ? "Yuborilmoqda" : "Jo'natish"}
                </button>
              </div>
            )}
            {error && (
              <p className="contact__error" role="alert">
                {error}
              </p>
            )}
          </form>
        )}
        <WatchingEye closed={sent} />
      </div>

      <div className="cells contact__dock">
        <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
        <a href={contacts.telegram_url} target="_blank" rel="noopener">
          Telegram
        </a>
      </div>
    </main>
  );
}
