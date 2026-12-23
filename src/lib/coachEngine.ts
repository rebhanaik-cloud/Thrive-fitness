import { ThriveAppState } from '../types/thrive';

export type CoachTopic = 'mental-health' | 'physical-health' | 'fitness' | 'nutrition' | 'sleep-recovery' | 'crisis-safety' | 'general';
export const COACH_TOPIC_META: Record<CoachTopic,{label:string;bg:string;color:string;border:string;defaultFollowUps:string[]}> = {
 'mental-health':{label:'Mental well-being',bg:'#F3EEFF',color:'#5B3DF5',border:'#DDD0FF',defaultFollowUps:['Guide me through a breathing reset','Help me reframe a stressful thought','Suggest one small self-care step']},
 'physical-health':{label:'Physical well-being',bg:'#E8F8EE',color:'#15803D',border:'#BDE9CC',defaultFollowUps:['What gentle movement can I try?','When should I seek medical help?']},
 fitness:{label:'Fitness',bg:'#EEF2FF',color:'#3730A3',border:'#C7D2FE',defaultFollowUps:['Create a beginner workout','How can I build stamina safely?']},
 nutrition:{label:'Nutrition',bg:'#FEF3C7',color:'#B45309',border:'#FDE68A',defaultFollowUps:['Suggest a balanced student meal','Give me easy snack ideas']},
 'sleep-recovery':{label:'Sleep & recovery',bg:'#E0F2FE',color:'#075985',border:'#BAE6FD',defaultFollowUps:['Build a wind-down routine','How can I reset my sleep schedule?']},
 'crisis-safety':{label:'Immediate support',bg:'#FEE2E2',color:'#991B1B',border:'#FECACA',defaultFollowUps:['Help me contact someone I trust','Guide me through grounding']},
 general:{label:'General',bg:'#F3EEFF',color:'#5B507A',border:'#E5DDF7',defaultFollowUps:['I feel stressed and low on energy','Help me build a realistic workout routine','How can I balance rest and movement?']},
};
export function detectCoachTopic(message:string, prior?:CoachTopic):{topic:CoachTopic}{
 const m=message.toLowerCase();
 if(/suicid|kill myself|end my life|self.harm|hurt myself|not safe|want to die/.test(m)) return {topic:'crisis-safety'};
 if(/anxious|anxiety|panic|overwhelm|sad|lonely|stress|cry|mood|mental|emotion/.test(m)) return {topic:'mental-health'};
 if(/sleep|insomnia|tired|fatigue|rest|recover/.test(m)) return {topic:'sleep-recovery'};
 if(/pain|injur|sick|symptom|headache|fever/.test(m)) return {topic:'physical-health'};
 if(/food|eat|meal|calorie|protein|nutrition|water|diet/.test(m)) return {topic:'nutrition'};
 if(/workout|exercise|run|walk|fitness|muscle|training/.test(m)) return {topic:'fitness'};
 return {topic:prior || 'general'};
}
export function generateLocalCoachReply(message:string,state:ThriveAppState,history:{role:string;content:string}[] = [],prior?:CoachTopic){
 const topic=detectCoachTopic(message,prior).topic;
 const name=state.profile.firstName || 'there';
 const goalSummary=state.profile.goals.length?state.profile.goals.slice(0,2).join(' and '):'building a healthy routine';
 const experience=state.profile.experience;
 const replies:Record<CoachTopic,string>={
 'crisis-safety':`I'm really sorry this feels so heavy, ${name}. Your safety matters more than solving anything here. If you might act on thoughts of harming yourself, please move near a trusted person now and contact local emergency services or a crisis helpline. If you can, tell someone plainly: “I don't feel safe being alone right now.” I can stay with you while you take that next step. I’m not a crisis service.`,
 'mental-health':`Thanks for telling me, ${name}. I know your goals include ${goalSummary}, but your well-being matters more than pushing through every day. Take one slow, comfortable breath and check in: what feels heaviest right now—stress, low mood, pressure, or lack of energy? We can make a small plan that protects your mental health and still supports your goals.`,
 'sleep-recovery':`Try a gentle reset tonight: dim bright screens, keep the room comfortable, and choose a consistent wind-down time. If your mind is busy, write tomorrow's first task on paper so you don't have to hold it in your head. Avoid trying to force sleep; rest quietly and keep a steady routine.`,
 'fitness':`Let's build around your goal of ${goalSummary}. Since your current experience level is ${experience}, start with a 5-minute warm-up, then choose 2–3 manageable movements with controlled form and enough rest. Your current activity snapshot is ${state.metrics.steps} steps and ${state.metrics.activeMinutes} active minutes today, so adjust intensity to how you feel rather than chasing numbers. Stop for sharp pain, dizziness or unusual breathlessness.`,
 'nutrition':`Aim for a balanced meal with a source of protein, vegetables or fruit, and a satisfying carbohydrate. Keep water nearby and avoid treating calories as a measure of your worth. Your needs vary by age, activity and health; this app can't prescribe a clinical diet.`,
 'physical-health':`I can share general wellness information, but I can't diagnose symptoms. If symptoms are severe, sudden, worsening or worrying, seek advice from a qualified healthcare professional. Tell me what you're experiencing and how long it has been happening, without sharing private identifying details.`,
 general:`I'm here with you, ${name}. I can help with your mental well-being and fitness together. I see your current focus is ${goalSummary}, and your fitness experience is ${experience}. How are your mood and energy today? We'll shape a realistic next step around both—not just exercise targets.`
 };
 return {topic,reply:replies[topic],followUps:COACH_TOPIC_META[topic].defaultFollowUps,suggestedTone:(topic==='mental-health'||topic==='crisis-safety'||topic==='sleep-recovery'?'calm':'warm') as 'calm'|'warm'};
}
