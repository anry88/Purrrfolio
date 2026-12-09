import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captions from '../../../runs/youtube-short-20261121-saturday-01/captions/en.json';

const run = 'youtube-short-20261121-saturday-01';
const art = staticFile('cards/octopus-puzzle.png');
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const base: React.CSSProperties = {
  background: 'radial-gradient(circle at 50% 10%, #fff2cb, #bbded6 57%, #3e7780)',
  color: '#143f49', fontFamily: font,
};
const eyebrow: React.CSSProperties = {position: 'absolute', top: 140, left: 70, right: 70, textAlign: 'center', fontSize: 34, fontWeight: 900, letterSpacing: 3};
const title: React.CSSProperties = {position: 'absolute', top: 208, left: 60, right: 60, textAlign: 'center', fontSize: 86, fontWeight: 950, lineHeight: 1.02};
const panel: React.CSSProperties = {position: 'absolute', left: 86, top: 500, width: 908, height: 860, border: '12px solid #fff9e8', borderRadius: 44, overflow: 'hidden', boxShadow: '0 30px 65px #17434f88'};
const card = (width = 685, top = 420) => <Img src={art} style={{position: 'absolute', width, height: width * 1.5, left: (1080-width)/2, top, borderRadius: 26, boxShadow: '0 28px 70px #17434f88'}}/>;
const pill = (copy: string) => <div style={{position: 'absolute', left: 120, right: 120, bottom: 290, background: '#fff9e8', borderRadius: 28, padding: '18px 24px', textAlign: 'center', fontSize: 43, fontWeight: 900, boxShadow: '0 12px 38px #1b46545c'}}>{copy}</div>;

const Setup = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>UNDERWATER WORLD</div>
  <div style={title}>Eight arms. One puzzle.</div>
  <div style={panel}>
    <Img src={art} style={{position: 'absolute', width: 1330, height: 1995, left: -155, top: -360}}/>
  </div>
  {pill('This should be easy...')}
</AbsoluteFill>;

const MissingPiece = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>THE HELPER ARRIVES</div>
  <div style={title}>Who has the piece?</div>
  <div style={panel}>
    <Img src={art} style={{position: 'absolute', width: 1420, height: 2130, left: -280, top: -495}}/>
  </div>
  {pill('Look at the octopus...')}
</AbsoluteFill>;

const Payoff = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [270, 470], [1, 1.07], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={base}>
    <div style={eyebrow}>MYSTERY SOLVED</div>
    <div style={title}>A very helpful octopus.</div>
    <div style={panel}>
      <Img src={art} style={{position: 'absolute', width: 1580, height: 2370, left: -445, top: -680, transform: `scale(${scale})`, transformOrigin: '75% 60%'}}/>
    </div>
    {pill('The last piece was right there')}
  </AbsoluteFill>;
};

const Collection = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>UNDERWATER WORLD · UNCOMMON</div>
  <div style={{...title, fontSize: 91}}>Octopus Puzzle</div>
  {card(670, 430)}
</AbsoluteFill>;

const Outro = () => <AbsoluteFill style={base}>
  <div style={eyebrow}>A LITTLE STORY TO COLLECT</div>
  <div style={{...title, fontSize: 79}}>Keep this clever pair?</div>
  {card(620, 430)}
  <div style={{position: 'absolute', left: 120, right: 120, bottom: 285, background: '#fff9e8', borderRadius: 28, padding: '18px 24px', textAlign: 'center', fontSize: 38, fontWeight: 900, boxShadow: '0 12px 38px #1b46545c'}}>Find @PurrrfolioBot in Telegram</div>
</AbsoluteFill>;

const BurnedCaption = () => {
  const ms = useCurrentFrame() * 1000 / 30;
  const cue = captions.find((item) => ms >= item.startMs && ms < item.endMs);
  return cue ? <div style={{position: 'absolute', left: 64, right: 64, bottom: 67, padding: '17px 18px', borderRadius: 24, background: '#123a49eb', color: '#fffdf5', textAlign: 'center', fontFamily: font, fontSize: 36, fontWeight: 850, lineHeight: 1.13}}>{cue.text}</div> : null;
};

export const OctopusPuzzleVideo = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={(frame) => frame >= 36 && frame <= 680 ? 0.708 : 1}/>
    <Sequence from={36}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)}/></Sequence>
    {f < 120 ? <Setup/> : f < 270 ? <MissingPiece/> : f < 480 ? <Payoff/> : f < 720 ? <Collection/> : <Outro/>}
    <BurnedCaption/>
  </AbsoluteFill>;
};

export const OctopusThumbnailClose = () => <AbsoluteFill style={base}>
  <div style={{...title, top: 350, fontSize: 89}}>WHO HAS THE PIECE?</div>
  <div style={{...panel, top: 620, height: 890}}>
    <Img src={art} style={{position: 'absolute', width: 1500, height: 2250, left: -380, top: -605}}/>
  </div>
</AbsoluteFill>;

export const OctopusThumbnailPoster = () => <AbsoluteFill style={base}>
  <div style={{...title, top: 340, fontSize: 88}}>EIGHT EXTRA ARMS</div>
  {card(680, 570)}
</AbsoluteFill>;
