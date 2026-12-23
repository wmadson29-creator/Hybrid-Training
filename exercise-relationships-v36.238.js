/* Task relationships and provisional load priors. Ratios are app estimates,
   not measured strength equivalences. Actual task-specific history wins. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.HybridExerciseRelationships=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const VERSION=12,ALIASES=Object.freeze({'squat':'Barbell Back Squat','deadlift':'Barbell Deadlift'});
 const text=s=>String(s||'').toLowerCase().replace(/[–—−]/g,'-').replace(/\s+/g,' ').trim();
 const canonicalCache=new Map();
 const canonical=name=>{const raw=String(name||'');if(canonicalCache.has(raw))return canonicalCache.get(raw);const value=ALIASES[text(raw)]||raw.trim();canonicalCache.set(raw,value);if(canonicalCache.size>4096)canonicalCache.delete(canonicalCache.keys().next().value);return value;};
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 function describe(name,definition={}){
  const registry=globalThis.HybridExerciseIdentity,entry=registry&&(definition.exerciseId?registry.get(definition.exerciseId):!definition.preserveIdentity?registry.resolve(name,{kind:definition.catalogKind||''}):null),explicit=definition.relationshipMechanics||entry?.mechanics;
  if(explicit&&typeof explicit.task==='string')return {...explicit,name:definition.preserveIdentity?String(name||'').trim():canonical(name),...(definition.exerciseId||entry?.id?{exerciseId:definition.exerciseId||entry.id}:{})};

  name=definition.preserveIdentity?String(name||'').trim():canonical(name);const n=text(name),family=definition.family||'',equipment=String(definition.equipment||definition.kind||''),load=definition.load||'',machine=/machine|cable|smith|landmine|trap.?bar/.test(n+' '+equipment.toLowerCase())||['assist','per_side'].includes(load),bodyweight=load==='bodyweight'||/bodyweight|calisthenics/i.test(equipment),kb=/kettlebell/i.test(equipment)||definition.kind==='kb'||definition.defaultKg!=null,db=/dumbbell/i.test(equipment),barbell=/barbell/i.test(equipment)||!equipment&&/^(barbell |squat$|deadlift$)/.test(n),ballistic=!!definition.power||/\b(swing|snatch|clean|jerk|push press|thruster|ballistic|high pull|gunslinger|helicopter|corkscrew)\b/.test(n);
  let task='',compound=false,reference=0,angle='neutral',grip='standard',support=/chest.supported|supported row|seated|lying|floor/.test(n)?'supported':'free';
  if(/bench press|floor press|chest press|crush press|push.up/.test(n)||family==='chest_press'){task='horizontal-press';compound=true;angle=/incline/.test(n)?'incline':/decline/.test(n)?'decline':/floor/.test(n)?'floor':'flat';}
  else if(/overhead press|shoulder press|strict press|military press|z press|push press/.test(n)||family==='shoulder_press'){task='vertical-press';compound=true;}
  else if(/hip thrust|glute bridge|glute drive/.test(n)){task='hip-extension-supported';compound=true;}
  else if(/romanian|\brdl\b|good morning/.test(n)){task='hip-hinge';compound=true;}
  else if(/deadlift/.test(n)){task='deadlift';compound=true;}
  else if(/leg curl|nordic|hamstring curl/.test(n)){task='knee-flexion';}
  else if(/leg extension/.test(n)){task='knee-extension';}
  else if(/split squat|lunge|step.up/.test(n)||family==='lunge'){task='unilateral-knee';compound=true;}
  else if(/squat|leg press/.test(n)||family==='squat'){task='squat';compound=true;}
  else if(/upright row/.test(n)){task='shoulder-abduction';}
  else if(/rear.delt row/.test(n)){task='shoulder-horizontal-abduction';}
  else if(/row/.test(n)||family==='horizontal_pull'){task='horizontal-pull';compound=true;}
  else if(/pullover/.test(n)){task='shoulder-extension';}
  else if(/swing/.test(n)){task='hip-hinge';}
  else if(/pull.?up|chin.?up|pulldown|pull.down/.test(n)||family==='vertical_pull'){task=/straight.arm/.test(n)?'shoulder-extension':'vertical-pull';compound=task==='vertical-pull';}
  else if(/chest fly|cable fly|pec deck|machine fly/.test(n)||family==='chest_isolation'){task='chest-fly';}
  else if(/skull crusher|triceps|tricep|french press/.test(n)||family==='triceps'){task=/dip/.test(n)?'dip':'elbow-extension';compound=task==='dip';}
  else if(/curl/.test(n)||family==='biceps'){task=/wrist|forearm/.test(n)?(/reverse|extension/.test(n)?'wrist-extension':'wrist-flexion'):'elbow-flexion';}
  else if(/lateral raise/.test(n)){task='shoulder-abduction';}
  else if(/rear.delt|reverse fly|reverse pec deck/.test(n)||family==='rear_delts'){task='shoulder-horizontal-abduction';}
  else if(/front raise/.test(n)){task='shoulder-flexion';}
  else if(/calf raise/.test(n)||family==='calves'){task=/seated|bent.knee/.test(n)?'bent-knee-calf':'straight-knee-calf';}
  else if(/shrug/.test(n)){task='scapular-elevation';}
  else if(/carry|farmer hold|suitcase hold/.test(n)||family==='carry'){task='loaded-carry';}
  else if(family==='core'||/plank|crunch|sit.up|pallof|rotation|twist|dead bug/.test(n)){task=/plank|pallof|dead bug/.test(n)?'trunk-stability':/rotation|twist/.test(n)?'trunk-rotation':'trunk-flexion';}
  if(task==='hip-hinge'&&/single.leg|kickstand|one.leg/.test(n))task='hip-hinge-unilateral';
  if(task==='horizontal-press'&&/crush|squeeze/.test(n))task='horizontal-press-squeeze';
  if(task==='horizontal-pull'&&/renegade/.test(n))task='horizontal-pull-stability';
  if(ballistic)task=task?'ballistic:'+task:'ballistic-skill';
  if(/close.grip/.test(n))grip='close';else if(/hammer|neutral/.test(n))grip='neutral';else if(/reverse|supinat/.test(n))grip='supinated';
  const twoHandsOne=/single.dumbbell|one.dumbbell|two.hand/.test(n)||kb&&/both hands|the horns/i.test(definition.note||''),perHand=load==='per_db'||db&&!twoHandsOne||kb&&!twoHandsOne&&(load==='double'||definition.unilateral||/single.arm|one.arm/.test(n)||['horizontal-press','vertical-press','horizontal-pull','elbow-flexion','shoulder-abduction','shoulder-flexion'].includes(task));
  let basis=bodyweight?'bodyweight':machine?'machine-setting':perHand?'per-hand':kb||twoHandsOne?'single-implement':barbell||load==='barbell'?'total-mass':'unknown';
  const free=!machine&&!bodyweight&&['per-hand','single-implement','total-mass'].includes(basis);
  if(free&&!ballistic){
   const massFactor=barbell?1:db||kb?(basis==='per-hand'?.4:.75):0;
   if(task==='horizontal-press')reference=massFactor*(angle==='incline'?.8:angle==='decline'?1.02:angle==='floor'?.9:1)*(grip==='close'?.9:1);
   else if(task==='vertical-press')reference=massFactor*(support==='supported'?1:.9);
   else if(task==='horizontal-pull')reference=(barbell?1:db||kb?(basis==='per-hand'?.5:.65):0)*(support==='supported'?1.05:1);
   else if(task==='squat')reference=(barbell?1:basis==='per-hand'?.30:.35)*(/front/.test(n)&&barbell?.8:1);
   else if(task==='hip-hinge'||task==='deadlift')reference=barbell?1:basis==='per-hand'?.42:.6;
   else if(task==='elbow-flexion')reference=(barbell?1:basis==='per-hand'?.45:.8)*(/incline/.test(n)?.9:1)*(grip==='neutral'?.95:1);
   else if(task==='elbow-extension')reference=barbell?1:basis==='per-hand'?.42:.75;
   else if(['shoulder-abduction','shoulder-flexion','shoulder-horizontal-abduction','scapular-elevation','straight-knee-calf','bent-knee-calf'].includes(task))reference=barbell?1:basis==='per-hand'?.45:.8;
  }
  return {name,task,compound,equipment,load,basis,machine,bodyweight,free,ballistic,reference,angle,grip,support,...(definition.exerciseId?{exerciseId:definition.exerciseId}:{})};
 }
 function relation(target,source){
  const same=target.exerciseId&&source.exerciseId?target.exerciseId===source.exerciseId:target.name===source.name;
  if(same)return {strength:1,technique:1,loadCompatible:target.free&&target.reference>0&&target.loadTransfer!==false,ratio:1,kind:'same-task'};
  const sameTask=!!target.task&&target.task===source.task,sameImplement=target.equipment===source.equipment,sameBasis=target.basis===source.basis;
  let strength=sameTask?(sameImplement?.86:.74):0,technique=sameTask?(sameImplement?.86:.68):0;
  if(sameTask&&target.angle===source.angle&&target.grip===source.grip)strength+=.04;
  if(sameTask&&target.support!==source.support){strength-=.06;technique-=.08;}
  const near=(a,b)=>target.task===a&&source.task===b||target.task===b&&source.task===a;
  if(near('horizontal-press','elbow-extension')||near('vertical-press','elbow-extension'))strength=target.compound?.28:.40;
  if(near('horizontal-press','horizontal-press-squeeze'))strength=target.task==='horizontal-press'?.40:.50;
  if(near('horizontal-press','vertical-press'))strength=.40;
  if(near('hip-hinge','hip-hinge-back-loaded'))strength=.40;
  if(near('vertical-press','overhead-support')||near('vertical-press','vertical-press-kneeling')||near('vertical-press','vertical-press-seated-unbraced'))strength=.45;
  if(near('vertical-press','vertical-press-bottoms-up'))strength=.35;
  if(near('horizontal-press','scapular-protraction')||near('vertical-pull','scapular-depression'))strength=.35;
  if(near('loaded-carry','loaded-hold')||near('loaded-carry','loaded-march'))strength=.48;
  if(target.range&&source.range&&target.range!==source.range){strength=Math.min(strength,.45);technique=Math.min(technique,.55);}
  if(target.stability&&source.stability&&target.stability!==source.stability){strength=Math.min(strength,.55);technique=Math.min(technique,.55);}

  if(near('horizontal-pull','elbow-flexion')||near('vertical-pull','elbow-flexion'))strength=target.compound?.25:.38;
  if(near('hip-hinge','hip-extension-supported'))strength=target.task==='hip-hinge'?.32:.44;
  if(near('squat','unilateral-knee'))strength=target.task==='squat'?.40:.48;
  if(near('hip-hinge','ballistic:hip-hinge')){strength=target.ballistic?.45:.35;technique=.30;}
  if(near('straight-knee-calf','bent-knee-calf'))strength=.48;
  if(target.ballistic!==source.ballistic){strength=Math.min(strength,.40);technique=Math.min(technique,.45);}
  if(target.machine!==source.machine)strength=Math.min(strength,target.machine?.65:.55);
  const loadCompatible=!!(sameTask&&target.free&&source.free&&target.reference>0&&source.reference>0&&target.loadTransfer!==false&&source.loadTransfer!==false&&!target.ballistic&&!source.ballistic);
  return {strength:clamp(strength,0,.94),technique:clamp(technique,0,.94),loadCompatible,ratio:loadCompatible?target.reference/source.reference:null,kind:sameTask?'same-pattern':'supporting',sameImplement,sameBasis};
 }
 const median=xs=>{const a=xs.filter(Number.isFinite).slice().sort((a,b)=>a-b),m=Math.floor(a.length/2);return a.length?(a.length%2?a[m]:(a[m-1]+a[m])/2):0;};
 function sourceQuality(latest,history=[]){
  const value=c=>c.load*(30+c.reps),prior=history.filter(c=>c!==latest&&c.good&&c.time<latest.time&&c.load>0&&c.reps>=2&&c.reps<=15).sort((a,b)=>b.time-a.time).slice(0,6).map(value);
  const center=median(prior),unconfirmed=prior.length>=3&&value(latest)>center*1.6&&value(latest)>Math.max(...prior)*1.35;
  return {outlier:unconfirmed,priorSamples:prior.length,reason:unconfirmed?'An unusually large source-load jump needs confirmation before it can set another exercise’s starting load.':''};
 }
 function learnRatio(target,source,history=[]){
  const query=relation(target,source);if(!query.loadCompatible||target.name===source.name)return null;
  const fields=['equipment','basis','angle','grip','support','range','stance','loadPosition','stability'],changed=fields.filter(k=>target[k]!==source[k]);
  const observations=history.filter(o=>o.good&&o.source?.task===target.task&&o.source.free&&!o.source.ballistic&&o.load>0&&o.reps>=2&&o.reps<=15&&o.effort>=7&&o.effort<=9).slice(-240);
  const pairs=[];
  for(let i=0;i<observations.length;i++)for(let j=i+1;j<observations.length;j++){
   const one=observations[i],two=observations[j];if(one.source.name===two.source.name||Math.abs(one.day-two.day)>14||Math.abs(one.reps-two.reps)>3||Math.abs(one.effort-two.effort)>1)continue;
   if(one.sessionId===two.sessionId&&(!one.contextKnown||!two.contextKnown))continue;
   for(const [a,b]of [[one,two],[two,one]]){
    const shape=changed.length?fields.every(k=>changed.includes(k)?a.source[k]===target[k]&&b.source[k]===source[k]:a.source[k]===b.source[k]):a.source.name===target.name&&b.source.name===source.name;
    if(!shape)continue;const prior=relation(a.source,b.source);if(!prior.loadCompatible)continue;
    const capacity=o=>o.load*(30+o.reps)/clamp(Number(o.contextScale)||1,.7,1.15),residual=capacity(a)/capacity(b)/prior.ratio;
    if(residual<.5||residual>2)continue;
    const ids=[String(a.id),String(b.id)].sort(),pairId=ids.join('|');
    pairs.push({a,b,residual,pairId,gap:Math.abs(a.day-b.day)});break;
   }
  }
  pairs.sort((a,b)=>a.gap-b.gap||a.pairId.localeCompare(b.pairId));
  const used=new Set(),unique=[];for(const p of pairs){if(used.has(p.a.id)||used.has(p.b.id))continue;used.add(p.a.id);used.add(p.b.id);unique.push(p);}
  const logs=unique.map(p=>Math.log(p.residual)),center=median(logs),mad=median(logs.map(n=>Math.abs(n-center))),clean=unique.filter(p=>Math.abs(Math.log(p.residual)-center)<=Math.max(.16,mad*3));
  if(clean.length<3||new Set(clean.map(p=>Math.min(p.a.day,p.b.day))).size<3)return null;
  const days=clean.flatMap(p=>[p.a.day,p.b.day]);if(Math.max(...days)-Math.min(...days)<7)return null;
  const confidence=Math.min(.8,clean.length/10)*clamp(1-mad*2,.3,1),adjustment=Math.exp(median(clean.map(p=>Math.log(p.residual)))*confidence);
  return {ratio:query.ratio*adjustment,priorRatio:query.ratio,samples:clean.length,confidence,excludedPairs:unique.length-clean.length,donors:[...new Set(clean.flatMap(p=>[p.a.exercise,p.b.exercise]))],method:'matched-completed-work-v1'};
 }
 function transfer(target,candidates,{targetReps=8}={}){
  const seen=new Set(),usable=[];
  for(const c of candidates){
   if(!c.good||c.sourceQuality?.outlier||!(c.load>0)||!(c.reps>=2&&c.reps<=15)||seen.has(c.source.exerciseId||c.source.name))continue;
   const r=relation(target,c.source);if(!r.loadCompatible||r.strength<.55)continue;seen.add(c.source.exerciseId||c.source.name);
   const learned=c.personalRatio?.samples>=3&&c.personalRatio.ratio>0?c.personalRatio:null,ratio=learned?learned.ratio:r.ratio;
   const repRatio=clamp((30+c.reps)/(30+clamp(targetReps,2,20)),.65,1.15),uncertainty=r.sameImplement&&r.sameBasis?.90:.85,estimate=c.load*ratio*repRatio*uncertainty,age=Math.max(0,Number(c.ageDays)||0),weight=r.strength*Math.exp(-age/56);
   usable.push({...c,relation:r,ratio,learned,estimate,weight,repRatio,uncertainty});
  }
  if(!usable.length)return null;
  const sameImplement=usable.filter(c=>c.relation.sameImplement&&c.relation.sameBasis),pool=sameImplement.length?sameImplement:usable,closest=Math.max(...pool.map(c=>c.relation.strength)),selected=pool.filter(c=>c.relation.strength>=closest-.08).sort((a,b)=>b.weight-a.weight).slice(0,8),anchors=new Map();
  // Keep the nearest task/implement stratum. A lone high anchor does not win by
  // being heavier; disagreement lowers the proposal and widens its uncertainty.
  const center=median(selected.map(c=>c.estimate)),excluded=selected.length>=3?selected.filter(c=>c.estimate>center*1.5):[],accepted=selected.filter(c=>!excluded.includes(c));
  for(const c of accepted){const key=c.source.equipment;if(!anchors.has(key))anchors.set(key,[]);anchors.get(key).push(c.estimate);}
  const estimates=[...anchors.values()].map(xs=>Math.max(...xs)/Math.max(.01,Math.min(...xs))>1.3?Math.min(...xs):median(xs)),agreement=Math.max(...estimates)/Math.max(.01,Math.min(...estimates))<=1.3,internalConflict=[...anchors.values()].some(xs=>Math.max(...xs)/Math.max(.01,Math.min(...xs))>1.3),conflict=!agreement||internalConflict||excluded.length>0;
  const load=conflict?Math.min(...estimates):median(estimates),confidence=conflict?.25:Math.min(.55,.30+Math.min(3,anchors.size)*.04+.08),learned=accepted.some(c=>c.learned);
  return {load,sources:accepted.map(c=>c.exercise),confidence,range:{low:load*(conflict?.75:.85),high:load*(conflict?1.25:1.1)},conflictingEvidence:!!conflict,excludedSources:excluded.map(c=>c.exercise),personalized:learned,provisional:true,method:'task-load-prior-v2',basis:target.basis,evidence:accepted.map(c=>({source:c.exercise,sourceLoad:c.load,ratio:c.ratio,priorRatio:c.relation.ratio,personalRatio:c.learned,repRatio:c.repRatio,uncertainty:c.uncertainty,estimate:c.estimate})),reason:'Provisional starting estimate from your closest comparable completed work, adjusted for movement variant, load per hand versus total, repetitions and uncertainty. '+(learned?'Repeated comparable work personalizes the movement ratio. ':'')+(conflict?'The source estimates disagree, so the lower corroborated estimate is used. ':'')+'Confirm this new exercise from its own actual effort.'};
 }
 function neighbors(target,catalog,{limit=8}={}){return catalog.filter(s=>target.exerciseId&&s.exerciseId?s.exerciseId!==target.exerciseId:s.name!==target.name).map(s=>({name:s.name,...relation(target,s)})).filter(x=>x.strength>=.55).sort((a,b)=>b.strength-a.strength||Number(b.loadCompatible)-Number(a.loadCompatible)||a.name.localeCompare(b.name)).slice(0,limit).map(x=>x.name);}
 return Object.freeze({VERSION,canonical,describe,relation,sourceQuality,learnRatio,transfer,neighbors});
});
