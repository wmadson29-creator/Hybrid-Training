/* Task relationships and provisional load priors. Ratios are app estimates,
   not measured strength equivalences. Actual task-specific history wins. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.HybridExerciseRelationships=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const VERSION=10,ALIASES=Object.freeze({'squat':'Barbell Back Squat','deadlift':'Barbell Deadlift'});
 const text=s=>String(s||'').toLowerCase().replace(/[–—−]/g,'-').replace(/\s+/g,' ').trim();
 const canonical=name=>ALIASES[text(name)]||String(name||'').trim();
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 function describe(name,definition={}){
  name=definition.preserveIdentity?String(name||'').trim():canonical(name);const n=text(name),family=definition.family||'',equipment=String(definition.equipment||definition.kind||''),load=definition.load||'',machine=/machine|cable|smith|landmine|trap.?bar/.test(n+' '+equipment.toLowerCase())||['assist','per_side'].includes(load),bodyweight=load==='bodyweight'||/bodyweight|calisthenics/i.test(equipment),kb=/kettlebell/i.test(equipment)||definition.kind==='kb'||definition.defaultKg!=null,db=/dumbbell/i.test(equipment),barbell=/barbell/i.test(equipment)||/^(barbell |squat$|deadlift$)/.test(n),ballistic=!!definition.power||/\b(swing|snatch|clean|jerk|push press|thruster|ballistic|high pull|gunslinger|helicopter|corkscrew)\b/.test(n);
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
  return {name,task,compound,equipment,load,basis,machine,bodyweight,free,ballistic,reference,angle,grip,support};
 }
 function relation(target,source){
  const same=target.name===source.name;
  if(same)return {strength:1,technique:1,loadCompatible:target.free&&target.reference>0,ratio:1,kind:'same-task'};
  const sameTask=!!target.task&&target.task===source.task,sameImplement=target.equipment===source.equipment,sameBasis=target.basis===source.basis;
  let strength=sameTask?(sameImplement?.86:.74):0,technique=sameTask?(sameImplement?.86:.68):0;
  if(sameTask&&target.angle===source.angle&&target.grip===source.grip)strength+=.04;
  if(sameTask&&target.support!==source.support){strength-=.06;technique-=.08;}
  const near=(a,b)=>target.task===a&&source.task===b||target.task===b&&source.task===a;
  if(near('horizontal-press','elbow-extension')||near('vertical-press','elbow-extension'))strength=target.compound?.28:.40;
  if(near('horizontal-pull','elbow-flexion')||near('vertical-pull','elbow-flexion'))strength=target.compound?.25:.38;
  if(near('hip-hinge','hip-extension-supported'))strength=target.task==='hip-hinge'?.32:.44;
  if(near('squat','unilateral-knee'))strength=target.task==='squat'?.40:.48;
  if(near('hip-hinge','ballistic:hip-hinge')){strength=target.ballistic?.45:.35;technique=.30;}
  if(near('straight-knee-calf','bent-knee-calf'))strength=.48;
  if(target.ballistic!==source.ballistic){strength=Math.min(strength,.40);technique=Math.min(technique,.45);}
  if(target.machine!==source.machine)strength=Math.min(strength,target.machine?.65:.55);
  const loadCompatible=!!(sameTask&&target.free&&source.free&&target.reference>0&&source.reference>0&&!target.ballistic&&!source.ballistic);
  return {strength:clamp(strength,0,.94),technique:clamp(technique,0,.94),loadCompatible,ratio:loadCompatible?target.reference/source.reference:null,kind:sameTask?'same-pattern':'supporting',sameImplement,sameBasis};
 }
 function transfer(target,candidates,{targetReps=8}={}){
  const seen=new Set(),usable=[];
  for(const c of candidates){
   if(!c.good||!(c.load>0)||!(c.reps>=2&&c.reps<=15)||seen.has(c.source.name))continue;
   const r=relation(target,c.source);if(!r.loadCompatible||r.strength<.55)continue;seen.add(c.source.name);
   const repRatio=clamp((30+c.reps)/(30+clamp(targetReps,2,20)),.65,1.15),uncertainty=r.sameImplement&&r.sameBasis?.90:.85,estimate=c.load*r.ratio*repRatio*uncertainty,age=Math.max(0,Number(c.ageDays)||0),weight=r.strength*Math.exp(-age/56);
   usable.push({...c,relation:r,estimate,weight,repRatio,uncertainty});
  }
  if(!usable.length)return null;
  const closest=Math.max(...usable.map(c=>c.relation.strength)),selected=usable.filter(c=>c.relation.strength>=closest-.08).sort((a,b)=>b.weight-a.weight).slice(0,8),anchors=new Map();
  // Lighter equipment-limited circuits are demonstrated work, not a ceiling on
  // capacity. Collapse each implement and use its strongest compatible evidence.
  for(const c of selected){const key=c.source.equipment;const prior=anchors.get(key);if(!prior||c.estimate>prior.estimate)anchors.set(key,c);}
  const chosen=[...anchors.values()].sort((a,b)=>b.estimate-a.estimate)[0],estimates=[...anchors.values()].map(c=>c.estimate),agreement=Math.max(...estimates)/Math.max(.01,Math.min(...estimates))<=1.3;
  return {load:chosen.estimate,sources:selected.map(c=>c.exercise),confidence:Math.min(.55,.30+Math.min(3,anchors.size)*.04+(agreement?.08:0)),provisional:true,method:'task-load-prior-v1',basis:target.basis,evidence:selected.map(c=>({source:c.exercise,sourceLoad:c.load,ratio:c.relation.ratio,repRatio:c.repRatio,uncertainty:c.uncertainty,estimate:c.estimate})),reason:'Provisional starting estimate from your closest comparable completed work, adjusted for movement variant, load per hand versus total, repetitions and uncertainty. Confirm this new exercise from its own actual effort.'};
 }
 function neighbors(target,catalog,{limit=8}={}){return catalog.filter(s=>s.name!==target.name).map(s=>({name:s.name,...relation(target,s)})).filter(x=>x.strength>=.55).sort((a,b)=>b.strength-a.strength||Number(b.loadCompatible)-Number(a.loadCompatible)||a.name.localeCompare(b.name)).slice(0,limit).map(x=>x.name);}
 return Object.freeze({VERSION,canonical,describe,relation,transfer,neighbors});
});
