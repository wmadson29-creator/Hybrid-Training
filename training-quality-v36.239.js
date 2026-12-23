/* Data continuity, automatic priorities and conservative session-time learning. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.HybridTrainingQuality=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const VERSION=1,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),round=n=>Math.round(n*10)/10;
 const median=values=>{const a=values.filter(Number.isFinite).slice().sort((x,y)=>x-y),m=Math.floor(a.length/2);return a.length?(a.length%2?a[m]:(a[m-1]+a[m])/2):0;};
 function wrist(name){return /\bwrist\b|\bforearm (?:curl|pronation|supination|rotation)\b/i.test(String(name||''));}
 function selectionScore(name,score){const n=Number(score)||0;return wrist(name)?n-Math.max(0,n)*.5:n;}
 // These two exact records were previously identified by the owner as cable work.
 // Similar names on other dates/machines are deliberately not migration rules.
 function reconcile(row){
  if(!row||row.date!=='2026-11-14'||String(row.sessionId)!=='1794722237391'||row.session!=='Generic Gym')return row;
  const names={'Seated Row Machine':'Cable Seated Row','Lat Pull-down':'Cable Lat Pulldown','Lat Pulldown':'Cable Lat Pulldown'},name=names[row.exercise];
  if(!name)return row;
  const from=row.exercise,out={...row,exercise:name,exerciseIdentityCorrection:{version:1,from,to:name,source:'previously-confirmed-cable-history'}};
  for(const k of ['modelPlannedExercise','modelTargetExercise'])if(out[k]===from)out[k]=name;
  if(out.machineContext?.exercise===from)out.machineContext={...out.machineContext,exercise:name};
  return out;
 }
 function normalizeIdentityCorrection(value){
  if(!value||value.version!==1||typeof value.from!=='string'||typeof value.to!=='string'||value.from.length>240||value.to.length>240)return null;
  return {version:1,from:value.from,to:value.to,source:String(value.source||'reviewed-history').slice(0,100)};
 }
 function normalizeDurationReview(value){
  if(!value||value.version!==1||!['confirmed','corrected'].includes(value.status)||!(Number(value.minutes)>0&&Number(value.minutes)<=1440))return null;
  const out={version:1,status:value.status,minutes:Number(value.minutes),reviewedAt:Math.max(0,Number(value.reviewedAt)||0)};
  for(const k of ['originalTrackedMinutes','originalSessionMinutes','originalEffectiveMinutes'])if(Number.isFinite(Number(value[k]))&&Number(value[k])>=0)out[k]=Number(value[k]);
  return out;
 }
 function normalizeCalibration(value){
  if(!value||value.version!==1||!Number.isFinite(Number(value.factor))||value.factor<.65||value.factor>1.3||!Number.isFinite(Number(value.samples))||value.samples<3||value.samples>1000)return null;
  return {version:1,factor:Number(value.factor),samples:Math.floor(value.samples),confidence:clamp(Number(value.confidence)||0,0,1),medianRatio:clamp(Number(value.medianRatio)||1,.5,1.5),kind:String(value.kind||'').slice(0,40)};
 }
 function kind(session){return /^KB /.test(session)?'kettlebell':session==='Generic Gym'||session==='Home Gym'?'gym':session==='Calisthenics'?'calisthenics':session==='Barbell Strength'?'barbell':'';}
 function trackedMinutes(rows){
  const reviewed=rows.map(r=>normalizeDurationReview(r.sessionDurationReview)).filter(Boolean);
  if(reviewed.length===rows.length&&reviewed.every(x=>x.status==='corrected'&&Math.abs(x.minutes-reviewed[0].minutes)<.11))return reviewed[0].minutes;
  const values=rows.map(r=>Number(r.trackedSessionDurationMinutes)||Number(r.sessionDurationMinutes)||0).filter(x=>x>0);
  return values.length?median(values):0;
 }
 function durationReview(rows){
  if(!rows?.length||!kind(rows[0].session))return null;
  if(rows.every(r=>normalizeDurationReview(r.sessionDurationReview)))return null;
  const minutes=trackedMinutes(rows),estimate=Number(rows.find(r=>r.workoutTimeEstimate)?.workoutTimeEstimate?.totalEstimatedMinutes)||0;
  const suspicious=minutes>360||minutes>180&&estimate>0&&minutes>estimate*3;
  return suspicious?{minutes:round(minutes),estimate:round(estimate),reason:'The recorded session is much longer than its planned work. Review the timer before using this session to learn your pace.'}:null;
 }
 function groups(rows){
  const out=new Map();for(const r of rows||[]){if(!r||r.projectedForecast||r.projectedPlanRow||r.isWarmup||r.warmup||!r.sessionId)continue;const key=r.date+'|'+r.session+'|'+r.sessionId;if(!out.has(key))out.set(key,[]);out.get(key).push(r);}return [...out.values()];
 }
 function timingCalibration(rows,session){
  const wanted=kind(session),samples=[];
  if(!wanted)return {version:1,kind:wanted,factor:1,samples:0,confidence:0,medianRatio:1};
  for(const group of groups(rows)){
   if(kind(group[0].session)!==wanted||group.some(r=>String(r.status||'Complete').toLowerCase()!=='complete'||r.workoutTimeDoseChanged===true)||!group.some(r=>r.workoutTimeDoseChanged===false)||durationReview(group))continue;
   const est=group.find(r=>r.workoutTimeEstimate)?.workoutTimeEstimate;
   if(!est||est.capturedWhen!=='start'||/cap|activity|circuit/i.test(est.method||''))continue;
   const signatures=new Set(group.map(r=>r.workoutTimeEstimate?.doseSignature).filter(Boolean));if(signatures.size!==1)continue;
   const storedCalibration=normalizeCalibration(est.sessionTimingCalibration),base=Number(est.uncalibratedTotalEstimatedMinutes)||(storedCalibration?Number(est.totalEstimatedMinutes)/storedCalibration.factor:Number(est.totalEstimatedMinutes)),minutes=trackedMinutes(group);
   const times=group.map(r=>Number(r.trackedSessionDurationMinutes)||Number(r.sessionDurationMinutes)||0).filter(x=>x>0);
   if(base<5||base>180||minutes<5||minutes>180||times.length&&Math.max(...times)-Math.min(...times)>.2)continue;
   const ratio=minutes/base;if(ratio<.5||ratio>1.5)continue;
   samples.push({date:group[0].date,id:group[0].sessionId,ratio});
  }
  const recent=samples.sort((a,b)=>a.date.localeCompare(b.date)).slice(-16),mid=median(recent.map(x=>x.ratio)),mad=median(recent.map(x=>Math.abs(x.ratio-mid))),clean=recent.filter(x=>Math.abs(x.ratio-mid)<=Math.max(.16,mad*3));
  const n=clean.length,ratio=median(clean.map(x=>x.ratio))||1,confidence=n<3?0:Math.min(.85,n/8)*clamp(1-(mad||0)*2,.4,1),factor=n<3?1:clamp(1+(ratio-1)*confidence,.65,1.3);
  return {version:1,kind:wanted,factor:Math.round(factor*1000)/1000,samples:n,confidence:Math.round(confidence*100)/100,medianRatio:Math.round(ratio*1000)/1000};
 }
 function calibrateTime(time,calibration){
  if(!time||!calibration||calibration.samples<3||calibration.factor===1||/cap|activity|circuit/i.test(time.method||''))return time;
  const out={...time,sessionTimingCalibration:calibration,uncalibratedTotalEstimatedMinutes:time.totalEstimatedMinutes},factor=calibration.factor;
  for(const k of ['estimatedMinutes','lowMinutes','highMinutes','workMinutes','restMinutes','setupMinutes','coreMinutes','coreWorkMinutes','coreRestMinutes','coreTransitionMinutes'])if(Number.isFinite(Number(time[k])))out[k]=round(Number(time[k])*factor);
  out.totalEstimatedMinutes=round(out.estimatedMinutes+(out.coreMinutes||0));out.totalLowMinutes=round(Number(time.totalLowMinutes)*factor);out.totalHighMinutes=round(Number(time.totalHighMinutes)*factor);
  return out;
 }
 return Object.freeze({VERSION,wrist,selectionScore,reconcile,normalizeIdentityCorrection,normalizeDurationReview,normalizeCalibration,kind,durationReview,timingCalibration,calibrateTime});
});
