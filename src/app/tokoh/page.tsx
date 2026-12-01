import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { AmbientDivider } from "@/components/AmbientDivider";
import { FiguresDirectory } from "@/components/FiguresDirectory";
import { getAllFigures } from "@/lib/store";

export const metadata: Metadata = {
  title: "Direktori Tokoh",
  description:
    "Telusuri daftar filsuf, ilmuwan, dan pemikir lintas era beserta arsip kutipan terkurasi mereka di Loka Hikmah.",
};

async function FiguresContent() {
  await connection();
  const figures = await getAllFigures();
  return <FiguresDirectory figures={figures} />;
}

export default function FiguresPage() {
  return (
    <div className="editorial-container py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-[0.75rem] font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
          Arsip Tokoh
        </p>
        <h1 className="mt-2 font-serif text-[1.75rem] leading-[1.25] font-medium text-[var(--text-primary)] sm:text-[2.25rem]">
          Direktori Filsuf &amp; Ilmuwan
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-[1.6] text-[var(--text-secondary)]">
          Himpunan pemikir lintas peradaban dari Yunani Kuno, Zaman Keemasan Islam,
          Renaisans, Pencerahan, hingga era Modern beserta catatan karya rujukannya.
        </p>
      </header>

      <AmbientDivider monogram="II" label="Katalog Pemikir Lintas Zaman" />

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-busy="true">
            <div className="archival-skeleton h-36 w-full" />
            <div className="archival-skeleton h-36 w-full" />
            <div className="archival-skeleton h-36 w-full" />
            <div className="archival-skeleton h-36 w-full" />
          </div>
        }
      >
        <FiguresContent />
      </Suspense>
    </div>
  );
}
