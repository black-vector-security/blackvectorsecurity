import Image from "next/image";

const LAYERS = 26;            // slices that build the metal edge
const THICKNESS = 0.08;       // edge thickness as a share of the logo width (about 6.4px at 80px): slim, like an insignia
const DISC = "11.5%";         // the badge disc occupies the middle ~77% of the logo image

/**
 * The logo as a solid metal medallion. A reeded steel edge is built from stacked discs, the logo is struck on both faces with
 * stepped relief, and light and shade move across the faces and edge as it turns, so thickness and depth read during the spin.
 * Pure CSS 3D (no libraries). Sized by its parent; designed for an 80px box.
 */
export function Medallion({ size = 272 }: { size?: number }) {
  const T = THICKNESS * size, k = size / 80;
  const edge = Array.from({ length: LAYERS }, (_, i) => (i / (LAYERS - 1) - 0.5) * T);
  const face = (z: number, back = false) => `${back ? "rotateY(180deg) " : ""}translateZ(${z}px)`;
  return (
    <div className="medal" aria-hidden style={{ width: size, height: size, perspective: size * 5.25, ["--k" as string]: k }}>
      <div className="medal-tilt">
        <div className="medal-spin">
          {edge.map((z, i) => (
            <span key={i} className="medal-edge" style={{ inset: DISC, transform: `translateZ(${z}px)` }} />
          ))}
          {[false, true].map((back) => (
            <div key={String(back)} className="medal-face" style={{ transform: face(T / 2, back) }}>
              {/* stepped relief: raised details sit slightly above the base plate */}
              <Image src="/brand/black-vector-logo.webp" alt="" width={640} height={640} sizes="640px" quality={95} className="absolute inset-0 h-full w-full" style={{ transform: `translateZ(${-0.5 * k}px)`, filter: "brightness(.9)" }} />
              <Image src="/brand/black-vector-logo.webp" alt="" width={640} height={640} sizes="640px" quality={95} className="absolute inset-0 h-full w-full" style={{ transform: `translateZ(${0.7 * k}px) scale(.99)`, opacity: 0.9 }} />
              <Image src="/brand/black-vector-logo.webp" alt="" width={640} height={640} sizes="640px" quality={95} className="absolute inset-0 h-full w-full" style={{ transform: `translateZ(${1.4 * k}px) scale(.985)`, opacity: 0.8 }} />
              <span className="medal-bevel" style={{ inset: DISC }} />
              <span className="medal-sheen" style={{ inset: DISC }} />
              <span className="medal-shade" style={{ inset: DISC }} />
            </div>
          ))}
        </div>
      </div>
      <span className="medal-ground" />
    </div>
  );
}
