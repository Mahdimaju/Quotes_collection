import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { ComposeQuoteForm } from "@/components/ComposeQuoteForm";
import { getSessionUserId } from "@/lib/auth";
import { getProfileById } from "@/lib/store";

export const metadata: Metadata = {
  title: "Tulis Kutipan",
  description:
    "Tuliskan refleksi atau kutipan orisinal Anda untuk diterbitkan ke ruang Suara Pengguna Loka Hikmah.",
};

async function ComposeGate() {
  await connection();
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/masuk?next=/tulis");
  }
  const user = await getProfileById(userId);
  if (!user) {
    redirect("/masuk?next=/tulis");
  }
  return <ComposeQuoteForm user={user} />;
}

export default function WriteQuotePage() {
  return (
    <div className="editorial-container py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="text-[0.75rem] font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
          Suara Pengguna
        </p>
        <h1 className="mt-2 font-serif text-[1.75rem] leading-[1.25] font-medium text-[var(--text-primary)] sm:text-[2.25rem]">
          Tulis Kutipan Baru
        </h1>
        <p className="mt-2 text-[0.9375rem] leading-[1.6] text-[var(--text-secondary)]">
          Susun kalimat refleksi Anda di sisi kiri dan amati tampilannya secara langsung
          sebelum diterbitkan.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2" aria-busy="true">
            <div className="archival-skeleton h-96 w-full" />
            <div className="archival-skeleton h-72 w-full" />
          </div>
        }
      >
        <ComposeGate />
      </Suspense>
    </div>
  );
}
