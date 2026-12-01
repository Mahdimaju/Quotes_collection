import { Suspense } from "react";
import { connection } from "next/server";
import { AmbientDivider } from "@/components/AmbientDivider";
import { HeroQuote } from "@/components/HeroQuote";
import { HomeFeed } from "@/components/HomeFeed";
import { getSessionUserId } from "@/lib/auth";
import { getQuoteOfTheDay, queryQuotes } from "@/lib/store";
import type { SourceType } from "@/lib/types";

function HomeLoadingSkeleton() {
  return (
    <div className="editorial-container py-10" aria-busy="true" aria-label="Memuat arsip kutipan">
      <div className="border-y border-[var(--border-subtle)] py-16">
        <div className="archival-skeleton mx-auto h-4 w-44" />
        <div className="archival-skeleton mx-auto mt-6 h-10 w-full max-w-2xl" />
        <div className="archival-skeleton mx-auto mt-3 h-10 w-4/5 max-w-xl" />
        <div className="archival-skeleton mx-auto mt-6 h-4 w-52" />
      </div>
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="archival-skeleton h-64 w-full" />
        <div className="archival-skeleton h-64 w-full" />
        <div className="archival-skeleton h-64 w-full" />
        <div className="archival-skeleton h-64 w-full" />
      </div>
    </div>
  );
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await connection();
  const [params, userId] = await Promise.all([searchParams, getSessionUserId()]);
  const now = new Date();
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const [heroQuote, quotes] = await Promise.all([
    getQuoteOfTheDay(userId, now),
    queryQuotes({}, userId),
  ]);

  const initialTopic = typeof params.topic === "string" ? params.topic : "";
  const initialEra = typeof params.era === "string" ? params.era : "";
  const initialQuery = typeof params.q === "string" ? params.q : "";
  const rawSource = typeof params.source === "string" ? params.source : "all";
  const initialSource: "all" | SourceType =
    rawSource === "archive" || rawSource === "community" ? rawSource : "all";

  return (
    <>
      {heroQuote ? <HeroQuote quote={heroQuote} dateLabel={dateLabel} /> : null}
      <AmbientDivider monogram="I" label="Jelajah Arsip & Suara Pembaca" />
      <HomeFeed
        quotes={quotes}
        initialTopic={initialTopic}
        initialEra={initialEra}
        initialQuery={initialQuery}
        initialSource={initialSource}
      />
    </>
  );
}

export default function HomePage(props: PageProps<"/">) {
  return (
    <Suspense fallback={<HomeLoadingSkeleton />}>
      <HomeContent searchParams={props.searchParams} />
    </Suspense>
  );
}
