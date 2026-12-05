/* Executes this app's own model in an isolated, non-persistent worker realm. */
'use strict';
const RealDate=Date;
let clock=0,providedControls={},seedState=null,providedWorkspace=null,providedActive=null,lastRevision=null,engineReady=false,initPromise=null;
const elements=new Map(),noop=()=>{},zero=()=>0;
class InertNode{
 constructor(tag='DIV',id=''){this.tagName=String(tag).toUpperCase();this.id=id;this.nodeType=1;this.dataset={};this.attributes={};this.children=[];this.childNodes=this.children;this.options=[];this.selectedOptions=[];this.parentElement=null;this.parentNode=null;this.isConnected=true;this.hidden=false;this.disabled=false;this.checked=false;this._value='';this._text='';this._html='';this.files=[];this.style={setProperty:noop,removeProperty:noop,getPropertyValue:()=>''};const classes=new Set();this.classList={add:(...x)=>x.forEach(v=>classes.add(v)),remove:(...x)=>x.forEach(v=>classes.delete(v)),contains:x=>classes.has(x),toggle:(x,on)=>{const yes=on===undefined?!classes.has(x):on;yes?classes.add(x):classes.delete(x);return yes}};}
 get value(){return providedControls[this.id]?.value??this._value;}set value(v){this._value=String(v??'');}
 get textContent(){return this._text;}set textContent(v){this._text=String(v??'');}
 get innerText(){return this._text;}set innerText(v){this._text=String(v??'');}
 get innerHTML(){return this._html;}set innerHTML(v){this._html=String(v??'');this.children=[];this.childNodes=this.children;this.options=[...this._html.matchAll(/<option(?:[^>]*value=["']([^"']*)["'])?[^>]*>([^<]*)<\/option>/g)].map(m=>Object.assign(new InertNode('OPTION'),{value:m[1]??m[2],textContent:m[2]}));this.selectedOptions=this.options.slice(0,1);if(this.options.length)this._value=this.options[0]._value;}
 get firstElementChild(){return this.children[0]||null;}get lastElementChild(){return this.children.at(-1)||null;}get firstChild(){return this.firstElementChild;}get lastChild(){return this.lastElementChild;}get nextElementSibling(){return null;}get previousElementSibling(){return null;}get content(){return this;}
 append(...nodes){for(const n of nodes)if(n&&typeof n==='object'){n.parentElement=this;n.parentNode=this;this.children.push(n)}}appendChild(n){this.append(n);return n;}prepend(...nodes){for(const n of nodes.reverse())if(n&&typeof n==='object'){n.parentElement=this;n.parentNode=this;this.children.unshift(n)}}
 insertBefore(n){this.append(n);return n;}insertAdjacentElement(_,n){this.append(n);return n;}insertAdjacentHTML(_,s){this.innerHTML+=s;}replaceChildren(...nodes){this.children=[];this.childNodes=this.children;this.append(...nodes)}replaceWith(){}remove(){}removeChild(n){this.children=this.children.filter(x=>x!==n);return n;}after(){}before(){}
 setAttribute(k,v){this.attributes[k]=String(v);}getAttribute(k){return this.attributes[k]??null;}hasAttribute(k){return k in this.attributes;}removeAttribute(k){delete this.attributes[k];}
 addEventListener(){}removeEventListener(){}dispatchEvent(){return true;}focus(){}blur(){}click(){}scrollIntoView(){}scrollTo(){}showModal(){this.open=true;}close(){this.open=false;}contains(n){return this.children.includes(n);}matches(){return false;}closest(){return new InertNode();}getBoundingClientRect(){return {top:0,left:0,right:0,bottom:0,width:0,height:0};}
 querySelector(q){return q.startsWith('#')?element(q.slice(1)):new InertNode();}querySelectorAll(){return [];}getElementsByTagName(){return [];}cloneNode(){const n=new InertNode(this.tagName,this.id);n._value=this._value;n._text=this._text;n.dataset={...this.dataset};return n;}
}
function element(id){if(!elements.has(id))elements.set(id,new InertNode('DIV',id));const n=elements.get(id),c=providedControls[id];if(!n.parentElement&&self.document?.body){n.parentElement=self.document.body;n.parentNode=self.document.body;}if(c&&'checked'in c)n.checked=!!c.checked;return n;}
function setupRealm(){
 self.window=self;self.name='';self.HTMLElement=InertNode;self.Element=InertNode;self.HTMLInputElement=InertNode;self.HTMLSelectElement=InertNode;
 const root=new InertNode('HTML'),body=new InertNode('BODY'),head=new InertNode('HEAD');root.append(head,body);
 self.document={readyState:'loading',body,head,documentElement:root,activeElement:null,title:'',visibilityState:'hidden',hidden:true,getElementById:element,querySelector:q=>q==='.view.active'?Object.assign(element('__active'),{id:'dashboard'}):q.startsWith('#')?element(q.slice(1)):new InertNode(),querySelectorAll:()=>[],createElement:t=>new InertNode(t),createElementNS:(_,t)=>new InertNode(t),createTextNode:t=>({nodeType:3,textContent:t}),createDocumentFragment:()=>new InertNode(),addEventListener:noop,removeEventListener:noop,getElementsByTagName:()=>[]};
 self.localStorage={getItem:k=>k==='hybridTrainingDashboardV4'?JSON.stringify(seedState):k==='hybridTrainingLogWorkspaceV1'?JSON.stringify(providedWorkspace):k==='hybridTrainingActiveWorkoutV1'?JSON.stringify(providedActive):null,setItem:noop,removeItem:noop,key:()=>null,length:0};self.sessionStorage=self.localStorage;
 self.MutationObserver=class{observe(){}disconnect(){}takeRecords(){return []}};self.ResizeObserver=self.MutationObserver;self.IntersectionObserver=self.MutationObserver;
 self.queueMicrotask=noop;self.requestAnimationFrame=zero;self.cancelAnimationFrame=noop;self.requestIdleCallback=zero;self.cancelIdleCallback=noop;self.setTimeout=zero;self.clearTimeout=noop;self.setInterval=zero;self.clearInterval=noop;
 self.addEventListener=noop;self.removeEventListener=noop;self.scrollTo=noop;self.innerWidth=412;self.innerHeight=915;self.getComputedStyle=()=>({getPropertyValue:()=>'',display:'none'});self.matchMedia=()=>({matches:false,addEventListener:noop,removeEventListener:noop,addListener:noop,removeListener:noop});self.alert=noop;self.confirm=()=>false;self.prompt=()=>null;self.history={replaceState:noop,pushState:noop};self.Worker=undefined;
 self.__hybridForecastWorker=true;self.__hybridInitialRenderDeferred=true;
 self.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[clock||RealDate.now()]))}static now(){return clock||RealDate.now()}static parse(s){return RealDate.parse(s)}static UTC(...a){return RealDate.UTC(...a)}};
}
const apiSource=`window.__hybridForecastEngine={
 modelChecks(){return window.__v36229ModelSelfChecks();},
 replace(snapshot,controls){state={...state,...snapshot,settings:{...defaults.settings,...snapshot.settings},logs:Array.isArray(snapshot.logs)?snapshot.logs.map(window.HybridTrainingQuality.reconcile):[]};providedControls=controls||{};window.__hybridRotationReady=true;utmInvalidateCaches();},
 longitudinal(date){return v36226LongitudinalData(date);},
 trends(date){return v36226TrendsData(date);},
 custom(input){return v36226BuildCustomPlan(input);},
 additionalExercises(input){return v36229ComputeOptions(input);},
 amrapBuilder(input){return v36182Generate(input.date,input.equipment,input.minutes,input.focus,input.allowed,input.variation,input.manual,input.overrideRecovery,input.planning);},
 cardio(input){return v36226CardioData(input);},
 builder(input){return input.scope?.gymAccessOverride?v36226WithGymAccess(input.date,()=>v36181Recommendation(input.key,input.mode,input)):v36181Recommendation(input.key,input.mode,input);},
 syncChoices(snapshot){state.settings.homeSecondaryChoiceV2=snapshot?.settings?.homeSecondaryChoiceV2||{};},
 snapshot(date,full=true){const d=parseLocalISO(date),gw=Math.max(1,trainingWeekForDate(d));if(date>localISO(new Date()))ensureRollingForecastRowsBefore(date);return withRollingForecastForDate(date,()=>{
 const session=expectedSession(dayNameFromDate(date),gw,date),programWeek=programPrescriptionWeek(date),pd=programPrescriptionDate(date),rec=v36119CanonicalOpenRecommendationForDate(date),rd=adaptiveReadiness(date),density=session==='EMOM'?v36167EMOMPlanForDate(date):session==='AMRAP'?v36182PlanForDate(date):null,
 rows=session.startsWith('KB ')?getKbPlan(session,programWeek,date):session==='Barbell Strength'?getTBPlan(programWeek,date):session==='Generic Gym'?getGenericGymPlan(date):session==='Calisthenics'?getCalisthenicsPlan(date):session==='Strength-Endurance'?(v36229BasePrescription(date)?baseSEPlanForDate(date):adaptiveSEPlanForDate(date)):density?.rows||[],conditioning=session==='Conditioning'?v36119CanonicalConditioningPlanForDate(date,dayNameFromDate(date),gw):null;
 const completed=completedPrimaryGroupForDate(date),primary={completed,finalized:!!completed,session:completed?.session||session,plan:completed?v3677GroupActualPrimaryPlan(completed,completed.session,date):conditioning||rec?.plan||rows};
 return {date,session,programWeek,rows,primary,density,gymWorkout:session==='Generic Gym'?genericGymWorkoutFor(date):null,calWorkout:session==='Calisthenics'?calWorkoutForDate(date):null,conditioning,recommendation:rec,readiness:rd,wearable:wearableRecoverySignals(date),...(full?{second:fullSecondWorkoutRecommendation(date),addon:smartDailyAddOnFor(session,date,rows),hybrid:hybridAdaptationState(date,{includeHistorical:false}),cadence:rollingCadencePortfolio(date),secondary:window.__v36123SecondaryMatrix?.calendarStatus(date,session),secondaryState:window.__v36123SecondaryMatrix?.state(date,session)}:{}),forecastCount:rollingForecastProjectionCache.rows.filter(r=>r.date<date).length};});},
 historyRecovery(input){return {labels:v36229HistoryRecoveryLabels(input?.dates)};},
 scheduleWindow(input){const rows=new Map();for(const anchor of input.anchors)for(const row of v36152ScheduleSnapshot(anchor))rows.set(row.date,row);return [...rows.values()].sort((a,b)=>a.date.localeCompare(b.date));},
 recovery(date){const dates=Object.keys(state.dailyRecovery||{}).sort().reverse().slice(0,21);if(!dates.includes(date))dates.push(date);return {date,text:recoveryAnalysisText(date),signals:Object.fromEntries(dates.map(d=>[d,wearableRecoverySignals(d)]))};},
 analysis(date){return {date,weak:weakLinkDiagnostics(date),plateau:plateauDiagnostics(date),asymmetry:asymmetryDiagnostics(date),missing:missingStimulusDiagnostics(date),cardio:cardioDoseGuidance(date),quality:dataQualityWarnings(date),conditioning:conditioningFitnessPortfolio(date)};}
};`;
async function initialize(){
 setupRealm();const response=await fetch('index.html?v=36.233');if(!response.ok)throw Error('Forecast model source unavailable');const html=await response.text();if(!html.includes('HYBRID_APP_BUILD="36.233"'))throw Error('Forecast model version does not match this app. Reload to update.');for(const m of html.matchAll(/\bid=["']([A-Za-z_$][\w$]*)["']/g))if(!(m[1] in self))self[m[1]]=element(m[1]);
 const head=html.split('</head>')[0],scripts=[...head.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]);for(const src of scripts)importScripts(src);
 let source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('window.HybridCore=Object.seal({'));if(!source)throw Error('Forecast model bridge unavailable');
 source=source.replace(/\/\* BEGIN COMPLETION WORKFLOWS \*\/[\s\S]*?\/\* END COMPLETION WORKFLOWS \*\//,'');
 for(const name of ['render','renderWeek','renderSelectedWorkout','renderDashboardOverview','renderRecoverySnapshot','renderActiveView','renderHistory','renderTrends','setLogDefaults','loadPlannedSession','loadKbBuilder','loadGymBuilder','loadCalBuilder','renderKbLibrary','renderGymLibrary','renderCalLibrary','v3691Init'])source=source.replace(new RegExp('function '+name+'\\(([^)]*)\\)\\s*\\{'),'function '+name+'($1){if(window.__hybridForecastWorker)return;');
 for(const name of ['initLogGuidedBuilder','applyAccessibilityEnhancements','populateSessionOptions','updateStorageStatus','v3685RecoverLegacyDraftIfNeeded','v3685RenderWorkoutTracker','v36153RestoreStartupWorkspace','v36167InitEMOM','v36181InitRecommendations','v36182Init','v36191Refresh','v36203Init','v36210Init','v36215InitTravel','v36216InitCalTravel','v36219SyncSeasons','wireGymMuscleSpecifics','validateCriticalDomBindings'])source=source.split(name+'();').join('');source=source.split('v36125WireFormLabels(document);').join('');
 source=source.replace('window.HybridCore=Object.seal({',apiSource+'\nwindow.HybridCore=Object.seal({');
 (0,eval)(source);engineReady=true;
}
function scheduleChange(input){
 if(!Array.isArray(input?.anchors)||!input.anchors.length||input.anchors.length>2||!input.before?.state||!input.after?.state)throw Error('Invalid schedule comparison.');
 const result={};clock=Number(input.before.now)||clock;
 try{for(const phase of ['before','after']){const snapshot=input[phase];providedControls=snapshot.controls||{};providedWorkspace=snapshot.workspace||null;providedActive=snapshot.activeWorkout||null;self.__hybridForecastEngine.replace(snapshot.state,providedControls);self.__hybridForecastEngine.syncChoices(snapshot.state);result[phase]=self.__hybridForecastEngine.scheduleWindow(input);}return result;}
 finally{lastRevision=null;}
}
self.onmessage=async event=>{const m=event.data||{};try{
 clock=Number(m.now)||RealDate.now();seedState=m.state||seedState;providedControls=m.controls||providedControls;providedWorkspace=m.workspace||null;providedActive=m.activeWorkout||null;
 if(!engineReady){if(!initPromise)initPromise=initialize();await initPromise;}
 if(lastRevision!==m.revision){self.__hybridForecastEngine.replace(m.state,m.controls);lastRevision=m.revision;}
 self.__hybridForecastEngine.syncChoices(m.state);
 const value=m.type==='schedule-change'?scheduleChange(m.input):m.type==='history-recovery'?self.__hybridForecastEngine.historyRecovery(m.input):m.type==='self-check'?self.__hybridForecastEngine.modelChecks():m.type==='additional-exercises'?self.__hybridForecastEngine.additionalExercises(m.input):m.type==='amrap-builder'?self.__hybridForecastEngine.amrapBuilder(m.input):m.type==='cardio'?self.__hybridForecastEngine.cardio(m.input):m.type==='longitudinal'?self.__hybridForecastEngine.longitudinal(m.date):m.type==='trends'?self.__hybridForecastEngine.trends(m.date):m.type==='custom'?self.__hybridForecastEngine.custom(m.input):m.type==='builder'?self.__hybridForecastEngine.builder(m.input):m.type==='analysis'?self.__hybridForecastEngine.analysis(m.date):m.type==='recovery'?self.__hybridForecastEngine.recovery(m.date):self.__hybridForecastEngine.snapshot(m.date,m.type!=='calendar');
 self.postMessage({id:m.id,revision:m.revision,build:'36.233',type:'result',value:JSON.parse(JSON.stringify(value))});
 }catch(error){self.postMessage({id:m.id,revision:m.revision,build:'36.233',type:'error',message:String(error?.message||error),stack:error?.stack||''});}};
