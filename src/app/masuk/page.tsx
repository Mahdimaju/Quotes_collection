import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AuthForm } from "@/components/AuthForm";
import { getSessionUserId } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Masuk & Daftar",
  description:
    "Masuk ke akun Loka Hikmah untuk menyimpan kutipan favorit dan menerbitkan refleksi Anda di Suara Pengguna.",
};

async function AuthGate({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await connection();
  const [userId, params] = await Promise.all([getSessionUserId(), searchParams]);
  const nextPath =
    typeof params.next === "string" && params.next.startsWith("/")
      ? params.next
      : "/";
  if (userId) {
    redirect(nextPath);
  }
  return <AuthForm nextPath={nextPath} />;
}

export default function LoginPage(props: PageProps<"/masuk">) {
  return (
    <div className="editorial-container py-12 sm:py-16">
      <header className="mx-auto mb-8 max-w-md text-center">
        <p className="text-[0.75rem] font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
          Ruang Pembaca
        </p>
        <h1 className="mt-2 font-serif text-[2rem] font-medium text-[var(--text-primary)]">
          Masuk ke Loka Hikmah
        </h1>
        <p className="mt-2 text-[0.9375rem] text-[var(--text-secondary)]">
          Simpan kutipan pilihan, susun rak bacaan pribadi, dan bagikan suara Anda.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="mx-auto max-w-md" aria-busy="true">
            <div className="archival-skeleton h-96 w-full" />
          </div>
        }
      >
        <AuthGate searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
