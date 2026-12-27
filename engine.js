(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SetLifeEngine=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const CAMERAS=[
 {shot:'Extreme close-up',lens:'85mm',move:'slow push-in'},
 {shot:'Close-up',lens:'50mm',move:'handheld, subtle drift'},
 {shot:'Medium shot',lens:'35mm',move:'slow dolly left'},
 {shot:'Wide shot',lens:'24mm',move:'locked-off tripod'},
 {shot:'Over-the-shoulder',lens:'50mm',move:'gentle arc right'},
 {shot:'Low-angle medium',lens:'28mm',move:'slow crane up'}];
function slug(s){return String(s||'untitled').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'untitled';}
function titleCase(s){return String(s||'').trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
function lightingFor(text){
 const t=text.toLowerCase();
 if(/night|midnight|dark|moon/.test(t))return'Low-key night lighting, cool moonlight key, warm practicals, deep shadows';
 if(/rain|storm/.test(t))return'Overcast storm light, wet reflections, soft diffused key';
 if(/sunset|golden|dusk|evening/.test(t))return'Golden-hour backlight, warm rim light, long shadows';
 if(/hospital|fluorescent|office|clinic/.test(t))return'Cool fluorescent practicals, clean clinical contrast';
 if(/fire|flame|candle/.test(t))return'Flickering firelight key, amber highlights, smoky atmosphere';
 if(/morning|dawn|sunrise/.test(t))return'Soft dawn light through haze, pale gold key';
 return'Natural daylight, soft key with gentle fill, cinematic contrast';}
function moodFor(text){
 const t=text.toLowerCase();
 if(/cry|tear|grief|funeral|goodbye/.test(t))return'grief held back, quiet devastation';
 if(/run|chase|explosion|crash|fight|scream/.test(t))return'urgent, breathless tension';
 if(/laugh|smile|joke|dance/.test(t))return'warm, playful relief';
 if(/stare|silence|wait|watch/.test(t))return'held breath, unspoken tension';
 if(/kiss|hold|embrace|love/.test(t))return'tender intimacy';
 return'focused, cinematic realism';}
function parseScript(script){
 const lines=String(script||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
 const scenes=[];let cur=null;
 for(const line of lines){
  const head=line.match(/^(INT\.?|EXT\.?|INT\/EXT\.?)\s+(.+?)(?:\s*[-–—]\s*(.+))?$/i);
  if(head){cur={heading:line.toUpperCase(),location:titleCase(head[2]),time:(head[3]||'DAY').toUpperCase(),beats:[]};scenes.push(cur);continue;}
  if(!cur){cur={heading:'EXT. UNTITLED LOCATION - DAY',location:'Untitled Location',time:'DAY',beats:[]};scenes.push(cur);}
  const dlg=line.match(/^([A-Z][A-Z .'-]{1,30}):\s*(.+)$/);
  if(dlg)cur.beats.push({type:'dialogue',character:titleCase(dlg[1]),text:dlg[2].replace(/^["“]|["”]$/g,'')});
  else{
   // split action paragraph into sentences = beats
   const parts=line.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[line];
   for(const p of parts){const t=p.trim();if(t)cur.beats.push({type:'action',text:t});}
  }
 }
 return scenes.filter(s=>s.beats.length);
}
function charactersIn(scenes,provided){
 const map=new Map();
 for(const c of (provided||[])){if(c&&c.name)map.set(c.name.toLowerCase(),{name:c.name,look:c.look||'',wardrobe:c.wardrobe||'',props:c.props||'',voice:c.voice||''});}
 for(const s of scenes)for(const b of s.beats){
  if(b.type==='dialogue'&&!map.has(b.character.toLowerCase()))
   map.set(b.character.toLowerCase(),{name:b.character,look:'consistent face from reference image in every shot',wardrobe:'same wardrobe throughout unless script changes it',props:'',voice:'natural, distinct voice, consistent across shots'});
  // named characters mentioned in action (Capitalised names)
  if(b.type==='action'){const names=b.text.match(/\b[A-Z][a-z]{2,}\b/g)||[];for(const n of names){if(!/^(The|She|He|They|Then|Suddenly|Inside|Outside|Morning|Night)$/.test(n)&&!map.has(n.toLowerCase()))map.set(n.toLowerCase(),{name:n,look:'consistent face from reference image in every shot',wardrobe:'same wardrobe throughout unless script changes it',props:'',voice:'natural, distinct voice'});}}
 }
 return [...map.values()];
}
function durationFor(beat){
 if(beat.type==='dialogue'){const words=beat.text.split(/\s+/).length;return Math.min(10,Math.max(3,Math.round(words/2.4)+2));}
 const words=beat.text.split(/\s+/).length;return Math.min(8,Math.max(3,Math.round(words/4)+2));
}
function breakdownScript(input){
 const title=(input&&input.title)||'Untitled Film';
 const scenes=parseScript(input&&input.script);
 const characters=charactersIn(scenes,input&&input.characters);
 const shots=[];let n=0;
 scenes.forEach((scene,si)=>{
  scene.beats.forEach((beat,bi)=>{
   n++;
   const cam=CAMERAS[(n-1)%CAMERAS.length];
   const present=characters.filter(c=>beat.type==='dialogue'?c.name===beat.character:new RegExp('\\b'+c.name+'\\b','i').test(beat.text));
   const locks=present.map(c=>[c.name+': '+c.look,c.wardrobe?'wardrobe — '+c.wardrobe:'',c.props?'props — '+c.props:''].filter(Boolean).join('; '));
   const dur=durationFor(beat);
   const action=beat.type==='dialogue'
     ? beat.character+' delivers the line with ' + moodFor(beat.text) + ': "'+beat.text+'"'
     : beat.text;
   const prompt=[
     'Photorealistic live-action film still in motion, 16:9, '+dur+' seconds.',
     scene.heading+'. '+action,
     'Camera: '+cam.shot+', '+cam.lens+' lens, '+cam.move+'.',
     'Lighting: '+lightingFor(scene.heading+' '+beat.text)+'.',
     'Mood: '+moodFor(beat.text)+'.',
     locks.length?'Continuity locks — '+locks.join(' | ')+'.':'Continuity: same location dressing, props and wardrobe as previous shot.',
     beat.type==='dialogue'?'Dialogue in English, lip-synced, natural delivery, ambient sound under dialogue.':'No dialogue; natural ambient sound and subtle score.',
     'No subtitles, no on-screen text, no logos, no watermark, no face change, no extra fingers.'
   ].join(' ');
   shots.push({id:'shot-'+n,number:n,scene:si+1,location:scene.location,time:scene.time,
     type:beat.type,character:beat.character||'',action:beat.text,
     dialogue:beat.type==='dialogue'?beat.text:'',
     camera:cam.shot,lens:cam.lens,movement:cam.move,
     lighting:lightingFor(scene.heading+' '+beat.text),mood:moodFor(beat.text),
     durationSec:dur,continuity:locks,prompt,status:'todo'});
  });
 });
 const totalSec=shots.reduce((a,s)=>a+s.durationSec,0);
 return {id:slug(title)+'-'+Date.now().toString(36),title,logline:(input&&input.logline)||'',
   createdAt:new Date().toISOString(),scenes:scenes.map(s=>({heading:s.heading,location:s.location,time:s.time,beats:s.beats.length})),
   characters,shots,totalSec,
   schedule:schedule(shots),budget:estimateBudget(shots,characters),callSheet:callSheet(title,shots,characters)};
}
function schedule(shots){
 // AI generation schedule: 12 shots per generation day incl. review
 const days=[];const perDay=12;
 for(let i=0;i<shots.length;i+=perDay){
  const batch=shots.slice(i,i+perDay);
  days.push({day:days.length+1,shots:batch.map(s=>s.number),
    locations:[...new Set(batch.map(s=>s.location))],
    screenSec:batch.reduce((a,s)=>a+s.durationSec,0),
    plan:'Generate '+batch.length+' shots, review faces/continuity, re-roll failures, approve selects'});
 }
 return {generationDays:days.length||0,days,note:'Assumes 12 approved shots per generation day including re-rolls and continuity review.'};
}
function estimateBudget(shots,characters){
 const rate=1550; // NGN per USD planning rate, labelled estimate
 const genPerShot=0.60; // USD per generated clip attempt
 const attempts=3; // avg re-rolls
 const items=[
  {item:'Video generation ('+shots.length+' shots × '+attempts+' attempts)',usd:+(shots.length*genPerShot*attempts).toFixed(2)},
  {item:'Character reference sheets ('+characters.length+' characters)',usd:+(characters.length*2).toFixed(2)},
  {item:'Voice / sound design',usd:25},
  {item:'Edit, grade, subtitles',usd:40},
  {item:'Contingency 15%',usd:0}];
 const sub=items.reduce((a,i)=>a+i.usd,0);items[items.length-1].usd=+(sub*0.15).toFixed(2);
 const totalUsd=+(items.reduce((a,i)=>a+i.usd,0)).toFixed(2);
 return {items,totalUsd,totalNgn:Math.round(totalUsd*rate),rateNgnPerUsd:rate,
   note:'Estimate only. Generation priced per attempt; planning rate ₦'+rate.toLocaleString()+'/$1. Edit figures before committing money.'};
}
function callSheet(title,shots,characters){
 const locations=[...new Set(shots.map(s=>s.location))];
 return {production:title,format:'AI-generated short film, 16:9',
  cast:characters.map(c=>({name:c.name,wardrobe:c.wardrobe,props:c.props})),
  locations,shots:shots.length,screenSec:shots.reduce((a,s)=>a+s.durationSec,0),
  checklist:['Character reference images locked','Wardrobe/props continuity checked per shot','Generate in shot order','Review faces, hands, text artefacts','Approve selects before edit','Dialogue lip-sync check','Subtitles added in edit, never burned into generation','Export master + prompt pack backup']};
}
function exportPack(project){
 const L=[];
 L.push('# '+project.title+' — Prompt Pack','');
 if(project.logline)L.push('> '+project.logline,'');
 L.push('Runtime: '+project.totalSec+'s · Shots: '+project.shots.length+' · Scenes: '+project.scenes.length,'');
 L.push('## Character Bible','');
 for(const c of project.characters)L.push('- **'+c.name+'** — '+c.look+'; wardrobe: '+c.wardrobe+(c.props?'; props: '+c.props:'')+'; voice: '+c.voice);
 L.push('','## Shots','');
 for(const s of project.shots){
  L.push('### Shot '+s.number+' — '+s.location+' ('+s.time+') · '+s.durationSec+'s · '+s.status);
  L.push('- Camera: '+s.camera+', '+s.lens+', '+s.movement);
  L.push('- Lighting: '+s.lighting);
  if(s.dialogue)L.push('- Dialogue ('+s.character+'): "'+s.dialogue+'"');
  else L.push('- Action: '+s.action);
  if(s.continuity.length)L.push('- Continuity: '+s.continuity.join(' | '));
  L.push('','```text',s.prompt,'```','');
 }
 L.push('## Schedule','');
 for(const d of project.schedule.days)L.push('- Day '+d.day+': shots '+d.shots.join(', ')+' — '+d.plan);
 L.push('','## Budget (estimate)','');
 for(const i of project.budget.items)L.push('- '+i.item+': $'+i.usd.toFixed(2));
 L.push('- **Total: $'+project.budget.totalUsd.toFixed(2)+' ≈ ₦'+project.budget.totalNgn.toLocaleString()+'**');
 L.push('','## Call Sheet Checklist','');
 for(const c of project.callSheet.checklist)L.push('- [ ] '+c);
 return L.join('\n');
}
const SAMPLE={
 title:'Eight Minutes — Sample Breakdown',
 logline:'A man gets one phone call that gives him eight minutes to change everything.',
 script:[
  'EXT. LAGOS STREET - NIGHT',
  'Rain hammers the awning of a closed pharmacy. Jonah stares at his ringing phone.',
  'JONAH: Eight minutes? Who is this?',
  'A taxi splashes past. Jonah runs through the rain toward the hospital gate.',
  'INT. HOSPITAL CORRIDOR - NIGHT',
  'Fluorescent lights flicker. Emma waits by the cooler, holding a child\'s drawing of the sun.',
  'EMMA: You came. She has been asking for you.',
  'Jonah kneels. Emma hands him the drawing. His hands shake.',
  'JONAH: Then we do not waste one second.',
  'EXT. HOSPITAL ENTRANCE - DAWN',
  'Golden light breaks over the city. Jonah and Emma walk out together, holding hands.'
 ].join('\n'),
 characters:[
  {name:'Jonah',look:'consistent face from reference image, short black hair, tired eyes',wardrobe:'wet navy jacket, white shirt',props:'phone, child\'s sun drawing',voice:'low, urgent'},
  {name:'Emma',look:'consistent face from reference image, braided hair',wardrobe:'yellow dress, denim jacket',props:'sun drawing, small backpack',voice:'soft, brave'}]};
return {parseScript,breakdownScript,estimateBudget,schedule,callSheet,exportPack,lightingFor,moodFor,slug,SAMPLE};
});
