(() => {
'use strict';
const $=s=>document.querySelector(s);
const key='activity-coupon-access-v001'+window.ActivityRecords.scope;
const phases=[['claim','领券'],['view','看券'],['use','用券']];
const grades=[['phone','号码级'],['bound','绑车级'],['verified','认证级']];
const properties=[['person','选人（ONEID）'],['vehicle','选车(VIN)'],['both','选人+车(ONEID+VIN)']];
const initial=()=>({schemaVersion:4,phases:phases.map(([phase])=>phase),stageConfigs:Object.fromEntries(phases.map(([phase])=>[phase,{levels:[],levelProperties:{}}])),nodes:[],audienceConfigs:{},confirmedAudienceScope:'',confirmed:false,suppressedClaim:false});
function coverage(grade){const index=grades.findIndex(g=>g[0]===grade);return index<0?[]:grades.slice(index).map(g=>g[0])}
function claimHidden(){return ['push','behavior'].includes(window.BasicInfo?.getTrigger?.())}
function allowedProperties(phase,level){
 if(level==='phone')return ['person'];
 if(phase==='claim')return ['vehicle','both'];
 return ['both'];
}
function defaultProperty(phase,grade){return grade==='phone'?'person':phase==='claim'&&grade==='bound'?'vehicle':'both'}
function normalize(value){
 const raw=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 const legacyPhase=phases.some(p=>p[0]===raw.phase)?raw.phase:'claim';
 const selected=Array.isArray(raw.phases)?raw.phases:[legacyPhase];
 const chosen=phases.map(p=>p[0]).filter(p=>selected.includes(p)),stageConfigs={};
 let needsReview=false;
 phases.forEach(([phase])=>{
  // Migrate the former global configuration only into its original phase.
  const legacy=!Array.isArray(raw.phases)&&phase===legacyPhase;
  const entry=raw.stageConfigs?.[phase]||(legacy?raw:{});
  const inputLevels=Array.isArray(entry.levels)?entry.levels:entry.level?[entry.level]:[];
  const minimum=grades.find(([grade])=>inputLevels.includes(grade))?.[0];
  const levels=coverage(minimum);
  if(chosen.includes(phase)&&raw.schemaVersion!==4&&(inputLevels.includes('none')||inputLevels.length>1||JSON.stringify(inputLevels)!==JSON.stringify(levels)))needsReview=true;
  const map=entry.levelProperties&&typeof entry.levelProperties==='object'?entry.levelProperties:{},levelProperties={};
  grades.forEach(([grade])=>{
   const allowed=allowedProperties(phase,grade),old=map[grade]??(entry.level===grade?entry.property:undefined);
   if(old!==undefined&&!allowed.includes(old)&&chosen.includes(phase)&&grade===minimum)needsReview=true;
   levelProperties[grade]=allowed.includes(old)?old:defaultProperty(phase,grade);
  });
  stageConfigs[phase]={levels,levelProperties};
 });
 const nodes=Array.isArray(raw.nodes)?[...new Set(raw.nodes.filter(n=>['enter','before'].includes(n)))]:[];
 return {schemaVersion:4,phases:chosen,stageConfigs,nodes,audienceConfigs:raw.audienceConfigs&&typeof raw.audienceConfigs==='object'&&!Array.isArray(raw.audienceConfigs)?structuredClone(raw.audienceConfigs):{},confirmedAudienceScope:typeof raw.confirmedAudienceScope==='string'?raw.confirmedAudienceScope:'',suppressedClaim:raw.suppressedClaim===true,confirmed:!needsReview&&raw.confirmed===true&&nodes.length>0&&chosen.length>0&&chosen.every(p=>stageConfigs[p].levels.length>0)};
}
let storageAvailable=true;
function read(){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{storageAvailable=false;return null}}
let saved=read(),state=normalize(saved||initial()),timer;
function persist(){try{localStorage.setItem(key,JSON.stringify(state));saved=structuredClone(state);return true}catch{storageAvailable=false;toast('浏览器存储不可用，当前配置仅在本次页面内保留。',true);return false}}
function toast(message,error=false){clearTimeout(timer);$('#toast').textContent=message;$('#toast').classList.toggle('error',error);$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3500)}
function choiceItems(name,items,selected,allowed,multiple=false){
 return items.map(([value,text])=>{
  const label=document.createElement('label'),input=document.createElement('input');
  input.type=multiple?'checkbox':'radio';input.name=name;input.value=value;
  input.checked=multiple?selected.includes(value):selected===value;input.disabled=state.confirmed||!allowed.includes(value);
  label.append(input,document.createTextNode(text));return label;
 });
}
function ruleText(phase,grade){
 if(grade==='phone')return '号码级统一配置为“选人（ONEID）”，同时适用于包含的绑车级、认证级。';
 if(phase==='claim')return '领券阶段“选人（ONEID）”置灰不可选，可选择“选车(VIN)”或“选人+车(ONEID+VIN)”，重新选择当前等级时默认“'+(grade==='bound'?'选车(VIN)':'选人+车(ONEID+VIN)')+'”。';
 return '看券、用券阶段的绑车级、认证级仅可选择“选人+车(ONEID+VIN)”，默认选中。';
}
function label(items,value){return items.find(p=>p[0]===value)?.[1]||value}
function empty(message){const p=document.createElement('p');p.className='empty-config';p.textContent=message;return p}
function renderStage(phase,title){
 const cfg=state.stageConfigs[phase],card=document.createElement('section');
 card.className='stage-config';card.dataset.phase=phase;card.setAttribute('aria-labelledby','stage-title-'+phase);
 const header=document.createElement('div'),heading=document.createElement('h3'),badge=document.createElement('span');
 header.className='stage-config-heading';heading.id='stage-title-'+phase;heading.textContent=title+'阶段';badge.textContent='独立配置';
 header.append(heading,badge);card.append(header);
 const gradeTitle=document.createElement('h4'),gradeGroup=document.createElement('div'),hint=document.createElement('p');
 gradeTitle.id='levels-label-'+phase;gradeTitle.className='stage-field-title';gradeTitle.textContent='准入等级';
 gradeGroup.id='levels-'+phase;gradeGroup.className='segmented level-options';gradeGroup.setAttribute('role','group');gradeGroup.setAttribute('aria-labelledby',gradeTitle.id);
 const base=cfg.levels[0];
 gradeGroup.append(...choiceItems('level-'+phase,grades,cfg.levels,base?[base]:grades.map(g=>g[0]),true));
 hint.className='help';hint.textContent='选择号码级自动包含绑车级、认证级；选择绑车级自动包含认证级。自动包含的等级不可单独取消，取消当前最低等级可重新选择。';
 card.append(gradeTitle,gradeGroup,hint);
 const propertyTitle=document.createElement('h4'),host=document.createElement('div');
 propertyTitle.className='stage-field-title';propertyTitle.textContent='各等级活动属性';propertyTitle.id='properties-label-'+phase;
 host.className='property-configs';host.id='properties-'+phase;host.setAttribute('role','group');host.setAttribute('aria-labelledby',propertyTitle.id);
 if(!cfg.levels.length)host.append(empty('请勾选本阶段的准入等级，再配置对应活动属性。'));
 grades.filter(([grade])=>grade===base).forEach(([grade,title])=>{
  const row=document.createElement('section'),gradeHeading=document.createElement('h5'),group=document.createElement('div'),note=document.createElement('p');
  row.className='level-property';row.dataset.level=grade;gradeHeading.id='property-heading-'+phase+'-'+grade;gradeHeading.textContent=title;
  if(cfg.levels.length>1){const included=document.createElement('span');included.className='grade-coverage';included.textContent=cfg.levels.map(g=>label(grades,g)).join('/');gradeHeading.append(included)}
  group.className='radio-group';group.setAttribute('role','group');group.setAttribute('aria-labelledby',gradeHeading.id);
  group.append(...choiceItems('property-'+phase+'-'+grade,properties,cfg.levelProperties[grade],allowedProperties(phase,grade)));
  note.className='help';note.textContent=ruleText(phase,grade);
  row.append(gradeHeading,group,note);host.append(row);
 });
 card.append(propertyTitle,host);return card;
}
function render(){
 const available=phases.filter(([phase])=>!(claimHidden()&&phase==='claim'));
 $('#phases').replaceChildren(...choiceItems('phase',available,state.phases,available.map(p=>p[0]),true));
 $('#phase-help').textContent=claimHidden()?'当前触发方式为后台统一推送或用户行为触发，仅配置看券、用券阶段，各阶段设置互不影响。':'支持多选；每个阶段分别配置准入等级和活动属性，各阶段设置互不影响。';
 const host=$('#stage-configs');host.replaceChildren();
 phases.filter(([phase])=>state.phases.includes(phase)).forEach(([phase,title])=>host.append(renderStage(phase,title)));
 if(!state.phases.length)host.append(empty('请先选择触发阶段，再分别配置各阶段的准入等级和活动属性。'));
 document.querySelectorAll('[name=checkNode]').forEach(el=>{el.checked=state.nodes.includes(el.value);el.disabled=state.confirmed});
 $('#status').textContent=state.confirmed?'已确认 · 不可修改':saved&&!saved.confirmed?'草稿':'编辑中';
 $('#status').classList.toggle('confirmed',state.confirmed);
 document.querySelectorAll('[data-action=draft],[data-action=confirm]').forEach(el=>el.hidden=state.confirmed);
 $('#new-config').hidden=!state.confirmed;$('[data-action=cancel]').hidden=state.confirmed;
 window.AudienceConfig?.render();
}
document.addEventListener('change',e=>{
 if(state.confirmed)return;
 const {name,value,checked}=e.target;
 const levelMatch=name?.match(/^level-(claim|view|use)$/),propertyMatch=name?.match(/^property-(claim|view|use)-(phone|bound|verified)$/);
 if(!['phase','checkNode'].includes(name)&&!levelMatch&&!propertyMatch)return;
 if(name==='phase')state.phases=checked?[...state.phases,value]:state.phases.filter(p=>p!==value);
 if(levelMatch&&state.phases.includes(levelMatch[1])){
  const cfg=state.stageConfigs[levelMatch[1]];cfg.levels=checked?coverage(value):[];
  if(checked)cfg.levelProperties[value]=defaultProperty(levelMatch[1],value);
 }
 if(propertyMatch&&state.phases.includes(propertyMatch[1])){
  const cfg=state.stageConfigs[propertyMatch[1]];if(cfg.levels.includes(propertyMatch[2]))cfg.levelProperties[propertyMatch[2]]=value;
 }
 if(name==='checkNode')state.nodes=checked?[...state.nodes,value]:state.nodes.filter(n=>n!==value);
 state=normalize(state);render();
 [...document.getElementsByName(name)].find(input=>input.value===value&&!input.disabled)?.focus({preventScroll:true});
});
function validate(){
 if(!state.phases.length){toast('请至少选择一个触发阶段。',true);$('#phases input:not(:disabled)').focus();return false}
 for(const phase of state.phases)if(!state.stageConfigs[phase].levels.length){
  toast('请至少选择一个'+label(phases,phase)+'阶段的准入等级。',true);$('#levels-'+phase+' input:not(:disabled)').focus();return false;
 }
 if(!state.nodes.length){toast('请至少选择一个校验节点。',true);$('[name=checkNode]').focus();return false}
 return true;
}
let nextAfterConfirm=false;
function showSummary(mode){
 if(window.ActivitySteps?.active()){window.ActivitySteps.confirm();return}
 nextAfterConfirm=mode==='next';
 if(window.BasicInfo?.active()){window.BasicInfo.showSummary();return}
 if(!validate())return;
 $('#dialog-title').textContent=mode==='next'?'下一步 · 配置核对':'确认准入配置';
 $('#dialog-copy').textContent=state.confirmed?'当前准入配置已确认，以下为只读内容。':'请逐阶段核对准入等级与对应活动属性；确认后所有已选阶段及其配置不可修改。';
 const rows=[['触发阶段',state.phases.map(p=>label(phases,p)).join('、')],['校验节点',state.nodes.map(v=>v==='enter'?'进入活动':'领券前').join('、')]];
 state.phases.forEach(phase=>{
  const cfg=state.stageConfigs[phase],title=label(phases,phase);
  rows.push([title+'阶段 · 准入等级',cfg.levels.map(g=>label(grades,g)).join('、')]);
  const grade=cfg.levels[0];
  rows.push([title+' · '+label(grades,grade),label(properties,cfg.levelProperties[grade])+'（适用：'+cfg.levels.map(g=>label(grades,g)).join('/')+'）']);
 });
 if(window.AudienceConfig)rows.push(...window.AudienceConfig.summaryRows());
 $('#summary').replaceChildren();
 rows.forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('#summary').append(dt,dd)});
 $('#dialog-confirm').hidden=state.confirmed;$('#dialog-back').textContent=state.confirmed?'关闭':'返回修改';$('#confirm-dialog').showModal();
}
function confirm(){
 const previous=state.confirmed,previousScope=state.confirmedAudienceScope;state.confirmed=true;state.confirmedAudienceScope=window.AudienceConfig?.scopeKey()||'';if(!persist()){state.confirmed=previous;state.confirmedAudienceScope=previousScope;return false}render();return true;
}
document.querySelectorAll('[data-action=draft]').forEach(el=>el.addEventListener('click',()=>{if(window.ActivitySteps?.active()){window.ActivitySteps.saveDraft();return}if(window.BasicInfo?.active()){window.BasicInfo.saveDraft();return}if(persist()){render();toast('草稿已保存，可继续修改。')}}));
document.querySelectorAll('[data-action=confirm]').forEach(el=>el.addEventListener('click',()=>showSummary('confirm')));
$('#access-form').addEventListener('submit',e=>{e.preventDefault();if(state.confirmed&&window.ActivitySteps?.canShare()){window.BasicInfo.setStep(4);return}showSummary('next')});
$('#dialog-confirm').addEventListener('click',()=>{if(confirm()){$('#confirm-dialog').close();toast('配置已确认，准入配置不可修改。');if(nextAfterConfirm&&window.ActivitySteps?.canShare())window.BasicInfo.setStep(4)}});
$('#dialog-back').addEventListener('click',()=>$('#confirm-dialog').close());$('.close').addEventListener('click',()=>$('#confirm-dialog').close());
$('[data-action=cancel]').addEventListener('click',()=>{window.AudienceConfig?.cancelPending();state=normalize(saved||initial());render();toast(saved?'已恢复最近保存的配置。':'已取消未保存的修改。')});
function syncEligibility(){
 if(claimHidden()&&state.phases.includes('claim')){state.phases=state.phases.filter(p=>p!=='claim');state.suppressedClaim=true;state.confirmed=false}
 else if(!claimHidden()&&state.suppressedClaim){state.phases.unshift('claim');state.suppressedClaim=false;state.confirmed=false}
 state=normalize(state);
}
function refreshEligibility(){syncEligibility();window.AudienceConfig?.refreshContext();render()}
function reset(){window.AudienceConfig?.cancelPending();state=normalize(initial());saved=null;try{localStorage.removeItem(key)}catch{storageAvailable=false}refreshEligibility()}
$('#new-config').addEventListener('click',()=>{reset();toast('已新建配置，可重新编辑。')});
render();window.ActivityAdmission={validate,save:persist,getState:()=>structuredClone(state),confirm,reset,toast,refreshEligibility,setAudience:(context,config)=>{if(state.confirmed)return false;state.audienceConfigs[context]=structuredClone(config);return true},invalidateConfirmation:()=>{state.confirmed=false;state.confirmedAudienceScope=''}};
if(!storageAvailable)toast('浏览器存储不可用，当前配置仅在本次页面内保留。',true);
})();

