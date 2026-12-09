import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-full-20261101-sunday-01/captions/en.json";

const run = "youtube-full-20261101-sunday-01";
const ink = "#243148";
const cream = "#fff3df";
const gold = "#e8bc73";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const groups = [
  [["sleepy","Sleepy","COMMON"],["sock-thief","Sock Thief","COMMON"],["blanket-burrito","Blanket Burrito","COMMON"]],
  [["window-kitty","Window Kitty","UNCOMMON"],["yarn-keeper","Yarn Keeper","UNCOMMON"],["fireplace-friend","Fireplace Friend","RARE"]],
  [["pillow-fort","Pillow Fort","RARE"],["tiny-gardener","Tiny Gardener","EPIC"],["boxie","Boxie","LEGENDARY"],["dreamweaver","Dreamweaver","MYTHIC"]],
] as const;
const shotEnds = [16.6,28.1,38.6,52.1,70.3,82];
const pageTitles = ["THE VERY QUIET START","WHO CLAIMED THE COZY SPOTS?","THE BOX IS ALREADY TAKEN"];

const Header = ({page}:{page:string}) => <div style={{position:"absolute",top:34,left:70,right:70,display:"flex",justifyContent:"space-between",fontFamily:font,fontSize:25,fontWeight:900,letterSpacing:2,color:ink}}>
  <span>🐾 SUNDAY PAWCAST</span><span>COZY HOME · COLLECTION GALLERY</span><span>{page}</span>
</div>;

const Gallery = ({index}:{index:number}) => {
  const frame=useCurrentFrame();
  const group=groups[index];
  const width=group.length===3?440:390;
  const cardWidth=group.length===3?380:350;
  const cardHeight=group.length===3?570:525;
  return <AbsoluteFill style={{background:"radial-gradient(circle at 20% 8%,#f5dfb7,#d4dee0 70%,#e5d2bc)",fontFamily:font}}>
    <Header page={`${index+1} / 3`}/>
    <div style={{position:"absolute",top:115,left:80,fontSize:48,fontWeight:950,color:ink}}>{pageTitles[index]}</div>
    <div style={{position:"absolute",top:210,left:80,right:80,display:"flex",justifyContent:"space-around"}}>
      {group.map(([id,name,rarity],i)=><div key={id} style={{width,textAlign:"center",transform:`translateY(${Math.sin((frame+i*17)/80)*3}px)`}}>
        <Img src={staticFile(`cards/${id}.png`)} style={{width:cardWidth,height:cardHeight,objectFit:"cover",borderRadius:15,boxShadow:"0 17px 34px #23314855"}}/>
        <div style={{marginTop:12,fontSize:31,fontWeight:950,color:ink,whiteSpace:"nowrap"}}>{name}</div>
        <div style={{fontSize:22,fontWeight:900,color:"#85522e",letterSpacing:2}}>{rarity}</div>
      </div>)}
    </div>
  </AbsoluteFill>;
};

const Opening = () => <AbsoluteFill style={{background:"linear-gradient(120deg,#ead4b4,#faf0d9,#b6d1da)",fontFamily:font}}>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:65,top:50,width:900,height:940,objectFit:"contain"}}/>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,#243148f8,#243148df 46%,transparent 76%)"}}/>
  <div style={{position:"absolute",top:90,left:85,color:gold,fontSize:31,fontWeight:900,letterSpacing:4}}>SUNDAY PAWCAST · COLLECTION GALLERY</div>
  <div style={{position:"absolute",top:255,left:85,color:cream,fontSize:111,fontWeight:950,lineHeight:.98}}>COZY<br/>HOME</div>
  <div style={{position:"absolute",top:590,left:90,color:"#f6d49a",fontSize:42,fontWeight:850}}>Ten cats. Almost no chores.</div>
</AbsoluteFill>;

const Facts = () => <AbsoluteFill style={{background:"linear-gradient(115deg,#f2d6ad,#d9dfcf,#b9d2da)",fontFamily:font}}>
  <Header page="THE COLLECTION"/>
  <div style={{position:"absolute",left:100,top:175,width:1100,color:ink}}>
    <div style={{fontSize:72,fontWeight:950,lineHeight:1.03}}>TEN CARDS.<br/>ONE COZY HOME.</div>
    <div style={{fontSize:35,fontWeight:760,marginTop:25}}>No month, date, or group-only drop restriction</div>
    <div style={{fontSize:35,fontWeight:760,marginTop:18}}>3 random cards per pack · 1 free-card draw</div>
    <div style={{fontSize:31,fontWeight:850,marginTop:18}}>A Cozy Home card is never guaranteed.</div>
    <div style={{background:"#fff4dfef",border:"4px solid #d4ad73",borderRadius:24,padding:"18px 25px",display:"inline-block",fontSize:35,fontWeight:950,marginTop:25}}>Complete Cozy Home → 5 free packs</div>
  </div>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:35,top:180,width:570,height:660,objectFit:"contain"}}/>
</AbsoluteFill>;

const Closing = () => <AbsoluteFill style={{background:ink,fontFamily:font}}>
  <Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,#243148f8,#243148e3 47%,transparent 80%)"}}/>
  <div style={{position:"absolute",left:90,top:225,color:cream,fontSize:78,fontWeight:950,lineHeight:1.04}}>WHICH CORNER<br/>IS YOURS?</div>
  <div style={{position:"absolute",left:95,top:645,color:"#f6d49a",fontSize:39,fontWeight:850}}>Find @PurrrfolioBot in Telegram</div>
  <Img src={staticFile("cards/boxie.png")} style={{position:"absolute",right:140,top:175,width:355,height:533,borderRadius:15,boxShadow:"0 18px 42px #142033aa"}}/>
</AbsoluteFill>;

const Captions=()=>{const frame=useCurrentFrame();const cue=captions.find(c=>frame>=Math.floor(c.startMs*30/1000)&&frame<Math.ceil(c.endMs*30/1000));return cue?<div style={{position:"absolute",bottom:26,left:160,right:160,textAlign:"center",fontFamily:font}}><span style={{display:"inline-block",maxWidth:1510,padding:"11px 21px",borderRadius:16,background:"#142033ed",boxShadow:"0 8px 18px #14203377",color:"white",fontSize:34,fontWeight:750,lineHeight:1.2}}>{cue.text}</span></div>:null};

export const CozySunday:React.FC=()=>{const frame=useCurrentFrame();const sec=frame/30;const shot=shotEnds.findIndex(end=>sec<end);const fade=interpolate(frame,[0,18,2442,2460],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});return <AbsoluteFill style={{background:ink,opacity:fade}}>
  <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={f=>f<120||f>2310?1:0.708}/>
  <Sequence from={120}><Audio src={staticFile(`audio/generated/${run}-narration.wav`)}/></Sequence>
  {shot===0?<Opening/>:shot>=1&&shot<=3?<Gallery index={shot-1}/>:shot===4?<Facts/>:<Closing/>}
  <Captions/>
</AbsoluteFill>};

const thumbBase:React.CSSProperties={fontFamily:font,background:ink,color:cream};
export const CozyThumbnailBox:React.FC=()=><AbsoluteFill style={thumbBase}>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(120deg,#a68465,#3e5065,#d9bd84)"}}/>
  <Img src={staticFile("cards/boxie.png")} style={{position:"absolute",left:58,top:43,width:390,height:585,borderRadius:16,boxShadow:"0 20px 40px #142033aa"}}/>
  <div style={{position:"absolute",right:50,top:160,width:700,textAlign:"right",fontSize:76,fontWeight:950,lineHeight:.98}}>BOX<br/>ALREADY TAKEN?</div>
  <div style={{position:"absolute",right:52,top:388,fontSize:29,fontWeight:900,color:gold}}>LEGENDARY · COZY HOME</div>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:50,bottom:18,width:220,height:220,objectFit:"cover",borderRadius:120,border:`5px solid ${gold}`}}/>
</AbsoluteFill>;
export const CozyThumbnailCorners:React.FC=()=><AbsoluteFill style={thumbBase}>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(115deg,#3d4d64,#91765f,#d9b778)"}}/>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:8,top:65,width:465,height:570,objectFit:"contain"}}/>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,#243148ed,#243148b9 58%,transparent)"}}/>
  <div style={{position:"absolute",left:54,top:40,fontSize:24,fontWeight:900,letterSpacing:3,color:gold}}>SUNDAY PAWCAST</div>
  <div style={{position:"absolute",left:54,top:137,fontSize:77,fontWeight:950,lineHeight:.95}}>PICK YOUR<br/>COZY CORNER</div>
  <div style={{position:"absolute",left:57,top:405,display:"flex",gap:16}}>{["blanket-burrito","fireplace-friend","boxie"].map(id=><Img key={id} src={staticFile(`cards/${id}.png`)} style={{width:142,height:213,borderRadius:10,boxShadow:"0 12px 24px #142033bb"}}/>)}</div>
</AbsoluteFill>;
