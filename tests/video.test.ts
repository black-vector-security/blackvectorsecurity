import { describe, expect, it } from "vitest";
import { videoEmbed } from "@/lib/video";

describe("videoEmbed", () => {
  it("embeds YouTube watch, short and youtu.be links with the privacy domain", () => {
    for (const u of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://www.youtube.com/shorts/dQw4w9WgXcQ"])
      expect(videoEmbed(u)).toEqual({ kind: "frame", src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0" });
  });
  it("embeds Vimeo, including unlisted links with a hash", () => {
    expect(videoEmbed("https://vimeo.com/123456789")).toEqual({ kind: "frame", src: "https://player.vimeo.com/video/123456789" });
    expect(videoEmbed("https://vimeo.com/123456789/abcdef1234")).toEqual({ kind: "frame", src: "https://player.vimeo.com/video/123456789?h=abcdef1234" });
  });
  it("plays direct mp4/webm files and ignores everything else", () => {
    expect(videoEmbed("https://cdn.example.com/a/b.mp4")).toEqual({ kind: "file", src: "https://cdn.example.com/a/b.mp4" });
    expect(videoEmbed("https://example.com/page")).toBeNull();
  });
  it("rejects non-https, scripts and lookalike hosts", () => {
    for (const u of ["http://youtu.be/dQw4w9WgXcQ", "javascript:alert(1)", "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ", "https://evil.com/?v=dQw4w9WgXcQ", "", undefined])
      expect(videoEmbed(u as string)).toBeNull();
  });
});
