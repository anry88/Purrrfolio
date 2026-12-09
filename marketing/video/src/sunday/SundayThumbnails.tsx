import { AbsoluteFill, Img, staticFile } from "remotion";

const base: React.CSSProperties = {
  fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
  background: "#17233d",
};

export const SundayThumbnailPack: React.FC = () => (
  <AbsoluteFill style={base}>
    <Img
      src={staticFile("host/purrrfolio-anchor-pack.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(90deg, rgba(18,30,51,.88), rgba(18,30,51,.18) 68%)",
      }}
    />
    <div style={{ position: "absolute", left: 58, top: 70, color: "white", width: 560 }}>
      <div style={{ color: "#f4bf67", fontSize: 28, fontWeight: 900, letterSpacing: 4 }}>
        SUNDAY PAWCAST
      </div>
      <div style={{ fontSize: 94, fontWeight: 950, lineHeight: 0.92, marginTop: 25 }}>
        OPEN
        <br />A PACK
      </div>
      <div style={{ fontSize: 34, fontWeight: 750, marginTop: 28 }}>with Purrcy 🐾</div>
    </div>
  </AbsoluteFill>
);

export const SundayThumbnailMechanics: React.FC = () => (
  <AbsoluteFill style={base}>
    <Img
      src={staticFile("host/purrrfolio-anchor-mechanics.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(90deg, rgba(22,35,61,.1), rgba(22,35,61,.8))",
      }}
    />
    <div
      style={{
        position: "absolute",
        right: 58,
        top: 92,
        width: 520,
        color: "white",
        textAlign: "right",
      }}
    >
      <div style={{ color: "#f4bf67", fontSize: 28, fontWeight: 900, letterSpacing: 4 }}>
        PURRRFOLIO
      </div>
      <div style={{ fontSize: 88, fontWeight: 950, lineHeight: 0.94, marginTop: 24 }}>
        EVERY
        <br />CARD
        <br />MATTERS
      </div>
    </div>
  </AbsoluteFill>
);

