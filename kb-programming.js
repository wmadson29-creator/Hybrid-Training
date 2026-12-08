/* Fixed-hardware circuit reassessment. No time cap, exercise replacement, or
   automatic load progression. Load suggestions remain provisional until observed. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./muscle-model.js'):root.HybridMuscleModel);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.HybridKbProgramming=api;})(typeof globalThis==='undefined'?null:globalThis,function(M){
 'use strict';
 const technical=/get.up|snatch|high pull|gunslinger|corkscrew|clean|swing to press|thruster|push press/i;
 const delicate=/get.up|snatch|gunslinger|corkscrew|front raise|upright row|pullover|triceps extension|bottoms?.up|overhead.*lunge|figure eight.*catch/i;
 const accessory=/curl|raise|shrug|pullover|triceps extension|upright row/i;
 const plans={three:[
  [['Turkish Get-Up',2,1],['Single-Arm Snatch',3,3],['Double Clean & Press',3,4],['Double Pause Front Squat',3,8],['Double Floor Press',3,10],['Gorilla Row',3,8],['Seated Alternating Kettlebell Press',2,6],['Kettlebell Somersault Squat',2,10],['Two-Hand Kettlebell Biceps Curl',3,10],['Kettlebell Overhead Triceps Extension',2,10],['Double Kettlebell Standing Calf Raise',3,18],['Two-Hand Swing',3,15]],
  [['Double Clean',3,4],['Double Front Squat',4,6],['Alternating Double Kettlebell Floor Press',3,8],['Double RDL',4,10],['Double Bent-Over Row',4,8],['Feet-Elevated Kettlebell Push-Up',3,10],['Double Kettlebell Sumo Deadlift',3,10],['Double Kettlebell Suitcase Split Squat',3,8],['Double Kettlebell Shrug',3,15],['Kettlebell Hammer Curl',3,10],['Two-Hand Swing',3,15]],
  [['Single-Arm High Pull',3,5],['Kettlebell Gunslinger',2,4],['Kettlebell Corkscrew Swing',2,6],['Double Swing to Press',3,4],['Double Thruster',3,6],['Double Strict Press',3,6],['Renegade Row',3,6],['Goblet Squat',3,12],['Kettlebell Upright Row',2,10],['Two-Hand Kettlebell Front Raise',2,8],['Kettlebell Pullover',3,10],['Two-Hand Swing',3,15]]
 ],four:[
  [['Turkish Get-Up',2,1],['Single-Arm High Pull',3,5],['Double Clean & Press',3,4],['Double Floor Press',4,10],['Double Bent-Over Row',4,10],['Kettlebell Upright Row',3,10],['Two-Hand Kettlebell Biceps Curl',3,10],['Kettlebell Overhead Triceps Extension',3,10],['Kettlebell Crush Press',3,12],['Two-Hand Kettlebell Front Raise',2,8]],
  [['Double Clean',3,4],['Double Pause Front Squat',4,6],['Double Kettlebell Sumo Deadlift',4,10],['Double Kettlebell Suitcase Split Squat',3,8],['Double Kettlebell Standing Calf Raise',4,18],['Kettlebell Somersault Squat',3,10],['Goblet Squat',3,12],['Double RDL',4,10],['Double Reverse Lunge',3,8],['Two-Hand Swing',4,15]],
  [['Single-Arm Snatch',3,3],['Kettlebell Gunslinger',2,4],['Kettlebell Corkscrew Swing',2,6],['Double Swing to Press',3,4],['Double Thruster',3,6],['Renegade Row',3,6],['Seated Alternating Kettlebell Press',3,6],['Double Strict Press',3,6],['Kettlebell Pullover',3,10],['Kettlebell Hammer Curl',3,12],['Double Kettlebell Standing Calf Raise',3,18]],
  [['Double Front Squat',4,6],['Double Push Press',3,5],['Feet-Elevated Kettlebell Push-Up',4,10],['Gorilla Row',4,8],['Alternating Double Kettlebell Floor Press',4,8],['Double Kettlebell Shrug',3,15],['Double Bent-Over Row',3,10],['Two-Hand Swing',4,15]]
 ]};
 const phase=n=>/get.up/i.test(n)?0:technical.test(n)?1:/^Two-Hand Swing$/.test(n)?4:accessory.test(n)?3:2;
 function order(rows){
  const pool=rows.map((r,i)=>({r,i,p:M.profile(r.exercise)})),out=[];let last=null;
  while(pool.length){const earliest=Math.min(...pool.map(x=>phase(x.r.exercise))),eligible=pool.filter(x=>phase(x.r.exercise)===earliest);let best=eligible[0],score=-Infinity;
   for(const x of eligible){const similarity=last?M.similarity(x.p,last.p,'fatigue'):0,cumulative=out.reduce((s,y)=>s+M.similarity(x.p,y.p,'fatigue')*y.r.sets,0),strengthPriority=phase(x.r.exercise)===2?(/Double (?:Pause )?Front Squat/.test(x.r.exercise)?8:/Double RDL|Sumo Deadlift/.test(x.r.exercise)?5:/Floor Press|Bent-Over Row/.test(x.r.exercise)?4:/Split Squat|Lunge/.test(x.r.exercise)?2:0):0,rank=strengthPriority-similarity*6-cumulative*.12-x.i*.001;if(rank>score){score=rank;best=x;}}
   out.push(best);last=best;pool.splice(pool.indexOf(best),1);
  }
  // Small alternating blocks provide local recovery without changing a bell.
  let group=0;return out.map((x,i)=>{const prev=out[i-1],next=out[i+1],pair=phase(x.r.exercise)===2||phase(x.r.exercise)===3;let key='';if(pair&&prev?._group&&prev.r.sets===x.r.sets&&M.similarity(x.p,prev.p,'credits')<.45)key=prev._group;else if(pair&&next&&phase(next.r.exercise)===phase(x.r.exercise)&&next.r.sets===x.r.sets&&M.similarity(x.p,next.p,'credits')<.45)key='circuit-'+(++group);x._group=key;return {...x.r,group:key,slow:phase(x.r.exercise)<=1,restSeconds:60,kbIntent:/^Two-Hand Swing$/.test(x.r.exercise)?'conditioning':technical.test(x.r.exercise)?'power':accessory.test(x.r.exercise)?'hypertrophy':'strength'};});
 }
 function redesign(three,four){const old=[three,four],out={};for(const [index,key]of ['three','four'].entries()){const byName=new Map(old[index].flat().map(r=>[r.exercise,r])),wanted=new Set(byName.keys());out[key]=plans[key].map(day=>order(day.map(([exercise,sets,base])=>{if(!byName.has(exercise))throw Error('Unknown circuit exercise '+exercise);return {...byName.get(exercise),exercise,sets,base,light:false};})));const got=new Set(out[key].flat().map(r=>r.exercise));if(got.size!==wanted.size||[...wanted].some(n=>!got.has(n)))throw Error('Circuit exercise membership changed');}return out;}
 function settings(fourDay,slot){return {kg:((fourDay?[12,14,12,14]:[12,14,12])[slot]||12),role:(fourDay?['technical upper','lower strength','technical full body','full-body strength']:['technique and upper volume','compound strength','power and accessories'])[slot],provisional:true};}
 function chooseLoad(specs,choices,history=[],approvedKg=0,fallback=12){
  const available=[...new Set(choices.filter(n=>Number.isFinite(n)&&n>=12&&n<=32))].sort((a,b)=>a-b);if(!available.length)return {kg:0,conflicts:['Two heavy adjustable kettlebells are required.'],provisional:true};
  const evidence=specs.map(spec=>{const rows=history.filter(r=>r.exercise===spec.exercise&&(r.complete||r.bad)&&r.kg>0).slice(0,2);return {spec,rows};}),known=evidence.filter(x=>x.rows.length),ceilings=known.map(x=>Math.min(...x.rows.map(r=>r.kg))),limit=ceilings.length?Math.min(...ceilings):fallback;
  // An accepted block review is authoritative. Otherwise never infer a heavier
  // load from a different exercise or a prior day's slot after redistribution.
  const requested=approvedKg>0?approvedKg:Math.min(fallback,limit),kg=available.filter(n=>n<=requested+.01).at(-1)||available[0],conflicts=[];
  for(const {spec,rows}of evidence){if(rows.some(r=>r.kg<kg-.25||r.bad&&r.kg<=kg+.25))conflicts.push(spec.exercise+': the fixed daily setting exceeds recent clean/tolerated evidence.');else if(delicate.test(spec.exercise)&&!rows.some(r=>r.good&&!r.bad&&r.rpe>0&&r.rpe<=8&&r.kg>=kg-.25))conflicts.push(spec.exercise+': confirm controlled technique at '+kg+' kg before performing the prescribed sets.');}
  return {kg,provisional:known.length<specs.filter(s=>!/push.up/i.test(s.exercise)).length,conflicts,reason:approvedKg>0?'Saved block-review load.':known.length?'Constrained by exercise-specific completed results.':'Provisional starting setting; performance has not established suitability for every movement.'};
 }
 function loadConflicts(name,kg,history=[]){return delicate.test(name)&&!history.some(r=>r.exercise===name&&r.kg>=kg-.25&&r.good&&!r.bad&&r.rpe>0&&r.rpe<=8)?'Confirm controlled technique at this setting. If the empty heavy shell is too heavy, this exercise cannot be performed as prescribed with the available hardware. Keep the card, record the conflict, and revise the next workout’s setting; never change load mid-workout.':'';}
/* BEGIN KB DOSE MODEL */
 // Feedback is not a measured rep maximum or an exact number of reps in reserve.
 function recordedDose(history=[],oldKg=0,current={},spec={}){
  const usable=history.filter(r=>!r.projectedForecast&&!r.projectedPlanRow&&(r.complete||r.bad||r.attempted)&&(Number(r.kg)>0||/push.up/i.test(spec.exercise)&&Number(r.kg)===0)&&Number(r.sets)>0&&(Number(r.reps)>0||r.setReps?.some(n=>Number(n)>0))),kg=Number(usable[0]?.kg)||Number(oldKg)||0,h=usable.filter(r=>Math.abs(r.kg-kg)<.26).slice(0,2),known=h.length>0;
  const count=Math.max(1,Math.min(8,known?Math.min(...h.map(r=>Math.floor(Number(r.sets)))):Math.floor(Number(current.sets)||Number(spec.sets)||1))),fallback=Array.isArray(current.reps)&&current.reps.length?current.reps:Array(count).fill(Number(spec.base)||1),quantity=(r,i)=>Number(r.setReps?.[i]??r.setReps?.at(-1))||Number(r.reps)||0;
  const reps=Array.from({length:count},(_,i)=>Math.max(1,Math.min(40,Math.floor(known?Math.min(...h.map(r=>quantity(r,i))):Number(fallback[i]??fallback.at(-1))||1)))),latest=h[0],prior=h[1],rated=known&&h.every(r=>Number(r.rpe)>0),complete=known&&h.every(r=>r.complete&&!r.bad),latestEasy=complete&&Number(latest?.rpe)>0&&Number(latest.rpe)<=5.5;
  const improving=latestEasy&&prior&&Number(prior.rpe)>0&&Number(prior.rpe)<=7&&Number(latest.sets)>=Number(prior.sets)&&Array.from({length:count},(_,i)=>quantity(latest,i)>=quantity(prior,i)).every(Boolean),repeatedEasy=h.length>=2&&complete&&h.every(r=>Number(r.rpe)>0&&Number(r.rpe)<=5.5),supportedEasy=!!(repeatedEasy||improving),effort=rated?(h.length>1?Number(latest.rpe)*.7+Number(prior.rpe)*.3:Number(latest.rpe)):0,hard=!!(known&&(latest.bad||Number(latest.rpe)>=9)),partial=!!(known&&latest.attempted&&!latest.complete);
  return {sets:count,reps,kg,history:h,known,rated,complete,effort,hard,partial,supportedEasy,source:known?'recorded-work':'no-comparable-history'};
 }
 function reassessDose(spec,history=[],oldKg=0,newKg=0,current={}){
  const baseline=recordedDose(history,oldKg,current,spec),fallbackSets=Math.max(1,Math.min(8,Math.floor(Number(current.sets)||Number(spec.sets)||1))),fallbackReps=Array.from({length:fallbackSets},(_,i)=>Math.max(1,Math.min(40,Math.floor(Number(current.reps?.[i]??current.reps?.at(-1))||Number(spec.base)||1))));
  if(!(newKg>0&&baseline.kg>0&&(newKg>oldKg+.25||newKg>baseline.kg+.25))||/push.up/i.test(spec.exercise))return {sets:fallbackSets,reps:fallbackReps,changed:false,source:'unchanged-load',reason:'Starting sets and reps retained at this setting.'};
  const ratio=newKg/baseline.kg,atNew=Math.abs(newKg-baseline.kg)<.26,small=ratio<=1.15+.00001,hard=baseline.hard||baseline.partial;
  let scale=1;
  if(!atNew&&ratio>1){
   if(baseline.supportedEasy&&small)scale=1;
   else if(hard)scale=Math.pow(1/ratio,1.6)*.9;
   else if(!baseline.rated)scale=Math.pow(1/ratio,1.15);
   else if(baseline.effort<=7)scale=1/ratio;
   else scale=Math.pow(1/ratio,1.35);
  }
  const sets=Math.max(1,baseline.sets-(!atNew&&(ratio>=1.3||hard&&ratio>=1.1)?1:0)),reps=baseline.reps.slice(0,sets).map(n=>Math.max(1,Math.min(n,Math.round(n*scale)))),total=a=>a.reduce((n,v)=>n+v,0),conflict=!!(!atNew&&ratio>1&&(hard||ratio>1.25||total(reps)<total(baseline.reps)*.7)),source=atNew?'new-load-history':baseline.known?'previous-load-history':'no-comparable-history',provisional=!baseline.rated||baseline.history.length<2||ratio>1.25;
  const why=baseline.supportedEasy&&small?'Repeated Easy results or improving Easy performance support keeping the repeatable recorded dose at this modest increase.':hard?'Recorded difficulty or partial work supports reducing the new starting dose.':!baseline.rated?'Effort is missing; this starting estimate remains provisional.':'Recorded controlled/challenging effort supports a modest adjustment for the new setting.';
  return {sets,reps,changed:sets!==fallbackSets||reps.some((n,i)=>n!==fallbackReps[i]),source,provisional,conflict,supportedEasy:baseline.supportedEasy,reason:why+' Based on '+baseline.history.length+' comparable result'+(baseline.history.length===1?'':'s')+' at '+baseline.kg+' kg. '+newKg+' kg: '+sets+' sets, reps '+reps.join(' / ')+'.'+(conflict?' Review this larger or less certain increase before training.':'')};
 }
 function sameLoadDose(spec,history,current,{earned=false,allowSet=false}={}){
  const base=recordedDose(history,0,current,spec),out={sets:base.sets,reps:base.reps.slice(),source:base.source,provisional:!base.rated};
  if(!earned||!base.complete||!base.rated){out.reason='Repeat the recorded dose at the same setting until completed results support progression.';return out;}
  if(allowSet&&base.effort<=7&&base.sets<Math.min(8,Number(spec.sets)||base.sets)){
   out.sets++;out.reps.push(Math.min(...out.reps));out.addedSet=true;out.reason='Keep the setting and restore one working set toward the program volume, using completed low-effort results.';return out;
  }
  const ceiling=/get.up/i.test(spec.exercise)?1:spec.slow||technical.test(spec.exercise)?Math.min(8,Math.max(6,Number(spec.base)+2)):spec.exercise==='Two-Hand Swing'?Math.max(20,Number(spec.base)+5):accessory.test(spec.exercise)?Math.max(15,Number(spec.base)+4):Math.max(12,Number(spec.base)+3),min=Math.min(...out.reps),index=out.reps.findIndex(n=>n===min&&n<ceiling);
  if(index>=0){out.reps[index]++;out.reason='Keep the setting and build one additional total rep from the repeatable recorded dose.';return out;}
  if(allowSet&&base.supportedEasy&&base.sets<Math.min(8,(Number(spec.sets)||base.sets)+1)){
   out.sets++;out.reps.push(Math.min(...out.reps));out.addedSet=true;out.reason='Reps are already at the movement target; keep the setting and add one working set.';return out;
  }
  out.reason='Keep the recorded setting, sets and reps; more volume is not automatically more productive.';return out;
 }
 function blockChoice(rows,currentKg,nextKg){
  const heavy=rows.filter(x=>!/push.up/i.test(x.spec.exercise)),eligible=heavy.length>0&&heavy.every(x=>x.suggestion.earned&&!x.suggestion.bad),actual=heavy.map(x=>recordedDose(x.history,currentKg,x.current,x.spec)),needsSets=heavy.some((x,i)=>x.suggestion.earned&&actual[i].complete&&actual[i].effort<=7&&actual[i].sets<Number(x.spec.sets)),needsReps=heavy.some((x,i)=>x.suggestion.earned&&actual[i].complete&&actual[i].reps.some(n=>n<Number(x.spec.base))),candidates=heavy.map(x=>reassessDose(x.spec,x.history,currentKg,nextKg,x.current)),sum=a=>a.reduce((n,v)=>n+v,0),retreat=heavy.some((x,i)=>candidates[i].conflict||candidates[i].sets<actual[i].sets||sum(candidates[i].reps)<sum(actual[i].reps)*.8);
  if(eligible&&nextKg>currentKg+.25&&!needsSets&&!needsReps&&!retreat)return {kind:'load',kg:nextKg,eligibleForLoad:true,reason:'Completed results support the next setting without sacrificing useful working volume.'};
  const volume=heavy.map(x=>sameLoadDose(x.spec,x.history,x.current,{earned:x.suggestion.earned,allowSet:true})),canAddSet=volume.some(x=>x.addedSet),canAddRep=volume.some((x,i)=>x.reps.some((n,j)=>n!==actual[i].reps[j])),kind=needsSets||canAddSet?'sets':canAddRep?'volume':'repeat';
  return {kind,kg:currentKg,eligibleForLoad:eligible,reason:needsSets?'Another block at this setting can restore useful working sets before adding load.':needsReps?'Another block at this setting can build repeatable reps toward the movement target before adding more weight.':kind==='sets'?'The next load is not the best step here; another block can build one useful working set at this setting.':eligible&&nextKg>currentKg+.25&&retreat?'The next setting would remove too much repeatable work; build reps at the current setting first.':kind==='volume'?'Keep the setting and progress useful reps; a block boundary does not require more weight.':'Repeat the setting and recorded dose; more load or volume is not automatically useful.'};
 }

 return Object.freeze({redesign,order,settings,chooseLoad,loadConflicts,phase,reassessDose,recordedDose,sameLoadDose,blockChoice});
});
