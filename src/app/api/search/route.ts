import { connection, NextResponse, type NextRequest } from "next/server";
import { getAllFigures, queryQuotes } from "@/lib/store";

export async function GET(request: NextRequest) {
  await connection();
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!q) {
    const [allFigures, allQuotes] = await Promise.all([
      getAllFigures(),
      queryQuotes({}),
    ]);
    return NextResponse.json({
      figures: allFigures.slice(0, 5),
      quotes: allQuotes.slice(0, 5),
    });
  }

  const [matchedFigures, matchedQuotes] = await Promise.all([
    getAllFigures({ q }),
    queryQuotes({ q }),
  ]);
  return NextResponse.json({
    figures: matchedFigures.slice(0, 5),
    quotes: matchedQuotes.slice(0, 6),
  });
}
