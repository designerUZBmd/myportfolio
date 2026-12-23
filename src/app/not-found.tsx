"use client";

import Link from "next/link";
import { useNavigation } from "@/hooks/useNavigation";
import { useNavTheme } from "@/components/home/useNavTheme";

export default function NotFound() {
  useNavTheme({ inner: true });
  const { handleNavigation } = useNavigation();
  return (
    <main className="ov lost" data-nav-theme="light">
      <h1>Bunday sahifa yo&apos;q</h1>
      <nav className="cells" aria-label="Boshqa sahifalar">
        <Link href="/portfolio" onClick={handleNavigation("/portfolio")}>
          Loyihalarni ko&apos;rish
        </Link>
        <Link href="/" onClick={handleNavigation("/")}>
          Bosh sahifa
        </Link>
      </nav>
    </main>
  );
}
