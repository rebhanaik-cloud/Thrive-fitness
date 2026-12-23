export type CoachVoiceTone = 'warm' | 'calm' | 'energetic';
export interface VoiceOptionInfo { voice: SpeechSynthesisVoice; score: number; isNatural: boolean; }
export function rankSpeechVoices(voices:SpeechSynthesisVoice[]):VoiceOptionInfo[]{
 return voices.map(voice=>{const n=voice.name.toLowerCase();const l=voice.lang.toLowerCase();const natural=/(natural|neural|online|enhanced|premium|google|aria|jenny|ava|emma|andrew|neerja|samantha)/.test(n);return {voice,score:(l.startsWith('en')?30:0)+(natural?60:0),isNatural:natural};}).sort((a,b)=>b.score-a.score);
}
export interface SpeechController { cancel:()=>void; }
export function speakNaturally(args:{text:string;voiceURI?:string;tone?:CoachVoiceTone;voices?:SpeechSynthesisVoice[];onStart?:()=>void;onEnd?:()=>void;onError?:()=>void}):SpeechController{
 const synth=window.speechSynthesis; synth.cancel();
 const utterance=new SpeechSynthesisUtterance(args.text);
 const voice=args.voices?.find(v=>v.voiceURI===args.voiceURI); if(voice) utterance.voice=voice;
 utterance.rate=args.tone==='calm'?0.88:args.tone==='energetic'?1.06:0.96;
 utterance.pitch=args.tone==='calm'?0.97:args.tone==='energetic'?1.08:1.03;
 utterance.onstart=()=>args.onStart?.(); utterance.onend=()=>args.onEnd?.(); utterance.onerror=()=>args.onError?.();
 synth.speak(utterance); return {cancel:()=>synth.cancel()};
}
