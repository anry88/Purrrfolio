import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from '../../../runs/youtube-short-20261106-friday-01/captions/en.json';

const run = 'youtube-short-20261106-friday-01';
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const art = staticFile('cards/postcat.png');
const ink = '#30405a';
const backdrop: React.CSSProperties = {background: 'radial-gradient(circle at 52% 18%, #fff2d2, #d6c9b8 56%, #8ba5a4)', color: ink, fontFamily: font};
const label: React.CSSProperties = {position: 'absolute', top: 166, left: 72, right: 72, textAlign: 'center', fontSize: 38, fontWeight: 900, letterSpacing: 3};
const headline: React.CSSProperties = {position: 'absolute', top: 230, left: 65, right: 65, textAlign: 'center', fontSize: 76, lineHeight: 1.04, fontWeight: 950};
const card = (left: number, top: number, width: number, rotate = 0): React.ReactNode => <Img src={art} style={{position: 'absolute', left, top, width, height: width * 1.5, transform: `rotate(${rotate}deg)`, borderRadius: 25, boxShadow: '0 25px 58px #27334765'}} />;
const pill = (copy: string, top = 1400): React.ReactNode => <div style={{position: 'absolute', top, left: 110, right: 110, padding: '18px 25px', borderRadius: 28, background: '#fffaf0', textAlign: 'center', fontSize: 42, fontWeight: 900, boxShadow: '0 12px 30px #26304433'}}>{copy}</div>;

const Hook = () => <AbsoluteFill style={backdrop}>
  <div style={label}>ONE VERY IMPORTANT DELIVERY</div>
  <div style={headline}>How far is he going?</div>
  <div style={{position: 'absolute', left: 95, top: 570, width: 890, height: 760, overflow: 'hidden', borderRadius: 38, boxShadow: '0 28px 58px #27334765'}}>
    <Img src={art} style={{position: 'absolute', width: 1070, height: 1605, left: -60, top: -300}} />
  </div>
  {pill('A whole bag of letters.', 1400)}
</AbsoluteFill>;

const Reveal = () => {
  const f = useCurrentFrame();
  const width = interpolate(f, [165, 210], [820, 630], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{...backdrop, background: 'radial-gradient(circle at 50% 15%, #ffefc4, #c9d4bd 64%, #8a9f9e)'}}>
    <div style={label}>THE DESTINATION</div>
    <div style={headline}>Right beside him.</div>
    {card((1080-width)/2, 460, width)}
    {pill('The mailbox is right there.', 1460)}
  </AbsoluteFill>;
};

const Expedition = () => <AbsoluteFill style={backdrop}>
  <div style={label}>POSTCAT · COMMON</div>
  <div style={headline}>Five steps. Big adventure.</div>
  {card(190, 475, 700, -3)}
  {pill('Tiny legs. Serious mission.', 1550)}
</AbsoluteFill>;

const Collect = () => <AbsoluteFill style={{...backdrop, background: 'linear-gradient(155deg, #f7eacb, #b4c8c3)'}}>
  <div style={label}>PROFESSIONS COLLECTION</div>
  <div style={headline}>Would you collect him?</div>
  {card(265, 500, 550, 4)}
  {pill('Find @PurrrfolioBot in Telegram', 1450)}
</AbsoluteFill>;

const Burned = () => {
  const ms = useCurrentFrame()*1000/30;
  const cue = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  return cue ? <div style={{position: 'absolute', bottom: 85, left: 63, right: 63, padding: '18px 23px', borderRadius: 24, background: '#1e2d43eb', color: '#fffaf2', fontFamily: font, fontSize: 36, lineHeight: 1.15, fontWeight: 850, textAlign: 'center'}}>{cue.text}</div> : null;
};

export const PostcatExpedition = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={(frame) => frame >= 36 && frame <= 617 ? 0.708 : 1} />
    <Sequence from={36}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)} /></Sequence>
    {f < 165 ? <Hook /> : f < 310 ? <Reveal /> : f < 490 ? <Expedition /> : <Collect />}
    <Burned />
  </AbsoluteFill>;
};

export const ThumbnailQuestion = () => <AbsoluteFill style={backdrop}>
  <div style={{...headline, top: 330}}>HOW FAR?</div>
  {card(210, 630, 660, -4)}
  {pill('ONE TINY POSTCAT', 1590)}
</AbsoluteFill>;

export const ThumbnailMailbox = () => <AbsoluteFill style={{...backdrop, background: 'radial-gradient(circle at 50% 20%, #ffefc9, #bed0be 65%, #879e9b)'}}>
  <div style={{...headline, top: 335}}>RIGHT THERE?!</div>
  {card(215, 610, 650, 3)}
  {pill('HIS BIG ADVENTURE', 1590)}
</AbsoluteFill>;
