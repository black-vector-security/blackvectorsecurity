/** Plays YouTube, Vimeo and direct .mp4/.webm links inside a lesson. Any other link stays a normal "Watch video" button. */
export function videoEmbed(u?: string): { kind: "frame" | "file"; src: string } | null {
  if (!u || !/^https:\/\//i.test(u)) return null;
  let url: URL; try { url = new URL(u); } catch { return null; }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const yt = host === "youtu.be" ? url.pathname.slice(1) : ["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)
    ? (url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/") ? url.pathname.split("/")[2] : url.searchParams.get("v")) : null;
  if (yt && /^[\w-]{6,20}$/.test(yt)) return { kind: "frame", src: `https://www.youtube-nocookie.com/embed/${yt}?rel=0` };
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const parts = url.pathname.split("/").filter(Boolean); const id = parts.find((p) => /^\d{5,}$/.test(p));
    const hash = url.searchParams.get("h") ?? parts.find((p) => /^[a-f0-9]{8,}$/i.test(p) && p !== id);
    if (id) return { kind: "frame", src: `https://player.vimeo.com/video/${id}${hash ? `?h=${encodeURIComponent(hash)}` : ""}` };
  }
  if (/\.(mp4|webm)$/i.test(url.pathname)) return { kind: "file", src: u };
  return null;
}
