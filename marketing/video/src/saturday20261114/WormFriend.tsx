import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from '../../../runs/youtube-short-20261114-saturday-01/captions/en.json';

const run = 'youtube-short-20261114-saturday-01';
const art = staticFile('cards/worm-friend.png');
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const base: React.CSSProperties = {background: 'radial-gradient(circle at 50% 20%, #fff7da, #c5dfa5 62%, #628f78)', color: '#244439', fontFamily: font};
const title: React.CSSProperties = {position: 'absolute', left: 58, right: 58, top: 145, textAlign: 'center', fontSize: 77, lineHeight: 1.02, fontWeight: 950};
const eyebrow: React.CSSProperties = {position: 'absolute', left: 70, right: 70, top: 85, textAlign: 'center', fontSize: 34, fontWeight: 900, letterSpacing: 3};
const chip = (copy: string) => <div style={{position: 'absolute', left: 83, right: 83, bottom: 258, borderRadius: 28, padding: '18px 24px', background: '#fff9e9', textAlign: 'center', fontSize: 43, fontWeight: 900, boxShadow: '0 18px 42px #24443955'}}>{copy}</div>;
const card = (width = 680, top = 375) => <Img src={art} style={{position: 'absolute', width, height: width*1.5, left: (1080-width)/2, top, borderRadius: 24, boxShadow: '0 24px 60px #24443977'}}/>;

const GardenJob = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>LITTLE GARDEN</div>
  <div style={title}>A very serious garden job</div>
  <div style={{position: 'absolute', left: 102, top: 450, width: 876, height: 860, borderRadius: 42, overflow: 'hidden', border: '12px solid #fff9e9', boxShadow: '0 25px 60px #24443966'}}>
    <Img src={art} style={{position: 'absolute', width: 1250, height: 1875, left: -195, top: -355}}/>
  </div>
  {chip('MAGNIFYING GLASS: READY')}
</AbsoluteFill>;

const WormMeeting = () => <AbsoluteFill style={{...base, background: 'radial-gradient(circle at 50% 25%, #f8f3c9, #a9d08c 66%, #55866e)'}}>
  <div style={eyebrow}>THE BIG DISCOVERY</div>
  <div style={title}>One tiny worm.</div>
  <div style={{position: 'absolute', left: 90, top: 430, width: 900, height: 890, borderRadius: 44, overflow: 'hidden', border: '12px solid #fff9e9', boxShadow: '0 25px 60px #24443966'}}>
    <Img src={art} style={{position: 'absolute', width: 1460, height: 2190, left: -345, top: -650}}/>
  </div>
  {chip('NEW BEST FRIEND')}
</AbsoluteFill>;

const CardReveal = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>LITTLE GARDEN · COMMON</div>
  <div style={title}>Worm Friend</div>
  {card(680, 370)}
</AbsoluteFill>;

const Collect = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>A FRIEND TO COLLECT</div>
  <div style={title}>Keep him?</div>
  {card(660, 360)}
  {chip('Find @PurrrfolioBot in Telegram')}
</AbsoluteFill>;

const BurnedCaptions = () => {
  const ms = useCurrentFrame()*1000/30;
  const cue = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  return cue ? <div style={{position: 'absolute', left: 65, right: 65, bottom: 74, padding: '15px 20px', borderRadius: 25, background: '#203d35ed', color: '#fffdf4', textAlign: 'center', fontFamily: font, fontSize: 35, fontWeight: 850, lineHeight: 1.15}}>{cue.text}</div> : null;
};

export const WormFriendShort = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={(frame) => frame >= 36 && frame <= 585 ? 0.708 : 1}/>
    <Sequence from={36}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)}/></Sequence>
    {f < 135 ? <GardenJob/> : f < 330 ? <WormMeeting/> : f < 500 ? <CardReveal/> : <Collect/>}
    <BurnedCaptions/>
  </AbsoluteFill>;
};

export const WormThumbnailClose = () => <AbsoluteFill style={base}>
  <div style={{...title, top: 280}}>NEW BEST FRIEND?</div>
  <div style={{position: 'absolute', left: 95, top: 560, width: 890, height: 810, borderRadius: 44, overflow: 'hidden', border: '12px solid #fff9e9'}}>
    <Img src={art} style={{position: 'absolute', width: 1450, height: 2175, left: -340, top: -650}}/>
  </div>
</AbsoluteFill>;

export const WormThumbnailPoster = () => <AbsoluteFill style={base}>
  <div style={{...title, top: 275}}>ONE TINY WORM</div>
  {card(670, 530)}
</AbsoluteFill>;
