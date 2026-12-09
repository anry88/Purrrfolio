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
import captions from "../../../runs/youtube-full-20261122-sunday-01/captions/en.json";

export const duration = 2520;
const runId = "youtube-full-20261122-sunday-01";
const ink = "#2a2024";
const parchment = "#fff3d9";
const gold = "#ffd37e";
const serif = "Georgia, serif";
const sans = '"Avenir Next", "Trebuchet MS", sans-serif';
const thumbBackdrop = "linear-gradient(115deg, #46212b, #713e37 55%, #351d25)";
const galleryShots = [
  {
    title: "Breakfast came early",
    end: 654,
    tablecloth: "#712f3b",
    cards: ["pancake", "muffin", "cookie", "milk-lover"],
  },
  {
    title: "Dessert before lunch",
    end: 924,
    tablecloth: "#69404f",
    cards: ["hot-cocoa", "donut", "strawberry", "apple-pie"],
  },
  {
    title: "Four seats, four more guests",
    end: 1236,
    tablecloth: "#57503a",
    cards: ["ramen", "sushi", "bubble-tea", "cheese-board"],
  },
  {
    title: "There went my seat",
    end: 1560,
    tablecloth: "#465151",
    cards: [
      "afternoon-tea",
      "matcha-parfait",
      "candy-maker",
      "moonlight-fondue",
    ],
  },
  {
    title: "The midnight feast",
    end: 1926,
    tablecloth: "#3b3b58",
    cards: ["midnight-ramen", "royal-feast", "ambrosia", "golden-honey"],
  },
];
const rarityColor: Record<string, string> = {
  COMMON: "#57504f",
  UNCOMMON: "#24593a",
  RARE: "#215773",
  EPIC: "#5e3878",
  MYTHIC: "#86313e",
  LEGENDARY: "#795018",
};

const cardById = new Map(
  catalog.cards
    .filter((card) => card.themeId === "food")
    .map((card) => [card.id, card]),
);
const galleryIds = galleryShots.flatMap(({ cards }) => cards);
if (
  new Set(galleryIds).size !== cardById.size ||
  galleryIds.length !== cardById.size
) {
  throw new Error(
    "The Food & Drinks gallery must show each catalog card exactly once.",
  );
}

const CardArt = ({ id, width }: { id: string; width: number }) => {
  const card = cardById.get(id);
  if (!card) throw new Error(`Unknown Food & Drinks card: ${id}`);
  return (
    <Img
      src={staticFile(card.imagePath.replace(/^\/assets\//, ""))}
      style={{
        display: "block",
        width,
        height: width * 1.5,
        objectFit: "contain",
        borderRadius: width / 36,
        boxShadow: "0 13px 22px #20141960",
      }}
    />
  );
};

const PlaceSetting = ({ id }: { id: string }) => {
  const card = cardById.get(id);
  if (!card) throw new Error(`Unknown Food & Drinks card: ${id}`);
  return (
    <div
      style={{
        width: 420,
        padding: "18px 20px 13px",
        boxSizing: "border-box",
        background: parchment,
        borderRadius: 20,
        textAlign: "center",
        boxShadow: "0 15px 30px #20131e7a, inset 0 0 0 2px #ffdc98",
      }}
    >
      <CardArt id={id} width={380} />
      <div style={{ marginTop: 11, color: ink, font: `bold 32px ${sans}` }}>
        {card.nameEn}
      </div>
      <div
        style={{
          color: rarityColor[card.rarity],
          font: `800 23px ${sans}`,
          letterSpacing: 2,
        }}
      >
        {card.rarity}
      </div>
    </div>
  );
};

const Gallery = ({ shot }: { shot: (typeof galleryShots)[number] }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 20%, ${shot.tablecloth}, #271b25 94%)`,
      color: parchment,
      padding: "38px 60px",
      boxSizing: "border-box",
    }}
  >
    <div style={{ font: `800 24px ${sans}`, letterSpacing: 2.5, color: gold }}>
      FOOD &amp; DRINKS · COLLECTION GALLERY
    </div>
    <div style={{ marginTop: 8, font: `bold 58px ${serif}` }}>{shot.title}</div>
    <div
      style={{
        position: "absolute",
        top: 175,
        left: 60,
        right: 60,
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      {shot.cards.map((id) => (
        <PlaceSetting key={id} id={id} />
      ))}
    </div>
  </AbsoluteFill>
);

const Studio = () => (
  <AbsoluteFill style={{ background: ink }}>
    <Img
      src={staticFile("host/purrrfolio-anchor-outro.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, transparent 39%, #2d192852 51%, #2a1a28ef 82%)",
      }}
    />
  </AbsoluteFill>
);

const Opening = () => (
  <AbsoluteFill>
    <Studio />
    <div
      style={{ position: "absolute", left: 963, top: 196, color: parchment }}
    >
      <div style={{ color: gold, font: `800 29px ${sans}`, letterSpacing: 4 }}>
        SUNDAY PAWCAST
      </div>
      <div style={{ marginTop: 23, font: `bold 128px / .94 ${serif}` }}>
        Dinner
        <br />
        for Four
      </div>
      <div style={{ marginTop: 35, font: `bold 35px ${sans}` }}>
        Food &amp; Drinks collection
      </div>
    </div>
  </AbsoluteFill>
);

const Details = () => (
  <AbsoluteFill>
    <Studio />
    <div
      style={{
        position: "absolute",
        left: 951,
        top: 178,
        color: parchment,
        width: 860,
      }}
    >
      <div style={{ color: gold, font: `800 26px ${sans}`, letterSpacing: 3 }}>
        FOOD &amp; DRINKS
      </div>
      <div style={{ marginTop: 18, font: `bold 80px / 1.02 ${serif}` }}>
        20 collectible cards
      </div>
      <div style={{ marginTop: 28, font: `700 37px / 1.38 ${sans}` }}>
        Random draws year-round
        <br />
        Private and group chats
      </div>
      <div
        style={{
          marginTop: 32,
          borderTop: "2px solid #ffd37e88",
          paddingTop: 23,
          color: gold,
          font: `800 37px ${sans}`,
        }}
      >
        First completion earns 5 free packs
      </div>
    </div>
  </AbsoluteFill>
);

const Closing = () => (
  <AbsoluteFill style={{ background: thumbBackdrop, color: parchment }}>
    <Img
      src={staticFile("host/purrrfolio-anchor.png")}
      style={{
        position: "absolute",
        left: 100,
        top: 93,
        width: 530,
        height: 725,
        objectFit: "cover",
        borderRadius: 24,
        boxShadow: "0 18px 40px #1c1328aa",
      }}
    />
    <div style={{ position: "absolute", left: 692, top: 271 }}>
      <div style={{ font: `bold 86px / 1.05 ${serif}` }}>
        Who gets
        <br />
        the last chair?
      </div>
      <div style={{ marginTop: 34, color: gold, font: `800 35px ${sans}` }}>
        Find @PurrrfolioBot in Telegram
      </div>
    </div>
    <div style={{ position: "absolute", right: 85, top: 123 }}>
      <PlaceSetting id="golden-honey" />
    </div>
  </AbsoluteFill>
);

const BurnedCaptions = () => {
  const milliseconds = (useCurrentFrame() * 1000) / 30;
  const active = captions.find(
    ({ startMs, endMs }) => startMs <= milliseconds && milliseconds < endMs,
  );
  if (!active) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: 30,
        left: 150,
        right: 150,
        textAlign: "center",
      }}
    >
      <span
        style={{
          display: "inline-block",
          maxWidth: 1400,
          padding: "10px 24px",
          borderRadius: 14,
          background: "#211821ef",
          color: "#fff9ee",
          font: `750 36px / 1.18 ${sans}`,
          boxShadow: "0 4px 14px #16122375",
        }}
      >
        {active.text}
      </span>
    </div>
  );
};

const speechDucking = (frame: number) =>
  interpolate(
    frame,
    [40, 48, 2461, 2475],
    [1, 10 ** (-3 / 20), 10 ** (-3 / 20), 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

export const FoodSunday = () => {
  const frame = useCurrentFrame();
  const gallery = galleryShots.find((shot) => frame < shot.end);
  const scene =
    frame < 360 ? (
      <Opening />
    ) : gallery ? (
      <Gallery shot={gallery} />
    ) : frame < 2271 ? (
      <Details />
    ) : (
      <Closing />
    );
  return (
    <AbsoluteFill>
      {scene}
      <Audio
        src={staticFile(`audio/generated/${runId}-music.wav`)}
        volume={speechDucking}
      />
      <Sequence from={45}>
        <Audio src={staticFile(`audio/generated/${runId}-narration.wav`)} />
      </Sequence>
      <BurnedCaptions />
    </AbsoluteFill>
  );
};

export const DinnerThumbnail = () => (
  <AbsoluteFill style={{ color: parchment }}>
    <Img
      src={staticFile("host/purrrfolio-anchor-outro.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(90deg, transparent 37%, #2a182475 52%, #2a1824ed 88%)",
      }}
    />
    <div
      style={{ position: "absolute", left: 627, top: 75, fontFamily: serif }}
    >
      <div
        style={{ color: gold, font: `800 23px ${sans}`, letterSpacing: 2.5 }}
      >
        FOOD &amp; DRINKS
      </div>
      <div
        style={{
          marginTop: 12,
          fontSize: 99,
          fontWeight: "bold",
          lineHeight: 0.88,
        }}
      >
        Dinner
        <br />
        for Four
      </div>
      <div style={{ display: "flex", marginTop: 33, gap: 24 }}>
        <CardArt id="pancake" width={188} />
        <CardArt id="donut" width={188} />
      </div>
    </div>
  </AbsoluteFill>
);

export const SpoonfulThumbnail = () => (
  <AbsoluteFill style={{ background: thumbBackdrop, color: parchment }}>
    <div style={{ position: "absolute", left: 84, top: 54 }}>
      <CardArt id="golden-honey" width={398} />
    </div>
    <div
      style={{ position: "absolute", left: 544, top: 152, fontFamily: serif }}
    >
      <div
        style={{ color: gold, font: `800 25px ${sans}`, letterSpacing: 2.5 }}
      >
        GOLDEN HONEY · LEGENDARY
      </div>
      <div
        style={{
          marginTop: 17,
          fontSize: 94,
          fontWeight: "bold",
          lineHeight: 0.92,
        }}
      >
        Save me a<br />
        spoonful
      </div>
      <div style={{ marginTop: 34, font: `bold 28px ${sans}` }}>
        Food &amp; Drinks collection
      </div>
    </div>
  </AbsoluteFill>
);
