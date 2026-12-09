import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-short-20261026-monday-01/captions/en.json";

const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const ink = "#203342";
const cream = "#fff8e9";
const green = "#d5e6cc";
const card = (id: string) => staticFile(`cards/${id}.png`);

const Headline: React.FC<{children: React.ReactNode; top?: number; size?: number}> = ({children, top = 255, size = 69}) =>
  <div style={{position:"absolute",left:64,right:64,top,fontFamily:font,fontWeight:950,fontSize:size,lineHeight:1.02,textAlign:"center",color:ink,textShadow:"0 2px 0 #ffffff"}}>{children}</div>;

const FramedCard: React.FC<{id:string; left:number; top:number; width:number; rotate?:number}> = ({id,left,top,width,rotate=0}) =>
  <Img src={card(id)} style={{position:"absolute",left,top,width,height:width*1.5,borderRadius:24,boxShadow:"0 25px 60px #26394766",transform:`rotate(${rotate}deg)`}}/>;

const Hook: React.FC = () => <AbsoluteFill style={{background:"linear-gradient(160deg,#e8e6cf,#a7c7bd)"}}>
  <Headline top={335} size={72}>GO ANYWHERE?</Headline>
  <div style={{position:"absolute",left:98,top:530,width:884,height:760,overflow:"hidden",border:"14px solid #fff8e9",borderRadius:34,boxShadow:"0 30px 70px #253b4c66"}}>
    <Img src={card("hitchhiker")} style={{position:"absolute",width:1220,height:1830,left:-150,top:-290}}/>
  </div>
  <div style={{position:"absolute",top:1390,left:100,right:100,textAlign:"center",fontFamily:font,fontSize:43,fontWeight:900,color:ink}}>One tiny missing detail...</div>
</AbsoluteFill>;

const SignReveal: React.FC = () => <AbsoluteFill style={{background:"radial-gradient(circle at 50% 45%,#fff8e1,#b9d4c7)"}}>
  <Headline top={235} size={70}>NO DESTINATION. NO PROBLEM.</Headline>
  <FramedCard id="hitchhiker" left={220} top={430} width={640} rotate={-3}/>
  <div style={{position:"absolute",top:1445,left:130,right:130,padding:"19px 14px",borderRadius:22,background:cream,textAlign:"center",fontFamily:font,fontSize:40,fontWeight:900,color:ink}}>Hitchhiker · Uncommon · Travel</div>
</AbsoluteFill>;

const Choice: React.FC = () => <AbsoluteFill style={{background:"linear-gradient(160deg,#bdd7da,#f8e8c8)"}}>
  <Headline top={235} size={74}>WHERE FIRST?</Headline>
  <div style={{position:"absolute",top:385,left:65,width:455,padding:"12px 8px",borderRadius:20,background:cream,textAlign:"center",fontFamily:font,fontSize:48,fontWeight:950,color:ink}}>SEA</div>
  <div style={{position:"absolute",top:385,right:65,width:455,padding:"12px 8px",borderRadius:20,background:cream,textAlign:"center",fontFamily:font,fontSize:48,fontWeight:950,color:ink}}>SNOW</div>
  <FramedCard id="sailor" left={65} top={490} width={455} rotate={-2}/>
  <FramedCard id="mountain-climber" left={560} top={490} width={455} rotate={2}/>
  <div style={{position:"absolute",top:1230,left:48,width:490,textAlign:"center",fontFamily:font,fontSize:38,fontWeight:900,color:ink}}>Sailor · Uncommon</div>
  <div style={{position:"absolute",top:1230,right:48,width:490,textAlign:"center",fontFamily:font,fontSize:36,fontWeight:900,color:ink}}>Mountain Climber · Rare</div>
  <div style={{position:"absolute",top:1380,left:165,right:165,padding:22,borderRadius:26,background:cream,textAlign:"center",fontFamily:font,fontSize:46,fontWeight:950,color:ink}}>YOU CHOOSE THE ROUTE</div>
</AbsoluteFill>;

const Payoff: React.FC = () => <AbsoluteFill style={{background:"linear-gradient(#c9ddce,#f8e9cd)"}}>
  <Headline top={245} size={74}>HE PACKED FOR BOTH.</Headline>
  <FramedCard id="hitchhiker" left={280} top={430} width={520} rotate={4}/>
  <div style={{position:"absolute",top:1325,left:130,right:130,padding:24,borderRadius:25,background:cream,textAlign:"center",fontFamily:font,fontSize:43,fontWeight:900,color:ink}}>A little traveler to collect</div>
</AbsoluteFill>;

const Outro: React.FC = () => {const f=useCurrentFrame();return <AbsoluteFill style={{background:`linear-gradient(145deg,${green},#fae8c6)`}}>
  <Headline top={260} size={74}>WHICH CAT WOULD YOU KEEP?</Headline>
  <FramedCard id="hitchhiker" left={350} top={525} width={380} rotate={-5}/>
  {f>=870&&<div style={{position:"absolute",top:1220,left:100,right:100,padding:"28px 15px",borderRadius:28,background:ink,color:cream,textAlign:"center",fontFamily:font,fontSize:43,fontWeight:950}}>Find @PurrrfolioBot in Telegram</div>}
</AbsoluteFill>;};

const Burned: React.FC = () => {const ms=useCurrentFrame()*1000/30;const cue=captions.find(c=>ms>=c.startMs&&ms<c.endMs);return cue?<div style={{position:"absolute",bottom:105,left:58,right:58,padding:"17px 23px",borderRadius:22,background:"#142737ed",color:"white",textAlign:"center",fontFamily:font,fontSize:37,lineHeight:1.14,fontWeight:850}}>{cue.text}</div>:null;};

export const HitchhikerVideo: React.FC = () => {
  const f=useCurrentFrame();
  const scenes=[{a:0,b:120,v:<Hook/>},{a:120,b:345,v:<SignReveal/>},{a:345,b:570,v:<Choice/>},{a:570,b:720,v:<Payoff/>},{a:720,b:1050,v:<Outro/>}];
  return <AbsoluteFill>
    <Audio src={staticFile("audio/generated/youtube-short-20261026-monday-01-music.wav")} volume={frame=>frame>=45&&frame<=865?0.708:1}/>
    <Sequence from={45}><Audio src={staticFile("audio/generated/youtube-short-20261026-monday-01-voice.wav")}/></Sequence>
    {scenes.map(({a,b,v},i)=><AbsoluteFill key={i} style={{opacity:interpolate(f,[a-12,a,b-12,b],[i===0?1:0,1,1,i===scenes.length-1?1:0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}}>{v}</AbsoluteFill>)}
    <Burned/>
  </AbsoluteFill>;
};

export const HitchhikerThumbnailSign: React.FC = () => <Hook/>;
export const HitchhikerThumbnailChoice: React.FC = () => <AbsoluteFill style={{background:"linear-gradient(160deg,#c6ded7,#fae6c7)"}}><Headline top={335} size={73}>SEA OR SNOW?</Headline><FramedCard id="sailor" left={145} top={610} width={370} rotate={-8}/><FramedCard id="mountain-climber" left={565} top={610} width={370} rotate={8}/></AbsoluteFill>;
