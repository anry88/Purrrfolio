import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import captions from '../../../runs/youtube-short-20261109-monday-01/captions/en.json';

const run = 'youtube-short-20261109-monday-01';
const font = '"Avenir Next", "Trebuchet MS", sans-serif';
const ink = '#372a24';
const card = staticFile('cards/cookie.png');
const paper: React.CSSProperties = {fontFamily: font, color: ink, background: 'radial-gradient(circle at 50% 22%, #fff3d5, #d3a674 69%, #754d3b)'};

const Heading: React.FC<{eyebrow: string; title: string; top?: number}> = ({eyebrow, title, top = 170}) => <div style={{position:'absolute', top, left:62, right:62, textAlign:'center'}}><div style={{fontSize:29, fontWeight:900, letterSpacing:3.5}}>{eyebrow}</div><div style={{fontSize:73, fontWeight:950, lineHeight:1.05, marginTop:13}}>{title}</div></div>;
const FullCard: React.FC<{width?: number; top?: number; left?: number; rotate?: number}> = ({width=610, top=425, left=235, rotate=0}) => <Img src={card} style={{position:'absolute', width, height:width*1.5, top, left, borderRadius:25, transform:`rotate(${rotate}deg)`, boxShadow:'0 28px 58px #442b256d'}}/>;
const Evidence: React.FC<{top?: number}> = ({top=460}) => <div style={{position:'absolute', top, left:110, width:860, height:740, overflow:'hidden', borderRadius:34, border:'12px solid #fff4dc', boxShadow:'0 25px 55px #50302766'}}><Img src={card} style={{position:'absolute', width:1260, height:1890, top:-390, left:-206}}/></div>;
const Note: React.FC<{text:string; top?:number}> = ({text,top=1390}) => <div style={{position:'absolute', top, left:112, right:112, borderRadius:22, padding:'18px 24px', background:'#fff9e8', textAlign:'center', fontSize:40, fontWeight:900, boxShadow:'0 13px 31px #4d2f263b'}}>{text}</div>;

const Hook = () => <AbsoluteFill style={paper}><Heading eyebrow="COOKIE QUALITY CONTROL" title="Who ate the evidence?"/><Evidence top={495}/><Note text="The inspector is on the case."/></AbsoluteFill>;
const Job = () => <AbsoluteFill style={{...paper, background:'radial-gradient(circle at 50% 18%, #fff2d7, #d9b187 69%, #8d654f)'}}><Heading eyebrow="A VERY SERIOUS JOB" title="Guard the cookies"/><FullCard width={560} left={260} top={420}/><Note text="Tiny chef. Giant responsibility." top={1390}/></AbsoluteFill>;
const Clue = () => <AbsoluteFill style={{...paper, background:'radial-gradient(circle at 50% 25%, #f8dfb1, #b87745 72%, #684032)'}}><Heading eyebrow="THE EVIDENCE" title="One giant bite"/><Evidence top={440}/><Note text="The suspect is very close."/></AbsoluteFill>;
const Reveal = () => <AbsoluteFill style={{...paper, background:'radial-gradient(circle at 50% 20%, #fff1d0, #e2b282 67%, #8d5d47)'}}><Heading eyebrow="FOOD COLLECTION" title="Meet Cookie"/><FullCard width={625} left={228} top={410}/><Note text="Cookie · Common" top={1380}/></AbsoluteFill>;
const Question = () => <AbsoluteFill style={paper}><Heading eyebrow="YOUR COLLECTION" title="Keep the culprit?"/><FullCard width={585} left={250} top={430} rotate={-3}/><Note text="Report it  ·  or collect it?"/></AbsoluteFill>;
const End = () => <AbsoluteFill style={{...paper, background:'linear-gradient(155deg, #f7e8c8, #c49d73)'}}><Heading eyebrow="COLLECT COZY CAT CARDS" title="Cookie" top={240}/><FullCard width={560} left={260} top={510}/><Note text="Find @PurrrfolioBot in Telegram" top={1395}/></AbsoluteFill>;

const Burned = () => {const ms=useCurrentFrame()*1000/30;const cue=captions.find(c=>ms>=c.startMs&&ms<c.endMs);return cue?<div style={{position:'absolute',bottom:92,left:64,right:64,padding:'17px 22px',borderRadius:21,background:'#2d211ce9',color:'#fffaf0',fontFamily:font,fontSize:34,fontWeight:850,lineHeight:1.14,textAlign:'center'}}>{cue.text}</div>:null};
export const CookieInspectorVideo = () => {const f=useCurrentFrame();const scene=f<105?<Hook/>:f<225?<Job/>:f<360?<Clue/>:f<510?<Reveal/>:f<690?<Question/>:<End/>;return <AbsoluteFill><Audio src={staticFile(`audio/generated/${run}-music.wav`)} volume={x=>x>=36&&x<=682?0.708:1}/><Sequence from={36}><Audio src={staticFile(`audio/generated/${run}-voice.wav`)}/></Sequence>{scene}<Burned/></AbsoluteFill>};
export const CookieThumbnailEvidence = () => <AbsoluteFill style={paper}><Heading eyebrow="COOKIE QUALITY CONTROL" title="WHO ATE IT?" top={260}/><Evidence top={610}/><Note text="COOKIE · COMMON" top={1450}/></AbsoluteFill>;
export const CookieThumbnailCard = () => <AbsoluteFill style={{...paper,background:'linear-gradient(160deg,#fff1d1,#b8794d)'}}><Heading eyebrow="FOOD COLLECTION" title="CAUGHT RED-PAWED" top={285}/><FullCard width={605} left={238} top={615}/></AbsoluteFill>;
