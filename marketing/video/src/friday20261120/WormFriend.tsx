import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from '../../../runs/youtube-short-20261120-friday-01/captions/en.json';

const run = 'youtube-short-20261120-friday-01';
const art = staticFile('cards/worm-friend.png');
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const background: React.CSSProperties = {background: 'radial-gradient(circle at 50% 12%, #fff4d7, #dce2b8 56%, #729188)', color: '#283b32', fontFamily: font};
const label: React.CSSProperties = {position: 'absolute', top: 100, left: 70, right: 70, textAlign: 'center', fontSize: 33, fontWeight: 900, letterSpacing: 3};
const headline: React.CSSProperties = {position: 'absolute', top: 160, left: 65, right: 65, textAlign: 'center', fontSize: 79, fontWeight: 950, lineHeight: 1.02};
const note = (text: string) => <div style={{position: 'absolute', left: 85, right: 85, bottom: 258, textAlign: 'center', background: '#fff9e9', borderRadius: 28, padding: '18px 24px', fontSize: 40, fontWeight: 900, boxShadow: '0 15px 35px #25493655'}}>{text}</div>;
const card = (width = 700, top = 395) => <Img src={art} style={{position: 'absolute', width, height: width*1.5, left: (1080-width)/2, top, borderRadius: 24, boxShadow: '0 25px 60px #24473477'}}/>;

const Search = () => <AbsoluteFill style={background}>
  <div style={label}>LITTLE GARDEN MYSTERY</div>
  <div style={headline}>Where's the neighbor?</div>
  <div style={{position: 'absolute', left: 90, top: 490, width: 900, height: 775, overflow: 'hidden', borderRadius: 42, border: '11px solid #fff9e9', boxShadow: '0 25px 55px #24473466'}}>
    <Img src={art} style={{position: 'absolute', width: 1220, height: 1830, left: -140, top: -205}}/>
  </div>
  {note('A very serious investigation')}
</AbsoluteFill>;

const Garden = () => <AbsoluteFill style={background}>
  <div style={label}>CARROTS? LEAVES?</div>
  <div style={headline}>Still searching...</div>
  {card(710, 390)}
</AbsoluteFill>;

const Reveal = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [370, 620], [1, 1.07], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{...background, background: 'radial-gradient(circle at 50% 18%, #fff0c2, #c8deaa 58%, #698f77)'}}>
    <div style={label}>RIGHT UNDER HIS PAWS</div>
    <div style={headline}>Oh. There you are.</div>
    <div style={{position: 'absolute', left: 92, top: 475, width: 896, height: 800, overflow: 'hidden', border: '12px solid #fff8e9', borderRadius: 44, boxShadow: '0 24px 55px #24473466'}}>
      <Img src={art} style={{position: 'absolute', width: 1580, height: 2370, left: -345, top: -1100, transform: `scale(${scale})`, transformOrigin: '58% 85%'}}/>
    </div>
    {note('The most patient neighbor')}
  </AbsoluteFill>;
};

const Collect = () => <AbsoluteFill style={background}>
  <div style={label}>LITTLE GARDEN · COMMON</div>
  <div style={headline}>Worm Friend</div>
  {card(680, 405)}
  {note('Find @PurrrfolioBot in Telegram')}
</AbsoluteFill>;

const BurnedCaption = () => {
  const ms = useCurrentFrame()*1000/30;
  const cue = captions.find((caption) => ms >= caption.startMs && ms < caption.endMs);
  return cue ? <div style={{position: 'absolute', left: 64, right: 64, bottom: 76, padding: '15px 18px', borderRadius: 24, background: '#203a2eea', color: '#fffdf8', textAlign: 'center', fontFamily: font, fontSize: 36, fontWeight: 850, lineHeight: 1.13}}>{cue.text}</div> : null;
};

export const WormFriendVideo = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill>
    <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={(f) => f >= 36 && f <= 660 ? 0.708 : 1}/>
    <Sequence from={36}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)}/></Sequence>
    {frame < 180 ? <Search/> : frame < 360 ? <Garden/> : frame < 525 ? <Reveal/> : <Collect/>}
    <BurnedCaption/>
  </AbsoluteFill>;
};

export const WormFriendThumbnailMystery = () => <AbsoluteFill style={background}>
  <div style={{...headline, top: 230}}>WHO'S UNDER THERE?</div>
  <div style={{position: 'absolute', left: 115, top: 535, width: 850, height: 835, overflow: 'hidden', border: '13px solid #fff8e9', borderRadius: 43}}>
    <Img src={art} style={{position: 'absolute', width: 1500, height: 2250, left: -315, top: -995}}/>
  </div>
  {note('LOOK CLOSER')}
</AbsoluteFill>;

export const WormFriendThumbnailPoster = () => <AbsoluteFill style={background}>
  <div style={{...headline, top: 245}}>TINY GARDEN FRIEND</div>
  {card(690, 525)}
</AbsoluteFill>;
