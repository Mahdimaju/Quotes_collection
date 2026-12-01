import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CollectionsTabs } from "@/components/CollectionsTabs";
import { getSessionUserId } from "@/lib/auth";
import { getUserCollections } from "@/lib/store";

export const metadata: Metadata = {
  title: "Koleksi Saya",
  description: "Daftar kutipan yang Anda simpan dan apresiasi di Loka Hikmah.",
};

async function KoleksiContent() {
  await connection();
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/masuk?next=/koleksi");
  }
  const { bookmarked, liked } = await getUserCollections(userId);
  return <CollectionsTabs bookmarked={bookmarked} liked={liked} />;
}

export default function CollectionsPage() {
  return (
    <div className="editorial-container py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="text-[0.75rem] font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
          Rak Bacaan Pribadi
        </p>
        <h1 className="mt-2 font-serif text-[1.75rem] leading-[1.25] font-medium text-[var(--text-primary)] sm:text-[2.25rem]">
          Koleksi Kutipan
        </h1>
        <p className="mt-2 text-[0.9375rem] text-[var(--text-secondary)]">
          Kutipan pilihan yang Anda simpan untuk dibaca ulang serta catatan yang pernah
          Anda beri apresiasi.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2" aria-busy="true">
            <div className="archival-skeleton h-56 w-full" />
            <div className="archival-skeleton h-56 w-full" />
          </div>
        }
      >
        <KoleksiContent />
      </Suspense>
    </div>
  );
}
