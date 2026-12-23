/* Hybrid Training: navigation, screen structure and progressive disclosure. */
(function(){
 'use strict';
 const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
 const core=window.HybridCore;if(!core)return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const paths={home:'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',train:'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-8 3v4',log:'M12 5v14M5 12h14',history:'M4 5v5h5M4 10a8 8 0 1 1 0 5m8-8v5l3 2',chart:'M4 20V4m0 16h16M8 16l4-6 4 2 4-7',heart:'M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-5 5 3 12 8 16 5-4 13-11 8-16Z',settings:'M4 7h16M4 17h16M9 3v8m6 2v8',library:'M4 4h6v16H4Zm10 0h6v16h-6Z',equipment:'M3 9v6m4-9v12m10-12v12m4-9v6M7 12h10',clock:'M12 8v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',arrow:'m9 5 7 7-7 7',search:'m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',feedback:'M4 4h16v13H9l-5 4Z',run:'m13 3 2 1m-4 4 4 2 3-2M8 12l4-4 1 6 5 5M4 20l6-6',check:'m5 12 4 4L20 5'};
 const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.train)+'"/></svg>';
 const screens=[
  ['dashboard','Today','Your plan, recovery and next workout','home','Daily training'],
  ['log','Log workout','Record the work you actually do','log','Daily training'],
  ['trainhub','Train','Programs and workout builders','train','Daily training'],
  ['programs','Programs','Choose a block, review or schedule travel','train','Training'],
  ['kbformats','Circuits & complexes','Build circuits, complexes and rep targets','clock','Training'],
  ['kbworkouts','Kettlebells','Exercise library and fixed KB workouts','equipment','Training'],
  ['gymworkouts','Gym','Build substantial gym sessions','equipment','Training'],
  ['calisthenics','Bodyweight','Bodyweight and band workouts','train','Training'],
  ['emom','EMOM','Minute-based density workouts','clock','Training'],
  ['amrap','AMRAP','Timed rounds and repetitions','clock','Training'],
  ['stretching','Stretching & flexibility','Mobility and stretching routines','run','Training'],
  ['conditioninglib','Cardio & speed','Running, swimming, biking and sprints','run','Training'],
  ['classes','Classes & activities','Schedule other training','train','Training'],
  ['history','History','Your completed sessions','history','Progress'],
  ['feedback','Feedback','What actual performance suggests','feedback','Progress'],
  ['insights','Insights','Strength, fitness and body trends','chart','Progress'],
  ['recovery','Recovery','Sleep, energy and soreness','heart','Progress'],
  ['progress','Strength progression','Training waves and benchmark lifts','chart','Progress'],
  ['trends','Training trends','Muscle, fitness and workload trends','chart','Progress'],
  ['bodyweight','Body measurements','Bodyweight and composition','chart','Progress'],
  ['homegym','Home equipment','Your available home setup','equipment','Your setup'],
  ['mygym','Gym equipment','Machines, available loads and locations','equipment','Your setup'],
  ['maxes','Strength maxes','Barbell targets and adjustments','chart','Your setup'],
  ['traininglibrary','Reference library','Training methods and guides','library','Your setup'],
  ['settings','Settings & data','Preferences, backups and app settings','settings','Your setup']
 ];
 const route=id=>{if(!document.getElementById(id))return;core.uiNavigate(id);activate(id);};
 function newScreen(id,title,copy){let view=document.getElementById(id);if(view)return view;view=document.createElement('section');view.id=id;view.className='view experience-view';view.setAttribute('aria-label',title);view.innerHTML='<div class="screen-intro screen-description"><p>'+esc(copy)+'</p></div>';$('.shell').append(view);return view;}
 const tile=(id,title,copy,glyph,tag='')=>'<button class="experience-tile" type="button" data-experience-view="'+id+'"><span class="tile-symbol">'+icon(glyph)+'</span><span class="tile-copy">'+(tag?'<small>'+esc(tag)+'</small>':'')+'<strong>'+esc(title)+'</strong><span>'+esc(copy)+'</span></span>'+icon('arrow')+'</button>';
 function installShell(){
  if($('#experienceSidebar'))return;
  document.body.classList.add('experience');
  const sidebar=document.createElement('aside');sidebar.id='experienceSidebar';sidebar.className='experience-sidebar';sidebar.setAttribute('aria-label','App navigation');
  sidebar.innerHTML='<a class="experience-brand" href="#dashboard" data-experience-view="dashboard"><span class="brand-symbol">H<span>↗</span></span><span>HYBRID<strong>TRAINING</strong></span></a><nav aria-label="Training navigation">'+['Daily training','Training','Progress','Your setup'].map(group=>'<div class="nav-group"><div class="nav-group-title">'+group+'</div>'+screens.filter(s=>s[4]===group&&!['progress','trends','bodyweight','maxes','traininglibrary'].includes(s[0])).map(s=>'<button type="button" class="experience-nav-link" data-experience-view="'+s[0]+'">'+icon(s[3])+'<span>'+s[1]+'</span></button>').join('')+'</div>').join('')+'</nav><div class="experience-sidebar-footer"><span class="connection-dot"></span> Your training, on your device <small>Version '+esc(core.build)+'</small></div>';
  document.body.prepend(sidebar);
  const skip=document.createElement('a');skip.className='experience-skip';skip.href='#experienceMain';skip.textContent='Skip to content';document.body.prepend(skip);
  const shell=$('.shell');shell.id='experienceMain';shell.setAttribute('role','main');shell.setAttribute('tabindex','-1');
  const header=document.createElement('header');header.className='experience-header';header.innerHTML='<div class="header-location"><span id="experienceSection">Daily training</span><h1 id="experienceTitle">Today</h1></div><div class="experience-header-actions"><button type="button" class="experience-search" id="experienceSearch" aria-label="Find a screen">'+icon('search')+'<span>Find a screen</span><kbd>⌘ K</kbd></button><button class="btn" type="button" data-experience-view="trainhub" aria-label="Train">'+icon('train')+'<span>Train</span></button><div id="experienceQuickLog"></div></div>';shell.prepend(header);
  const quick=$('#quickLog');if(quick){quick.setAttribute('aria-label',"Log today's workout");quick.innerHTML=icon('log')+'<span>Log workout</span>';$('#experienceQuickLog').append(quick);}
  const hero=$('.hero');if(hero){hero.classList.add('experience-legacy-hero');hero.setAttribute('aria-hidden','true');}
  installMore();const nav=$('#mobileBottomNav');if(nav){const names={dashboard:'home',log:'log',history:'history',feedback:'feedback'};for(const b of $$('button',nav)){const text=b.textContent.trim();b.innerHTML=icon(names[b.dataset.mobileView]||'train')+'<span>'+esc(text)+'</span>';}}
  const status=document.createElement('div');status.id='trainingComputeStatus';status.className='training-compute-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='Plan up to date';header.append(status);
 }
 function installMore(){
  const more=$('#mobileMoreSheet');if(!more)return;const head=$('.mobile-more-head',more);if(!head)return;
  const old=$$(':scope > button',more),take=selector=>old.find(b=>b.matches(selector));
  const fresh=id=>{const screen=screens.find(x=>x[0]===id),b=document.createElement('button');b.type='button';b.className='btn';b.dataset.experienceView=id;b.textContent=screen[1];return b;};
  const stretching=take('[data-mobile-view="stretching"]')||fresh('stretching');stretching.id='stretchFlexMobileNav';
  const groups=[
   ['Plan & build',[fresh('trainhub'),fresh('programs'),fresh('kbformats')]],
   ['Workouts',[take('[data-mobile-view="kbworkouts"]'),take('[data-mobile-view="gymworkouts"]'),take('[data-mobile-view="calisthenics"]'),take('[data-conditioning-nav-family="aerobic"]'),take('[data-conditioning-nav-family="hard"]'),take('[data-mobile-view="emom"]'),take('[data-mobile-view="amrap"]'),stretching,take('[data-class-activity-nav="class"]'),take('[data-class-activity-nav="activity"]')]],
   ['Progress',[fresh('insights'),take('[data-mobile-view="feedback"]'),take('[data-mobile-view="trends"]'),take('[data-mobile-view="recovery"]'),take('[data-mobile-view="bodyweight"]'),take('[data-mobile-view="progress"]')]],
   ['Your setup',[take('[data-mobile-view="homegym"]'),take('[data-mobile-view="mygym"]'),take('[data-mobile-view="traininglibrary"]'),take('[data-mobile-view="maxes"]'),take('[data-mobile-view="settings"]')]]
  ];
  const used=new Set(groups.flatMap(g=>g[1]));groups[1][1].push(...old.filter(b=>!used.has(b)));
  const body=document.createElement('nav');body.className='experience-more-body';body.setAttribute('aria-label','More screens');
  for(const [label,buttons]of groups){const section=document.createElement('section');section.className='experience-more-group';const title=document.createElement('h3');title.textContent=label;section.append(title);
   for(const b of buttons.filter(Boolean)){const id=b.dataset.experienceView||b.dataset.mobileView,screen=screens.find(x=>x[0]===id),text=b.textContent.trim(),glyph=screen?.[3]||(b.dataset.conditioningNavFamily?'run':'train');b.classList.add('experience-more-link');b.innerHTML=icon(glyph)+'<span>'+esc(text)+'</span>'+icon('arrow');section.append(b);}body.append(section);
  }
  more.replaceChildren(head,body);
 }
 function installRecoveryLayout(){
  const snapshot=$('#recoverySnapshot');if(!snapshot)return;const grid=$('.recovery-mini-grid',snapshot);if(!grid)return;
  const note=document.createElement('p');note.className='experience-recovery-missing';grid.after(note);
  const update=()=>{const missing=[];for(const tile of [...grid.children]){const value=$('strong',tile)?.textContent.trim()||'',empty=value==='—'||value==='No data'||value==='';tile.dataset.recoveryMissing=String(empty);if(empty)missing.push($('span',tile)?.textContent.trim()||'');}
   const show=missing.length>0&&missing.length<grid.children.length;note.hidden=!show;const text=show?'Not recorded: '+missing.join(', ')+'.':'';if(note.textContent!==text)note.textContent=text;
  };
  update();new MutationObserver(update).observe(grid,{childList:true,characterData:true,subtree:true});
 }
 function installTraining(){
  const hub=newScreen('trainhub','Train','Choose a program or build a workout.');
  if(!$('#experienceProgramCard')){const p=document.createElement('div');p.id='experienceProgramCard';p.className='experience-program-current';hub.append(p);const grid=document.createElement('div');grid.className='experience-tile-grid';grid.innerHTML=tile('programs','Choose your program','Kettlebell, barbell and gym combinations.','train','YOUR NEXT BLOCK')+tile('kbformats','Circuits, complexes & rep targets','Choose the format, purpose and prescribed workload.','clock','BUILD A WORKOUT')+tile('kbworkouts','Kettlebells','Your full exercise library and fixed routines.','equipment')+tile('gymworkouts','Gym workout','A complete session for the equipment you have.','equipment')+tile('homeworkout','Home workout','Mix equipment and bodyweight for a one-time workout.','train')+tile('calisthenics','Bodyweight & bands','Useful training with a smaller setup.','train')+tile('emom','EMOM & AMRAP','Set the time, movements and workout role.','clock')+tile('conditioninglib','Cardio & speed','Easy endurance, intervals, hills and sprints.','run')+tile('classes','Classes & activities','Bring other training into your week.','train');hub.append(grid);}
  const programs=newScreen('programs','Programs','Schedule training blocks, reviews and travel.');
  const formats=newScreen('kbformats','Workout formats','Conventional sets, circuits, continuous complexes and total-rep targets.');
  const p=$('#rotatingProgramSetup'),f=$('#kbDynamicFormats');if(p){programs.append(p);const title=$(':scope > h2',p);if(title)title.textContent='Schedule a program';for(const label of $$('.rotation-program > span',p))label.textContent=label.textContent.replace('1 open days','1 open day');}if(f)formats.append(f);
  const travel=$('#kbTravelScheduler')||$('#kbTravelSettings')||$('#kbTravelSetup');if(travel)programs.append(travel);
  const old=$('#kbworkouts');if(old&&!$('#experienceKbRoutes')){const box=document.createElement('div');box.id='experienceKbRoutes';box.className='experience-route-banner';box.innerHTML='<div><strong>Programs and workout formats have their own space.</strong><span>Use this screen for the kettlebell library and established fixed routines.</span></div><div class="inline-actions"><button class="btn" type="button" data-experience-view="programs">Programs</button><button class="btn" type="button" data-experience-view="kbformats">Workout formats</button></div>';old.prepend(box);}
 }
 function installInsights(){
  const view=newScreen('insights','Insights','Review your completed training and progress.');
  if($('#experienceInsightTiles'))return;const grid=document.createElement('div');grid.id='experienceInsightTiles';grid.className='experience-tile-grid';grid.innerHTML=tile('feedback','Workout feedback','Actual effort, completed work and next-step learning.','feedback')+tile('trends','Training trends','Muscle coverage, fitness qualities and workload.','chart')+tile('progress','Strength progression','Benchmark lifts and your training wave.','chart')+tile('bodyweight','Body measurements','Weight and body-composition trends.','chart')+tile('history','Completed sessions','Review or correct exactly what you recorded.','history')+tile('recovery','Recovery check-in','Sleep, alertness, soreness and wearable observations.','heart');view.append(grid);
  const recent=document.createElement('div');recent.className='panel';recent.innerHTML='<div class="panel-head"><div><div class="panel-title">Recent training</div><div class="panel-sub">Completed sessions from your history.</div></div></div><div id="experienceRecentSessions"></div>';view.append(recent);
 }
 function installDashboard(){
  const home=$('#dashboard');if(!home||$('#experienceTodayIntro'))return;
  const intro=document.createElement('div');intro.id='experienceTodayIntro';intro.className='experience-today-intro';intro.innerHTML='<div class="today-context"><div class="experience-eyebrow" id="experienceTodayDate"></div><p id="experienceTodayProgram"></p></div>';
  home.prepend(intro);
  const recovery=$('#recoverySnapshot'),calendar=$('.calendar-panel',home),workout=$('.workout-prescription-panel',home),primary=$('#v36152Primary');if(recovery)intro.after(recovery);if(calendar)(recovery||intro).after(calendar);if(primary)(calendar||recovery||intro).after(primary);if(workout)(primary||calendar||recovery||intro).after(workout);
  const context=document.createElement('details');context.className='experience-context';context.id='experienceTrainingContext';context.innerHTML='<summary><span>'+icon('chart')+'Training context & analysis</span><small>Progress, readiness and program details</small></summary><div class="experience-context-body"></div>';home.append(context);
  const body=$('.experience-context-body',context);for(const el of [...home.children])if(el!==context&&el!==intro&&el!==recovery&&el!==calendar&&el!==workout&&el!==primary)body.append(el);
  const title=$('.panel-title',calendar);if(title)title.textContent='Your week';
 }
 function installScreenHeaders(){
  for(const s of screens){const view=document.getElementById(s[0]);if(view)view.setAttribute('aria-label',s[1]);}
 }
 function installSettings(){
  const settings=$('#settings');if(!settings||$('#experienceSettingsIndex'))return;
  const index=document.createElement('div');index.id='experienceSettingsIndex';index.className='experience-settings-index';
  const panels=$$(':scope > .panel',settings);panels.forEach((p,i)=>{const title=$('.panel-title',p)?.textContent.trim()||'More settings';p.dataset.settingsGroup=title;if(!p.id)p.id='experienceSettingsGroup'+i;const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=title;b.onclick=()=>p.scrollIntoView({behavior:'smooth',block:'start'});index.append(b);});const intro=$('.screen-intro',settings);if(intro)intro.after(index);else settings.prepend(index);
 }
 function installSearch(){
  if($('#experienceSearchDialog'))return;const d=document.createElement('dialog');d.id='experienceSearchDialog';d.className='experience-search-dialog';d.setAttribute('aria-label','Find a screen');d.innerHTML='<div class="search-dialog-head">'+icon('search')+'<input id="experienceSearchInput" type="search" placeholder="Find a screen" aria-label="Find a screen"><button class="btn" type="button" id="experienceSearchClose">Close</button></div><div id="experienceSearchResults"></div>';document.body.append(d);
  const input=$('input',d),render=()=>{const q=input.value.toLowerCase().trim(),matches=screens.filter(s=>(s[1]+' '+s[2]+' '+s[4]).toLowerCase().includes(q)).sort((a,b)=>{const rank=s=>s[1].toLowerCase().startsWith(q)?2:s[1].toLowerCase().includes(q)?1:0;return rank(b)-rank(a);});$('#experienceSearchResults').innerHTML=matches.map(s=>'<button class="search-screen-result" type="button" data-experience-view="'+s[0]+'">'+icon(s[3])+'<span><strong>'+s[1]+'</strong><small>'+s[2]+'</small></span>'+icon('arrow')+'</button>').join('')||'<p class="experience-empty">No matching screen. Try “program”, “recovery” or “gym”.</p>';};
  input.addEventListener('input',render);$('#experienceSearchClose').onclick=()=>d.close();$('#experienceSearch').onclick=()=>{input.value='';render();d.showModal();input.focus();};d.addEventListener('click',e=>{if(e.target===d)d.close();});document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#experienceSearch').click();}});
 }
 function activate(id){
  const screen=screens.find(s=>s[0]===id);if(screen){$('#experienceTitle').textContent=screen[1];$('#experienceSection').textContent=screen[4];document.title=screen[1]+' · Hybrid Training';}
  for(const b of $$('[data-experience-view]')){const active=b.dataset.experienceView===id;b.classList.toggle('is-current',active);if(b.closest('nav')){if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}}
  refresh();
 }
 function refresh(){
  const state=core.getState(),today=core.localISO(new Date()),ctx=window.HybridTrainingRotation?.context(state.settings.rotatingPrograms,today,state.settings.kbTravelWeeks||[]),travel=(state.settings.kbTravelWeeks||[]).find(t=>today>=t.startDate&&today<window.HybridTrainingRotation.shift(t.startDate,7));
  const label=ctx?ctx.name:(state.settings.blockMode==='tb'?'Barbell strength':state.settings.blockMode==='hybrid'?'Barbell + kettlebells':'Your current program');
  const date=$('#experienceTodayDate');if(date)date.textContent=new Date(today+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toUpperCase();
  const program=$('#experienceTodayProgram');if(program){program.textContent=travel?'Travel week · your main program is paused.':ctx?label+' · active week '+ctx.week+' of 3.':'';program.hidden=!travel&&!ctx;}
  const card=$('#experienceProgramCard');if(card){const text=travel?'Travel week':label,detail=travel?'Your program resumes after travel.':ctx?'Week '+ctx.week+' / 3 · '+ctx.label+' · next review '+ctx.next:'Keep your current routine or schedule a new block.';card.innerHTML='<div><span class="experience-eyebrow">CURRENT PROGRAM</span><h3>'+esc(text)+'</h3><p>'+esc(detail)+'</p></div><button class="btn" type="button" data-experience-view="programs">Review program '+icon('arrow')+'</button>';}
  const recent=$('#experienceRecentSessions');if(recent&&$('#insights')?.classList.contains('active')){const groups=new Map();for(const r of state.logs||[])if(r.date<=today&&!r.projectedForecast&&!r.projectedPlanRow&&!['skipped','missed'].includes(String(r.status||'').toLowerCase())){const key=r.sessionId||r.date+'|'+r.session;if(!groups.has(key))groups.set(key,{date:r.date,session:r.session,count:0});groups.get(key).count++;}const rows=[...groups.values()].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);recent.innerHTML=rows.length?rows.map(r=>'<div class="experience-recent-row"><span class="recent-check">'+icon('check')+'</span><span><strong>'+esc(r.session)+'</strong><small>'+esc(r.count+' recorded movements')+'</small></span><time>'+esc(r.date)+'</time></div>').join(''):'<div class="experience-empty">Your completed sessions will appear here after you log training.</div>';}
 }
 function installReadableControls(){
  const programLabels={tb:'Barbell strength',hybrid:'Barbell + kettlebells',conditioning:'Cardio & sprints',armor:'Armor Building','armor-barbell':'Armor + barbell','kb-four':'4 KB days + 3 open','kb-travel':'Travel · kettlebells','calisthenics-travel':'Travel · bodyweight','calisthenics-bands-travel':'Travel · bands'};for(const option of $$('#blockModeSelect option'))if(programLabels[option.value]){option.title=option.textContent;option.textContent=programLabels[option.value];}

  for(const label of $$('.toggle-line')){if(label.querySelector('.toggle-copy'))continue;const copy=document.createElement('span');copy.className='toggle-copy';for(const node of [...label.childNodes])if(!(node.nodeType===1&&node.tagName==='INPUT'))copy.append(node);label.append(copy);}
  const adapt=()=>{for(const table of $$('#progress table,#traininglibrary table')){const headers=$$('thead th',table).map(th=>th.textContent.trim());if(!headers.length)continue;table.classList.add('responsive-records');for(const row of $$('tbody tr',table))for(const [i,cell]of [...row.cells].entries()){const label=headers[i]||'';if(cell.dataset.columnLabel!==label)cell.dataset.columnLabel=label;}}};
  adapt();for(const id of ['progress','traininglibrary']){const root=document.getElementById(id);if(root)new MutationObserver(adapt).observe(root,{childList:true,subtree:true});}
 }
/* Readable screens: each task has one surface and optional detail stays optional. */
function installClarity226(){
 const detail=(label,nodes,anchor)=>{nodes=nodes.filter(Boolean);if(!nodes.length)return null;const d=document.createElement('details');d.className='clarity-details';d.innerHTML='<summary>'+esc(label)+'</summary><div class="clarity-details-body"></div>';if(anchor)anchor.after(d);else nodes[0].before(d);for(const n of nodes)$('div',d).append(n);return d;};
 const stepFor=id=>document.getElementById(id)?.closest('.gym-step');
 const cleanSteps=root=>{for(const title of $$('.gym-step-title',root))title.textContent=title.textContent.replace(/^\d+\.\s*/,'');};
 // Replace duplicate recommendation introductions with a single optional assistant.
 for(const [panelId,key]of [['logGuidedGymPanel','logGym'],['logGuidedCalPanel','logCal'],['logGuidedSEPanel','logSE'],['logGuidedKettlebellPanel','logKb'],['gymworkouts','gym'],['calisthenics','cal']]){
  const root=document.getElementById(panelId);if(!root)continue;cleanSteps(root);
  const advice=$('.v36181-recommendation',root);if(advice){const old=key.startsWith('log')?$(':scope > .notice:not(.v36181-recommendation)',root):$('#'+(key==='gym'?'recommendGymWorkout':'recommendCalWorkout'),root)?.closest('.notice');if(old&&old!==advice&&!old.contains(advice))old.classList.add('clarity-redundant');const d=detail('Suggest settings for me',[advice]);d.classList.add('clarity-suggestion');const mode=$('select',advice);if(mode)$('label',advice).textContent='What should the app choose?';}
 }
 // The custom builder is a focused task, with one workout type control.
 const custom=$('#logGuidedBuilderDetails');if(custom){
  for(const select of $$('select',custom)){select.classList.remove('v3677-inline-hidden');if(select.nextElementSibling?.classList.contains('inline-choice-buttons'))select.nextElementSibling.remove();}

  custom.classList.add('clarity-builder');cleanSteps(custom);
  const mode=$('.log-guided-builder-mode',custom);if(mode){const name=$('#logGuidedWorkoutName').closest('.field');const nameDetails=detail('Workout name',[name],mode);custom.insertBefore(nameDetails,$('#logBuildGuidedWorkout')?.closest('.inline-actions')||null);}
  for(const id of ['logGuidedAerobicPanel','logGuidedSpeedPanel','logGuidedClassPanel']){const panel=document.getElementById(id);const notice=$(':scope > .notice',panel);if(notice){const action=$('.inline-actions',notice);if(action){notice.replaceChildren(action);notice.classList.add('clarity-plain-action');const b=$('button',action);if(b)b.textContent='Suggest a session';}else notice.classList.add('clarity-redundant');}}
  for(const id of ['logGymDifficulty','logGymRepStyle','logGymPriorityFocus','logGymDbMin']){const step=stepFor(id);if(step)step.classList.add('clarity-advanced-step');}
  const gym=$('#logGuidedGymPanel'),existing=$('.v36175-more-preferences',gym);if(existing){existing.classList.add('clarity-redundant');for(const step of $$('.gym-step',existing))gym.append(step);}
  detail('Difficulty & exercise preferences',$$('.clarity-advanced-step',gym));
  // Keep time before muscle selection and tuck persistent equipment configuration away.
  const equipment=stepFor('logGymDbMin');if(equipment)equipment.classList.remove('clarity-advanced-step');
  const gymTime=stepFor('logGymDuration'),gymGear=$('.log-gym-equipment-pref',gym)?.closest('.gym-step'),gymFocus=stepFor('logGymFocusChoices');if(gymGear&&$('.gym-step-sub',gymGear))$('.gym-step-sub',gymGear).textContent='Only affects this workout.';if(gymFocus&&$('.gym-step-sub',gymFocus))$('.gym-step-sub',gymFocus).textContent='Choose groups. Use the arrow for specific regions.';if(gymFocus){const presets=$('.inline-actions',gymFocus);if(presets)$('#logGymFocusChoices').before(presets);}if(gymTime&&gymGear&&gymFocus){const assistant=$('.clarity-suggestion',gym);assistant.after(gymTime,gymGear,gymFocus);}
  for(const [id,label]of [['logCalDifficulty','Difficulty'],['logKbStyle','Style & exercise priority']]){const el=document.getElementById(id);if(!el)continue;const nodes=id==='logKbStyle'?[el.closest('.field'),$('#logKbFocus')?.closest('.field')]:[stepFor(id)];detail(label,nodes);}
  const cal=$('#logGuidedCalPanel');for(const step of $$('.gym-step',cal))if($(' .notice',step)&&!$('input,select',step))detail('How sets & reps are chosen',[step]);
  const calTime=stepFor('logCalDuration');if(calTime)$('.clarity-suggestion',cal).after(calTime);
  for(const [id,title]of [['logAerobicActivity','Activity'],['logSpeedActivity','Session'],['logClassActivity','Activity']]){const select=document.getElementById(id);if(select){const field=select.closest('.field');if(field)$('label',field).textContent=title;}}
  for(const id of ['logKbSetup','logSEKbSetup'])for(const option of $$('#'+id+' option'))if(option.value==='40single'){option.disabled=true;option.textContent='40 lb bell · not used in these plans';}
 }
 // Simple muscle rows, with a separate large, accessible region-disclosure control.
 for(const card of $$('#logGymFocusChoices .log-builder-focus-parent')){const d=$(':scope > details',card),label=$(':scope > label',card),summary=d&&$('summary',d);if(summary){summary.textContent='›';summary.setAttribute('aria-label',(label?.textContent.trim()||'Muscle')+' specifics');}}
 // Dedicated builders share the same time → equipment → focus order.
 for(const [rootId,timeId,focusId,difficultyId]of [['gymworkouts','gymDuration','gymFocusChoices','gymDifficulty'],['calisthenics','calDuration','calSelectFullBody','calDifficulty']]){
  const root=document.getElementById(rootId),panel=$(':scope > .panel',root);if(!panel)continue;
  const extraIds=rootId==='gymworkouts'?['gymDifficulty','gymRepStyle','gymPriorityFocus']:['calDifficulty'];
  const extras=[...new Set(extraIds.map(stepFor).filter(Boolean))];detail('More workout preferences',extras);
  const time=stepFor(timeId),advice=$('.clarity-suggestion',panel);if(time&&advice)advice.after(time);
  for(const sub of $$('.gym-step-sub',panel))if(sub.textContent.length>100)detail('Selection help',[sub]);
  if(rootId==='calisthenics')for(const step of $$('.gym-step',panel))if($('.notice',step)&&!$('input,select',step))detail('How sets & reps are chosen',[step]);
 }
 // Programs belong together. Long explanations are available without burying controls.
 const programs=$('#programs');
 for(const [id,label]of [['kbTravelSetup','Travel with kettlebells'],['calTravelSetup','Travel with bodyweight or bands'],['kbFourDaySetup','Four-day repeating kettlebell circuit'],['armorBuildingSetup','Armor Building · eight-week cycle']]){
  const panel=document.getElementById(id);if(!panel||!programs)continue;programs.append(panel);const h=$(':scope > h2',panel);if(h)h.remove();const d=detail(label,[panel]);d.classList.add('clarity-program');
  const paragraphs=$$(':scope > p',panel).filter(p=>!p.id&&p.textContent.trim());detail('Program details',paragraphs);
 }
 const rotation=$('#rotatingProgramSetup');if(rotation){const copy=$$(':scope > p',rotation).filter(p=>!p.id);detail('How this program progresses',copy);}
 // Settings has three useful sections, instead of an index and nested unnamed boxes.
 $('#experienceSettingsIndex')?.remove();
 const settings=$('#settings');if(settings){const panel=$(':scope > .panel',settings);if(panel){const data=$('#toolsDetails',panel);if(data){data.classList.add('clarity-details');$('summary',data).textContent='Backup, import & app data';panel.after(data);}const head=$(':scope > .panel-head',panel);if(head){$('.panel-title',head).textContent='Training preferences';$('.panel-sub',head).textContent='Program settings and training maxes.';}const notes=$$(':scope > .notice',panel);detail('About these settings',notes);}}
 const week=$('.calendar-panel'),weekHead=week&&$('.panel-head',week),weekTitle=weekHead&&$(':scope > div:not(.week-nav)',weekHead);if(weekTitle&&$('#jumpToday')){weekTitle.classList.add('clarity-week-title');weekTitle.append($('#jumpToday'));}
 for(const id of ['gymFocusChoices','logGymFocusChoices']){const choices=document.getElementById(id),step=choices?.closest('.gym-step'),presets=step&&$('.inline-actions',step);if(choices&&presets){presets.classList.add('clarity-focus-presets');choices.before(presets);}}
 const demos=$('#kbCoachReferenceShelf > summary');if(demos)demos.textContent='Exercise demos & workout ideas';
 // Give the kettlebell library a clear choice before the long fixed routine editor.
 const kb=$('#kbworkouts');if(kb){const routine=$(':scope > .panel:not(.library-panel)',kb);if(routine){const callout=$('.notice:has(button)',routine);if(callout){kb.prepend(callout);callout.classList.add('clarity-kb-start');const b=$('button',callout);if(b)b.textContent='Build kettlebell workout';const strong=$('strong',callout);if(strong)strong.textContent='One workout';for(const paragraph of $$('p',callout))paragraph.textContent='Choose bells, time and focus.';}detail('Edit an established fixed routine',[routine]);}const legacy=$(':scope > p.notice',kb),review=$('#kbCircuitReviewOpen');if(legacy||review){const context=detail('Kettlebell progression',[review,legacy].filter(Boolean));if(context)programs.append(context);}}
 for(const rootId of ['gymworkouts','calisthenics']){const panel=$('#'+rootId+' > .panel');if(!panel)continue;for(const notice of $$('.notice',panel))if($('strong',notice)?.textContent.trim()==='Want a starting point?')notice.classList.add('clarity-redundant');const name=$('#'+(rootId==='gymworkouts'?'gymWorkoutName':'calWorkoutName'));if(name)detail('Workout name',[name.closest('.field')],$('.clarity-suggestion',panel));}
 for(const [id,copy]of [['conditioningSearch','Search cardio sessions'],['classSearch','Search classes or activities']]){const field=document.getElementById(id);if(field)field.placeholder=copy;}
 const formats=$('#kbDynamicFormats');if(formats){const paragraph=$(':scope > p',formats);if(paragraph)paragraph.textContent='Choose a format, then review the exercises in Log.';const goal=$('#kbTargetGoal');if(goal){const update=()=>{goal.closest('label,.field').hidden=$('#kbDynamicFormat').value!=='rep-target';};$('#kbDynamicFormat').addEventListener('change',update);update();}}
 // Labels should be useful without reading a paragraph inside every action.
 for(const [id,label]of Object.entries({logResetGuidedBuilder:'Reset choices',logBuildGuidedWorkout:'Build workout',logGuidedSecondaryCancel:'Cancel',logRecommendAerobic:'Suggest a session',logRecommendSpeed:'Suggest a session',logRecommendGym:'Suggest settings',logRecommendCal:'Suggest settings',logRecommendSE:'Suggest settings',logRecommendKettlebell:'Suggest settings',kbFourSchedule:'Start circuit',armorSchedule:'Schedule cycle'})){const b=document.getElementById(id);if(b)b.textContent=label;}
 // One stable type select replaces the duplicate pill selector added by older UI.
 const type=$('#logGuidedBuilderType');if(type){type.setAttribute('aria-label','Workout type');type.closest('.field').classList.add('clarity-workout-type');}

 // Compact equipment labels and the same time-first order in the dedicated builder.
 const calGear=$('#calHasPullupBar')?.closest('.gym-step'),calBudget=stepFor('calDuration');
 if(calGear&&calBudget)calGear.before(calBudget);
 for(const [id,copy]of [['calHasPullupBar','Pull-up bar'],['calHasBands','Resistance bands'],['calHasLowRow','Low-row setup / rings'],['calHasDipBars','Dip bars'],['calHasAbWheel','Ab wheel'],['calHasBench','Stable bench / step']]){
  const input=document.getElementById(id),label=input?.closest('label');if(label){const span=document.createElement('span');span.textContent=copy;label.replaceChildren(input,span);}
 }
}

 function boot(){installShell();installTraining();installInsights();installDashboard();installRecoveryLayout();installScreenHeaders();installSettings();installSearch();installReadableControls();installClarity226();document.addEventListener('click',e=>{const b=e.target.closest('[data-experience-view]');if(!b)return;e.preventDefault();$('#experienceSearchDialog')?.close();if(b.dataset.experienceView==='homeworkout')window.HybridCore?.openHomeWorkout();else route(b.dataset.experienceView);if(b.closest('#mobileMoreSheet'))$('#mobileMoreClose')?.click();});activate($('.view.active')?.id||'dashboard');}
 window.HybridExperience=Object.freeze({activate,refresh,navigate:route,screens:()=>screens.map(s=>({id:s[0],title:s[1],group:s[4]}))});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
