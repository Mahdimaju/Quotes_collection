import { ImageResponse } from "next/og";
import { getQuoteById } from "@/lib/store";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getQuoteById(id);

  const text = quote
    ? quote.content
    : "Arsip kutipan filsuf, ilmuwan, dan ruang suara pembaca modern.";
  const author = quote ? quote.authorName : "Loka Hikmah";
  const meta = quote ? quote.authorMeta : "Arsip Literatur & Refleksi";
  const badge =
    quote?.sourceType === "community" ? "SUARA PENGGUNA" : "ARSIP TOKOH";
  const isArchive = quote?.sourceType !== "community";

  const fontSize = text.length > 210 ? 32 : text.length > 120 ? 38 : 46;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F9F7F2",
          color: "#1C1917",
          padding: "56px 72px",
          border: "16px solid #E8E2D5",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 28,
              fontWeight: 600,
              color: "#1C1917",
              fontFamily: "Georgia, serif",
            }}
          >
            Loka Hikmah
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.06em",
              padding: "8px 16px",
              borderRadius: 6,
              backgroundColor: isArchive ? "#EBF2EE" : "#F7EFE2",
              color: isArchive ? "#2C4A3E" : "#7D521B",
            }}
          >
            {badge}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: "100%",
          }}
        >
          <span
            style={{
              fontSize,
              lineHeight: 1.4,
              fontFamily: "Georgia, serif",
              color: "#1C1917",
            }}
          >
            &ldquo;{text}&rdquo;
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            borderTop: "1px solid #D1C7B7",
            paddingTop: 20,
          }}
        >
          <span style={{ fontSize: 26, fontWeight: 600, color: "#8C3B2B" }}>
            {author}
          </span>
          <span style={{ fontSize: 20, color: "#57534E" }}>{meta}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
