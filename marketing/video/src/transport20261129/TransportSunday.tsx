import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import catalog from "../../../../src/main/resources/catalog/cards.json";
import captions from "../../../runs/youtube-full-20261129-sunday-01/captions/en.json";

export const duration = 2640;
const run = "youtube-full-20261129-sunday-01";
const ink = "#1f2b36";
const cream = "#fff3da";
const gold = "#ffd088";
const serif = "Georgia, serif";
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const route = [
  {
    stop: "Street",
    title: "Around the corner",
    end: 726,
    tint: "#724c3a",
    cards: ["city-bus", "red-tram", "taxi-cab", "cargo-bike"],
  },
  {
    stop: "Harbor",
    title: "A detour by water",
    end: 1071,
    tint: "#36535a",
    cards: ["harbor-tug", "river-ferry", "ocean-liner"],
  },
  {
    stop: "Detours",
    title: "The scenic route",
    end: 1494,
    tint: "#544e62",
    cards: [
      "alpine-cable-car",
      "seaplane",
      "rescue-helicopter",
      "desert-convoy",
    ],
  },
  {
    stop: "After dark",
    title: "Which planet?",
    end: 1893,
    tint: "#354268",
    cards: ["night-express", "sky-cruiser", "starship-ark"],
  },
];
const cards = new Map(
  catalog.cards
    .filter(({ themeId }) => themeId === "transport")
    .map((card) => [card.id, card]),
);
const galleryCards = route.flatMap(({ cards }) => cards);
if (
  galleryCards.length !== cards.size ||
  new Set(galleryCards).size !== cards.size ||
  galleryCards.some((id) => !cards.has(id))
) {
  throw new Error(
    "Transport gallery must show every catalog card exactly once.",
  );
}
const rarityColors: Record<string, string> = {
  COMMON: "#4d4b53",
  UNCOMMON: "#246147",
  RARE: "#255e85",
  EPIC: "#663e7b",
  MYTHIC: "#9a3a4b",
  LEGENDARY: "#815215",
};

const getCard = (id: string) => {
  const card = cards.get(id);
  if (!card) throw new Error(`Unknown Transport card: ${id}`);
  return card;
};

const CardArt = ({ id, width }: { id: string; width: number }) => (
  <Img
    src={staticFile(getCard(id).imagePath.replace(/^\/assets\//, ""))}
    style={{
      display: "block",
      width,
      height: width * 1.5,
      objectFit: "contain",
      borderRadius: width / 40,
      boxShadow: "0 9px 20px #15192755",
    }}
  />
);

const CardLabel = ({ id, width = 372 }: { id: string; width?: number }) => {
  const card = getCard(id);
  return (
    <div
      style={{
        width: width + 28,
        padding: "14px 14px 12px",
        boxSizing: "border-box",
        background: cream,
        color: ink,
        textAlign: "center",
        borderRadius: 18,
        boxShadow: "0 16px 32px #131a2f66",
      }}
    >
      <CardArt id={id} width={width} />
      <div style={{ marginTop: 10, font: `750 32px / 1.06 ${sans}` }}>
        {card.nameEn}
      </div>
      <div
        style={{
          marginTop: 4,
          font: `800 21px ${sans}`,
          letterSpacing: 2,
          color: rarityColors[card.rarity],
        }}
      >
        {card.rarity}
      </div>
    </div>
  );
};

const Gallery = ({ stop }: { stop: (typeof route)[number] }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 54% 24%, ${stop.tint}, #1f293d 90%)`,
      color: cream,
      padding: "46px 86px",
      boxSizing: "border-box",
    }}
  >
    <div style={{ color: gold, font: `800 24px ${sans}`, letterSpacing: 3 }}>
      TRANSPORT · COLLECTION GALLERY
    </div>
    <div style={{ marginTop: 6, font: `bold 62px / 1.02 ${serif}` }}>
      {stop.title}
    </div>
    <div
      style={{
        position: "absolute",
        right: 86,
        top: 57,
        display: "flex",
        gap: 12,
        borderBottom: "2px solid #fdf3d944",
        paddingBottom: 12,
      }}
    >
      {route.map(({ stop: name }) => (
        <div
          key={name}
          style={{
            padding: "9px 15px",
            borderRadius: 6,
            font: `750 23px ${sans}`,
            background: name === stop.stop ? gold : "#303a4b90",
            color: name === stop.stop ? ink : cream,
          }}
        >
          {name}
        </div>
      ))}
    </div>
    <div
      style={{
        position: "absolute",
        top: 194,
        left: 75,
        right: 75,
        display: "flex",
        justifyContent: "center",
        gap: stop.cards.length === 4 ? 34 : 66,
      }}
    >
      {stop.cards.map((id) => (
        <CardLabel
          key={id}
          id={id}
          width={stop.cards.length === 4 ? 372 : 386}
        />
      ))}
    </div>
  </AbsoluteFill>
);

const Studio = () => (
  <AbsoluteFill style={{ background: "#241d24" }}>
    <Img
      src={staticFile("host/purrrfolio-anchor-outro.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, transparent 37%, #211d2d55 51%, #262436f2 84%)",
      }}
    />
  </AbsoluteFill>
);

const Opening = () => (
  <AbsoluteFill>
    <Studio />
    <div style={{ position: "absolute", left: 1018, top: 210, color: cream }}>
      <div style={{ color: gold, font: `800 28px ${sans}`, letterSpacing: 4 }}>
        SUNDAY PAWCAST
      </div>
      <div style={{ marginTop: 22, font: `bold 120px / .95 ${serif}` }}>
        Two Blocks
        <br />
        to Go
      </div>
      <div style={{ marginTop: 24, font: `750 37px ${sans}` }}>
        Transport collection
      </div>
    </div>
  </AbsoluteFill>
);

const CollectionDetails = () => (
  <AbsoluteFill>
    <Studio />
    <div
      style={{
        position: "absolute",
        left: 1018,
        top: 188,
        width: 830,
        color: cream,
      }}
    >
      <div style={{ color: gold, font: `800 27px ${sans}`, letterSpacing: 4 }}>
        TRANSPORT COLLECTION
      </div>
      <div style={{ marginTop: 20, font: `bold 75px / 1.05 ${serif}` }}>
        14 collectible cards
      </div>
      <div style={{ marginTop: 29, font: `730 39px / 1.4 ${sans}` }}>
        Random draws year-round
        <br />
        Private and group chats
      </div>
      <div style={{ marginTop: 28, color: gold, font: `800 34px ${sans}` }}>
        5 free packs for completing this version
      </div>
    </div>
  </AbsoluteFill>
);

const Closing = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at top, #6f4c3a, #242c41 85%)",
      color: cream,
    }}
  >
    <Img
      src={staticFile("host/purrrfolio-anchor.png")}
      style={{
        position: "absolute",
        left: 88,
        top: 117,
        width: 484,
        height: 723,
        objectFit: "cover",
        borderRadius: 20,
        boxShadow: "0 15px 32px #151b2d80",
      }}
    />
    <div style={{ position: "absolute", left: 635, top: 258, width: 677 }}>
      <div style={{ font: `bold 76px / 1.03 ${serif}` }}>
        Which ride would you collect first?
      </div>
      <div style={{ color: gold, font: `800 33px ${sans}`, marginTop: 32 }}>
        Find @PurrrfolioBot in Telegram
      </div>
    </div>
    <div style={{ position: "absolute", right: 90, top: 140 }}>
      <CardLabel id="cargo-bike" width={372} />
    </div>
  </AbsoluteFill>
);

const BurnedCaptions = () => {
  const milliseconds = (useCurrentFrame() * 1000) / 30;
  const cue = captions.find(
    ({ startMs, endMs }) => startMs <= milliseconds && milliseconds < endMs,
  );
  if (!cue) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 180,
        right: 180,
        bottom: 34,
        textAlign: "center",
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "11px 23px",
          maxWidth: 1200,
          borderRadius: 12,
          background: "#181d2bed",
          color: "#fff7eb",
          font: `750 36px / 1.14 ${sans}`,
        }}
      >
        {cue.text.startsWith("Rescue Helicopter looks busy")
          ? "Rescue Helicopter looks busy. Desert Convoy is headed somewhere much sandier."
          : cue.text}
      </span>
    </div>
  );
};

const ducking = (frame: number) =>
  interpolate(
    frame,
    [31, 39, 2556, 2574],
    [1, 10 ** (-3 / 20), 10 ** (-3 / 20), 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

export const TransportSunday = () => {
  const frame = useCurrentFrame();
  const stop = route.find(({ end }) => frame < end);
  const scene =
    frame < 312 ? (
      <Opening />
    ) : stop ? (
      <Gallery stop={stop} />
    ) : frame < 2289 ? (
      <CollectionDetails />
    ) : (
      <Closing />
    );
  return (
    <AbsoluteFill>
      {scene}
      <Audio
        src={staticFile(`audio/generated/${run}-music.wav`)}
        volume={ducking}
      />
      <Sequence from={32} layout="none">
        <Audio src={staticFile(`audio/generated/${run}-voice.wav`)} />
      </Sequence>
      <BurnedCaptions />
    </AbsoluteFill>
  );
};

export const StarshipThumbnail = () => (
  <AbsoluteFill style={{ color: cream }}>
    <Studio />
    <div
      style={{
        position: "absolute",
        left: 614,
        top: 195,
        width: 290,
        font: `bold 59px / .96 ${serif}`,
        textShadow: "0 4px 8px #120f1e",
      }}
    >
      Two Blocks.
      <br />
      <span style={{ color: gold }}>One Starship.</span>
    </div>
    <div style={{ position: "absolute", right: 45, top: 110 }}>
      <CardArt id="starship-ark" width={319} />
    </div>
  </AbsoluteFill>
);

export const RideThumbnail = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(110deg, #674632 0 45%, #2f2948 58%)",
      color: cream,
    }}
  >
    <div style={{ position: "absolute", left: 68, top: 92 }}>
      <CardArt id="cargo-bike" width={358} />
    </div>
    <div style={{ position: "absolute", right: 68, top: 92 }}>
      <CardArt id="starship-ark" width={358} />
    </div>
    <div
      style={{
        position: "absolute",
        left: 446,
        top: 236,
        width: 388,
        textAlign: "center",
        color: gold,
        font: `bold 98px / .88 ${serif}`,
      }}
    >
      Pick Your
      <br />
      Ride
    </div>
  </AbsoluteFill>
);
