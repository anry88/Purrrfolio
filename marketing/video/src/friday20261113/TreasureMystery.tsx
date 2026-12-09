import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from '../../../runs/youtube-short-20261113-friday-01/captions/en.json';

const run = 'youtube-short-20261113-friday-01';
const art = staticFile('cards/treasure-hunter.png');
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const bg: React.CSSProperties = {background: 'radial-gradient(circle at 48% 14%, #fff4d2, #d5c6ba 58%, #897b91)', color: '#2d2941', fontFamily: font};
const heading: React.CSSProperties = {position: 'absolute', left: 65, right: 65, top: 155, textAlign: 'center', fontSize: 76, fontWeight: 950, lineHeight: 1.05};
const kicker: React.CSSProperties = {position: 'absolute', left: 65, right: 65, top: 96, textAlign: 'center', fontSize: 34, fontWeight: 900, letterSpacing: 3};
const footer = (copy: string) => <div style={{position: 'absolute', left: 95, right: 95, bottom: 245, padding: '19px 26px', background: '#fff9ee', borderRadius: 30, fontSize: 41, fontWeight: 900, textAlign: 'center', boxShadow: '0 15px 35px #332a3d55'}}>{copy}</div>;
const fullCard = (width = 690, top = 395) => <Img src={art} style={{position: 'absolute', width, height: width*1.5, left: (1080-width)/2, top, borderRadius: 22, boxShadow: '0 23px 56px #342a4f70'}}/>;

const Opening = () => <AbsoluteFill style={bg}>
  <div style={kicker}>A VERY SERIOUS EXPEDITION</div>
  <div style={heading}>Who found it first?</div>
  <div style={{position: 'absolute', left: 95, top: 515, width: 890, height: 800, overflow: 'hidden', borderRadius: 35, boxShadow: '0 24px 55px #342a4f65'}}>
    <Img src={art} style={{position: 'absolute', width: 1110, height: 1665, left: -120, top: -375}}/>
  </div>
  {footer('Map. Lantern. Telescope.')}
</AbsoluteFill>;

const CaseClosed = () => <AbsoluteFill style={bg}>
  <div style={kicker}>THE CHEST IS OPEN</div>
  <div style={heading}>Case closed?</div>
  {fullCard(720, 375)}
</AbsoluteFill>;

const Clue = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [210, 330], [1, 1.08], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{...bg, background: 'radial-gradient(circle at 50% 20%, #f6e0b4, #c8b5b1 60%, #706b8e)'}}>
    <div style={kicker}>LOOK BESIDE HIM</div>
    <div style={heading}>A tiny cat...</div>
    <div style={{position: 'absolute', top: 445, left: 90, width: 900, height: 900, overflow: 'hidden', border: '12px solid #fff6e9', borderRadius: 45, boxShadow: '0 25px 55px #342a4f65'}}>
      <Img src={art} style={{position: 'absolute', width: 1500, height: 2250, left: -590, top: -490, transform: `scale(${scale})`, transformOrigin: '70% 54%'}}/>
    </div>
    {footer('Who gets the credit?')}
  </AbsoluteFill>;
};

const Collect = () => <AbsoluteFill style={bg}>
  <div style={kicker}>HOBBIES · EPIC</div>
  <div style={heading}>Treasure Hunter</div>
  {fullCard(660, 405)}
  {footer('Find @PurrrfolioBot in Telegram')}
</AbsoluteFill>;

const Burned = () => {
  const ms = useCurrentFrame()*1000/30;
  const cue = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  return cue ? <div style={{position: 'absolute', left: 65, right: 65, bottom: 74, padding: '16px 20px', background: '#24243deb', borderRadius: 25, color: '#fffdf8', textAlign: 'center', fontFamily: font, fontSize: 35, fontWeight: 850, lineHeight: 1.15}}>{cue.text}</div> : null;
};

export const TreasureMystery = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={(frame) => frame >= 36 && frame <= 670 ? 0.708 : 1}/>
    <Sequence from={36}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)}/></Sequence>
    {f < 165 ? <Opening/> : f < 330 ? <CaseClosed/> : f < 555 ? <Clue/> : <Collect/>}
    <Burned/>
  </AbsoluteFill>;
};

export const TreasureThumbnailClue = () => <AbsoluteFill style={bg}>
  <div style={{...heading, top: 270}}>WHO GOT THERE FIRST?</div>
  <div style={{position: 'absolute', left: 110, top: 565, width: 860, height: 810, overflow: 'hidden', borderRadius: 42, border: '12px solid #fff8e8'}}>
    <Img src={art} style={{position: 'absolute', width: 1450, height: 2175, left: -570, top: -445}}/>
  </div>
  {footer('SPOT THE CLUE')}
</AbsoluteFill>;

export const TreasureThumbnailPoster = () => <AbsoluteFill style={bg}>
  <div style={{...heading, top: 245}}>TWO CATS. ONE CHEST.</div>
  {fullCard(680, 520)}
</AbsoluteFill>;
