import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Send,Loader2,ShieldCheck,Mic,MicOff,Volume2,VolumeX,PhoneCall,RotateCcw,Sparkles,Square} from 'lucide-react';
import {AiOrb} from '../brand/AiOrb';
import {AiChatMessage,ThriveAppState} from '../../types/thrive';
import {COACH_TOPIC_META,CoachTopic,detectCoachTopic,generateLocalCoachReply} from '../../lib/coachEngine';
import {CoachVoiceTone,rankSpeechVoices,speakNaturally,SpeechController} from '../../lib/humanSpeech';

interface Props {state:ThriveAppState;onAddAiMessage:(msg:AiChatMessage)=>void;onToggleDataPermission:()=>void;}
interface RecognitionResult {transcript:string;}
interface RecognitionEvent {results:ArrayLike<ArrayLike<RecognitionResult>>;}
interface Recognition {lang:string;interimResults:boolean;maxAlternatives:number;start:()=>void;stop:()=>void;onresult:((e:RecognitionEvent)=>void)|null;onerror:((e:{error?:string})=>void)|null;onend:(()=>void)|null;}
type RecognitionCtor=new()=>Recognition;
declare global {interface Window {SpeechRecognition?:RecognitionCtor;webkitSpeechRecognition?:RecognitionCtor;}}
const STARTERS=['I feel stressed about college','Help me plan my study day','Create a gentle workout plan','How can I improve my sleep?','Suggest a balanced student meal'];
export const AiCoachView:React.FC<Props>=({state,onAddAiMessage,onToggleDataPermission})=>{
 const [input,setInput]=useState('');const [sending,setSending]=useState(false);const [error,setError]=useState('');
 const [topic,setTopic]=useState<CoachTopic>('general');const [followUps,setFollowUps]=useState(STARTERS);
 const [tone,setTone]=useState<CoachVoiceTone>('warm');const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const [voiceURI,setVoiceURI]=useState('');const [autoSpeak,setAutoSpeak]=useState(false);const [listening,setListening]=useState(false);const [handsFree,setHandsFree]=useState(false);const [speaking,setSpeaking]=useState(false);
 const scrollRef=useRef<HTMLDivElement>(null);const recognitionRef=useRef<Recognition|null>(null);const speechRef=useRef<SpeechController|null>(null);
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window;
 const ranked=useMemo(()=>rankSpeechVoices(voices),[voices]);
 const activeMeta=COACH_TOPIC_META[topic];
 useEffect(()=>{if(!supported)return;const load=()=>{const list=window.speechSynthesis.getVoices();setVoices(list);if(!voiceURI&&list.length)setVoiceURI(rankSpeechVoices(list)[0]?.voice.voiceURI||list[0].voiceURI);};load();window.speechSynthesis.addEventListener?.('voiceschanged',load);return()=>window.speechSynthesis.removeEventListener?.('voiceschanged',load);},[supported,voiceURI]);
 useEffect(()=>{scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight,behavior:'smooth'});},[state.aiMessages.length,sending]);
 useEffect(()=>()=>{speechRef.current?.cancel();recognitionRef.current?.stop();},[]);
 const stopSpeaking=()=>{speechRef.current?.cancel();speechRef.current=null;setSpeaking(false);};
 const speak=(text:string,voiceTone=tone)=>{if(!supported)return;stopSpeaking();speechRef.current=speakNaturally({text,voiceURI,tone:voiceTone,voices,onStart:()=>setSpeaking(true),onEnd:()=>setSpeaking(false),onError:()=>setSpeaking(false)});};
 const sendMessage=useCallback(async(prompt:string)=>{
  const message=prompt.trim();if(!message||sending)return;setInput('');setError('');stopSpeaking();
  const detected=detectCoachTopic(message,topic==='general'?undefined:topic).topic;setTopic(detected);
  const userMsg:AiChatMessage={id:`ai-u-${Date.now()}`,role:'user',content:message,createdAt:new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};onAddAiMessage(userMsg);setSending(true);
  let reply='';let finalTopic=detected;let fallback=false;
  try{
   const totalDistanceKm=state.activities.reduce((sum,a)=>sum+a.distanceKm,0);
   const nutritionCalories=state.meals.reduce((sum,m)=>sum+m.calories,0);
   const proteinG=state.meals.reduce((sum,m)=>sum+m.proteinG,0);
   const completedHabits=state.habits.filter(h=>h.completedToday).length;
   const history=state.aiMessages.slice(-8).map(m=>({role:m.role,content:m.content.slice(0,900)}));
   const res=await fetch('/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,useUserContext:state.profile.aiDataPermission,history,context:state.profile.aiDataPermission?{firstName:state.profile.firstName,caloriesKcal:state.metrics.caloriesKcal,steps:state.metrics.steps,activeMinutes:state.metrics.activeMinutes,waterLiters:state.metrics.waterLiters,weeklySessionsDone:state.metrics.weeklySessionsDone,weeklySessionGoal:state.profile.weeklySessionGoal,totalDistanceKm,nutritionCalories,proteinG,completedHabits,totalHabits:state.habits.length}:undefined})});
   const data=await res.json();if(!res.ok&&res.status!==503)throw new Error(data.error||'AI Coach is temporarily unavailable.');
   if(res.status===503){fallback=true;const local=generateLocalCoachReply(message,state,history,topic);reply=local.reply;finalTopic=local.topic;}
   else reply=String(data.reply||'I could not generate a response. Please try again.');
  }catch(e){if(e instanceof TypeError){fallback=true;const local=generateLocalCoachReply(message,state,[],topic);reply=local.reply;finalTopic=local.topic;}else{setError(e instanceof Error?e.message:'Unable to reach AI Coach.');setSending(false);return;}}
  setTopic(finalTopic);setFollowUps(COACH_TOPIC_META[finalTopic].defaultFollowUps);
  const answer:AiChatMessage={id:`ai-a-${Date.now()}`,role:'assistant',content:reply,createdAt:new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};onAddAiMessage(answer);setSending(false);
  if(autoSpeak||handsFree)speak(reply,finalTopic==='mental-health'||finalTopic==='crisis-safety'||finalTopic==='sleep-recovery'?'calm':tone);
  if(fallback)setError('Using the built-in topic-aware coach because the AI service is unavailable.'); 
 },[sending,topic,state,onAddAiMessage,autoSpeak,handsFree,tone]);
 const toggleMic=()=>{
  const Ctor=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Ctor){setError('Voice input is not supported in this browser. Try a current Chrome or Edge browser.');return;}
  if(listening){recognitionRef.current?.stop();setListening(false);return;}
  stopSpeaking();const rec=new Ctor();rec.lang='en-IN';rec.interimResults=false;rec.maxAlternatives=1;rec.onresult=e=>{const t=e.results[0]?.[0]?.transcript?.trim();if(t)void sendMessage(t);};rec.onerror=e=>{setListening(false);setError(`Microphone error: ${e.error||'permission denied'}`);};rec.onend=()=>setListening(false);recognitionRef.current=rec;setListening(true);rec.start();
 };
 const newChat=()=>{stopSpeaking();setError('');setTopic('general');setFollowUps(STARTERS);};
 const messages=state.aiMessages.slice(-40);
 return <div className="space-y-5 pb-8">
  <header className="flex flex-wrap items-center justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6B4EFF]"><Sparkles className="h-4 w-4"/> Student wellness companion</div><h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">THRIVE AI Coach</h1><p className="mt-1 text-sm text-[#6E648C]">Ask about mental well-being, academics, sleep, fitness and nutrition.</p></div><div className="flex flex-wrap gap-2"><button onClick={newChat} className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE4FA] bg-white px-3 py-2 text-xs font-semibold text-[#5B507A]"><RotateCcw className="h-3.5 w-3.5"/>New chat</button><button onClick={()=>setAutoSpeak(v=>!v)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold ${autoSpeak?'border-[#6B4EFF] bg-[#6B4EFF] text-white':'border-[#EAE4FA] bg-white text-[#5B507A]'}`}>{autoSpeak?<Volume2 className="h-3.5 w-3.5"/>:<VolumeX className="h-3.5 w-3.5"/>}{autoSpeak?'Auto voice on':'Auto voice off'}</button><button onClick={()=>setHandsFree(v=>!v)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold ${handsFree?'border-rose-500 bg-rose-500 text-white':'border-[#EAE4FA] bg-white text-[#5B507A]'}`}><PhoneCall className="h-3.5 w-3.5"/>{handsFree?'End voice mode':'Hands-free mode'}</button></div></header>
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE4FA] bg-white p-3"><span className="rounded-full px-3 py-1.5 text-xs font-bold" style={{background:activeMeta.bg,color:activeMeta.color,border:`1px solid ${activeMeta.border}`}}>Topic · {activeMeta.label}</span><div className="flex items-center gap-2"><label className="text-xs text-[#6E648C]">Voice tone</label><select value={tone} onChange={e=>setTone(e.target.value as CoachVoiceTone)} className="rounded-lg border border-[#E5DDF7] bg-white px-2 py-1.5 text-xs"><option value="warm">Warm</option><option value="calm">Calm</option><option value="energetic">Energetic</option></select>{voices.length>0&&<select aria-label="Voice" value={voiceURI} onChange={e=>setVoiceURI(e.target.value)} className="max-w-40 rounded-lg border border-[#E5DDF7] bg-white px-2 py-1.5 text-xs">{ranked.map(v=><option key={v.voice.voiceURI} value={v.voice.voiceURI}>{v.voice.name}</option>)}</select>}</div></div>
  <div className="grid gap-5 lg:grid-cols-[.7fr_1.3fr]"><aside className="thrive-card flex flex-col items-center justify-center rounded-[26px] p-6 text-center"><AiOrb size="md" speaking={speaking} label={listening?'Listening…':speaking?'Speaking…':'Ask me anything'} subtitle={activeMeta.label}/><p className="mt-4 text-xs leading-relaxed text-[#7C729B]">General wellness guidance only. THRIVE does not diagnose or replace professional care.</p><div className="mt-4 flex gap-2"><button onClick={toggleMic} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold ${listening?'bg-rose-500 text-white':'bg-[#F0EAFF] text-[#4E31E0]'}`}>{listening?<MicOff className="h-4 w-4"/>:<Mic className="h-4 w-4"/>}{listening?'Stop listening':'Voice input'}</button>{speaking&&<button onClick={stopSpeaking} className="rounded-full bg-[#24194A] px-4 py-2.5 text-xs font-semibold text-white"><Square className="mr-1 inline h-3 w-3"/>Stop</button>}</div></aside>
   <section className="thrive-card flex min-h-[500px] max-h-[680px] flex-col overflow-hidden rounded-[26px]"><div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-5">{messages.length===0&&<div className="rounded-2xl bg-[#F8F5FF] p-4"><p className="text-sm font-semibold text-[#4B3B70]">Hi {state.profile.firstName}! What would you like support with today?</p><div className="mt-3 flex flex-wrap gap-2">{STARTERS.map(p=><button key={p} onClick={()=>void sendMessage(p)} className="rounded-full bg-white px-3 py-2 text-xs text-[#5B3DF5]">{p}</button>)}</div></div>}{messages.map(m=><div key={m.id} className={`flex ${m.role==='user'?'justify-end':'justify-start'}`}><div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role==='user'?'bg-gradient-to-r from-[#8D6BFF] to-[#6B4EFF] text-white':'border border-[#E9E0FC] bg-[#F6F2FF] text-[#24194A]'}`}>{m.content}<div className="mt-1.5 text-[10px] opacity-60">{m.createdAt}</div>{m.role==='assistant'&&<button onClick={()=>speak(m.content)} className="mt-2 block text-[10px] font-semibold text-[#5B3DF5]"><Volume2 className="mr-1 inline h-3 w-3"/>Read aloud</button>}</div></div>)}{sending&&<div className="flex items-center gap-2 text-xs text-[#7C729B]"><Loader2 className="h-4 w-4 animate-spin"/>Thinking…</div>}{error&&<p role="status" className="rounded-xl bg-[#FFF7ED] p-3 text-xs text-[#9A3412]">{error}</p>}</div>
    <div className="space-y-3 border-t border-[#F0EBFA] bg-white/80 p-4"><div className="flex flex-wrap gap-1.5">{followUps.map(p=><button key={p} disabled={sending} onClick={()=>void sendMessage(p)} className="rounded-full bg-[#F5F1FF] px-3 py-1.5 text-xs font-medium text-[#4E31E0] disabled:opacity-50">{p}</button>)}</div><form onSubmit={e=>{e.preventDefault();void sendMessage(input);}} className="flex gap-2"><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Type what’s on your mind…" className="min-w-0 flex-1 rounded-full border border-[#E5DCFA] bg-[#F8F5FF] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"/><button type="submit" disabled={sending||!input.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6B4EFF] text-white disabled:opacity-50"><Send className="h-4 w-4"/></button></form></div>
   </section></div>
  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE4FA] bg-white p-3"><div className="flex items-center gap-2 text-xs text-[#6E648C]"><ShieldCheck className="h-4 w-4 text-[#6B4EFF]"/>Personal metrics are shared only when you enable context sharing.</div><button onClick={onToggleDataPermission} className={`rounded-full px-3 py-2 text-xs font-semibold ${state.profile.aiDataPermission?'bg-[#ECE7FF] text-[#4E31E0]':'bg-[#F3F0F8] text-[#6E648C]'}`}>{state.profile.aiDataPermission?'Sharing context · On':'Privacy mode · On'}</button></div>
 </div>;
};
