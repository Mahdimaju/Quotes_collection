import { connection, NextResponse, type NextRequest } from "next/server";
import { getAllFigures, queryQuotes } from "@/lib/store";

export async function GET(request: NextRequest) {
  await connection();
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!q) {
    const figures = getAllFigures().slice(0, 5);
    const quotes = queryQuotes({}).slice(0, 5);
    return NextResponse.json({ figures, quotes });
  }

  const figures = getAllFigures({ q }).slice(0, 5);
  const quotes = queryQuotes({ q }).slice(0, 6);
  return NextResponse.json({ figures, quotes });
}
