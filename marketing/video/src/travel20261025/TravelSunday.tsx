import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from "remotion";
import captions from "../../../runs/youtube-full-20261025-sunday-01/captions/en.json";

const run = "youtube-full-20261025-sunday-01";
const ink = "#243148";
const cream = "#fff3df";
const gold = "#e8bc73";
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const groups = [
  [["backpacker", "Backpacker", "COMMON"], ["camper", "Camper", "COMMON"], ["tourist", "Tourist", "COMMON"], ["hitchhiker", "Hitchhiker", "UNCOMMON"]],
  [["sailor", "Sailor", "UNCOMMON"], ["train-rider", "Train Rider", "UNCOMMON"], ["mountain-climber", "Mountain Climber", "RARE"], ["desert-traveler", "Desert Traveler", "RARE"]],
  [["balloonist", "Balloonist", "EPIC"], ["polar-explorer", "Polar Explorer", "EPIC"], ["wanderer", "Wanderer", "LEGENDARY"], ["worldwalker", "Worldwalker", "MYTHIC"]],
] as const;
const pageTitles = ["THE WEEKEND PLAN", "THE ROUTE GROWS", "APPARENTLY, EVERYWHERE"];
const palettes = [
  ["#ebd6b3", "#c7dce6"], ["#ead6be", "#b3cadc"], ["#e4c9a9", "#b2c6d8"],
];
const shotEnds = [20.1, 32.8, 49.15, 64.55, 84.2, 100];

const Header = ({page}: {page: string}) => <div style={{position:"absolute", top:35, left:70, right:70, display:"flex", justifyContent:"space-between", color:ink, fontFamily:font, fontSize:25, fontWeight:900, letterSpacing:2}}>
  <span>🐾 SUNDAY PAWCAST</span><span>TRAVEL · COLLECTION GALLERY</span><span>{page}</span>
</div>;

const Gallery = ({index}: {index:number}) => {
  const frame = useCurrentFrame();
  const [light, shade] = palettes[index];
  return <AbsoluteFill style={{background:`radial-gradient(circle at 16% 10%, ${light}, ${shade} 65%, #e4d6c9)`, fontFamily:font}}>
    <Header page={`${index + 1} / 3`}/>
    <div style={{position:"absolute", top:118, left:75, color:ink, fontSize:46, fontWeight:950, letterSpacing:1}}>{pageTitles[index]}</div>
    <div style={{position:"absolute", top:200, left:84, right:84, display:"flex", justifyContent:"space-between"}}>
      {groups[index].map(([id,name,rarity], i) => <div key={id} style={{width:390, textAlign:"center", transform:`translateY(${Math.sin((frame+i*14)/85)*4}px)`}}>
        <Img src={staticFile(`cards/${id}.png`)} style={{width:350,height:525,objectFit:"cover",borderRadius:15,boxShadow:"0 17px 34px #23314855"}}/>
        <div style={{marginTop:13,fontSize:32,fontWeight:950,color:ink,whiteSpace:"nowrap"}}>{name}</div>
        <div style={{marginTop:4,fontSize:23,fontWeight:900,color:"#84552f",letterSpacing:2}}>{rarity}</div>
      </div>)}
    </div>
    <div style={{position:"absolute", bottom:132, left:75, color:ink, fontSize:26, fontWeight:850}}>12 real cards · one Travel collection</div>
  </AbsoluteFill>;
};

const Opening = () => <AbsoluteFill style={{background:"linear-gradient(118deg,#dfcfb8,#f8e7c8,#d4e0e1)",fontFamily:font}}>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:70,top:60,width:900,height:900,objectFit:"contain"}}/>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,#243148f8,#243148e5 47%,transparent 76%)"}}/>
  <div style={{position:"absolute",top:75,left:85,color:gold,fontSize:30,fontWeight:900,letterSpacing:4}}>SUNDAY PAWCAST · COLLECTION GALLERY</div>
  <div style={{position:"absolute",top:240,left:85,color:cream,fontSize:107,fontWeight:950,lineHeight:.98}}>ONE WEEKEND.<br/>EVERYWHERE.</div>
  <div style={{position:"absolute",top:610,left:88,color:"#f6d49a",fontSize:43,fontWeight:850}}>12 Travel cat cards · one big itinerary</div>
</AbsoluteFill>;

const Facts = () => <AbsoluteFill style={{background:"linear-gradient(115deg,#f2d6ad,#d9dfcf,#b9d2da)",fontFamily:font}}>
  <Header page="THE COLLECTION"/>
  <div style={{position:"absolute",left:95,top:177,width:1100,color:ink}}>
    <div style={{fontSize:72,fontWeight:950,lineHeight:1.03}}>TWELVE STOPS.<br/>ONE COLLECTION.</div>
    <div style={{fontSize:35,fontWeight:760,marginTop:30}}>No month, date, or group-only drop restriction</div>
    <div style={{fontSize:35,fontWeight:760,marginTop:16}}>3 random cards per pack · 1 free-card draw</div>
    <div style={{fontSize:32,fontWeight:850,marginTop:18}}>A Travel card is never guaranteed.</div>
    <div style={{background:"#fff4dfef",border:"4px solid #d4ad73",borderRadius:24,padding:"18px 25px",display:"inline-block",fontSize:36,fontWeight:950,marginTop:25}}>Complete Travel → 5 free packs</div>
  </div>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:35,top:180,width:570,height:660,objectFit:"contain"}}/>
</AbsoluteFill>;

const Closing = () => <AbsoluteFill style={{background:ink,fontFamily:font}}>
  <Img src={staticFile("host/purrrfolio-anchor-outro.png")} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,#243148f8,#243148dd 43%,transparent 75%)"}}/>
  <div style={{position:"absolute",left:90,top:245,color:cream,fontSize:76,fontWeight:950,lineHeight:1.05}}>WHERE WOULD<br/>YOU GO FIRST?</div>
  <div style={{position:"absolute",left:95,top:650,color:"#f6d49a",fontSize:39,fontWeight:850}}>Find @PurrrfolioBot in Telegram</div>
</AbsoluteFill>;

const Captions = () => {
  const frame=useCurrentFrame();
  const cue=captions.find(c=>frame>=Math.floor(c.startMs*30/1000)&&frame<Math.ceil(c.endMs*30/1000));
  return cue?<div style={{position:"absolute",bottom:27,left:165,right:165,textAlign:"center",fontFamily:font}}><span style={{display:"inline-block",maxWidth:1510,padding:"11px 22px",borderRadius:16,background:"#142033ed",boxShadow:"0 8px 18px #14203377",color:"white",fontSize:34,fontWeight:750,lineHeight:1.22}}>{cue.text}</span></div>:null;
};

export const TravelSunday:React.FC=()=>{
  const frame=useCurrentFrame();
  const sec=frame/30;
  const shot=shotEnds.findIndex(end=>sec<end);
  const fade=interpolate(frame,[0,18,2982,3000],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return <AbsoluteFill style={{background:ink,opacity:fade}}>
    <Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={(f)=>f<120||f>2850?1:0.708}/>
    <Sequence from={120}><Audio src={staticFile(`audio/generated/${run}-narration.wav`)}/></Sequence>
    {shot===0?<Opening/>:shot>=1&&shot<=3?<Gallery index={shot-1}/>:shot===4?<Facts/>:<Closing/>}
    <Captions/>
  </AbsoluteFill>;
};

const thumbBase:React.CSSProperties={fontFamily:font,background:ink,color:cream};
export const TravelThumbnailWeekend:React.FC=()=><AbsoluteFill style={thumbBase}>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(115deg,#3d4d64,#897d6d,#d9b778)"}}/>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:0,top:66,width:500,height:570,objectFit:"contain"}}/>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(90deg,#243148ef,#243148b9 59%,transparent)"}}/>
  <div style={{position:"absolute",left:55,top:40,fontSize:24,fontWeight:900,letterSpacing:3,color:gold}}>SUNDAY PAWCAST</div>
  <div style={{position:"absolute",left:55,top:138,fontSize:79,fontWeight:950,lineHeight:.94}}>ONE WEEKEND.<br/>EVERYWHERE.</div>
  <div style={{position:"absolute",left:56,top:402,display:"flex",gap:15}}>{["camper","hitchhiker","worldwalker"].map(id=><Img key={id} src={staticFile(`cards/${id}.png`)} style={{width:148,height:222,borderRadius:10,boxShadow:"0 12px 24px #142033bb"}}/>)}</div>
</AbsoluteFill>;

export const TravelThumbnailWorld:React.FC=()=><AbsoluteFill style={thumbBase}>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(120deg,#a68267,#3f4d64,#d4b778)"}}/>
  <Img src={staticFile("cards/worldwalker.png")} style={{position:"absolute",left:65,top:44,width:398,height:598,borderRadius:17,boxShadow:"0 22px 42px #142033aa"}}/>
  <div style={{position:"absolute",right:48,top:170,width:720,textAlign:"right",fontSize:79,fontWeight:950,lineHeight:.97}}>GOING<br/>EVERYWHERE?</div>
  <div style={{position:"absolute",right:52,top:390,fontSize:31,fontWeight:900,color:gold}}>MYTHIC · TRAVEL COLLECTION</div>
  <Img src={staticFile("host/purrrfolio-anchor.png")} style={{position:"absolute",right:50,bottom:15,width:235,height:235,objectFit:"cover",borderRadius:120,border:`5px solid ${gold}`}}/>
</AbsoluteFill>;
