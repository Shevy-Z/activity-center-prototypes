(() => {
'use strict';
const $=s=>document.querySelector(s);
const key='activity-coupon-access-v001';
const phases=[['claim','领券'],['view','看券'],['use','用券']];
const grades=[['none','无级别'],['phone','号码级'],['bound','绑车级'],['verified','认证级']];
const properties=[['person','选人'],['vehicle','选车'],['both','选人+车']];
const initial=()=>({schemaVersion:2,phase:'claim',levels:['none'],levelProperties:{none:'vehicle'},nodes:[],confirmed:false});
function allowedProperties(phase,level){
 if(level==='phone')return ['person'];
 if(level==='none')return ['vehicle'];
 return phase==='claim'?['person','vehicle','both']:['both'];
}
function normalize(value){
 const raw=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 const phase=phases.some(p=>p[0]===raw.phase)?raw.phase:'claim';
 // Preserve the old single-level draft/confirmed configuration as one selected level.
 const selected=Array.isArray(raw.levels)?raw.levels:grades.some(g=>g[0]===raw.level)?[raw.level]:['none'];
 const selectedLevels=grades.map(g=>g[0]).filter(g=>selected.includes(g)&&!(phase==='view'&&g==='none'));
 const map=raw.levelProperties&&typeof raw.levelProperties==='object'?raw.levelProperties:{};
 const levelProperties={};
 grades.forEach(([grade])=>{
  const allowed=allowedProperties(phase,grade),old=map[grade]??(raw.level===grade?raw.property:undefined);
  levelProperties[grade]=allowed.includes(old)?old:allowed[0];
 });
 const nodes=Array.isArray(raw.nodes)?[...new Set(raw.nodes.filter(n=>['enter','before'].includes(n)))]:[];
 return {schemaVersion:2,phase,levels:selectedLevels,levelProperties,nodes,confirmed:raw.confirmed===true&&nodes.length>0&&selectedLevels.length>0};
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
function ruleText(grade){
 return grade==='phone'?'号码级仅可选择“选人”。':grade==='none'?'无级别仅可选择“选车”。':state.phase==='claim'?'领券阶段可选择“选人”“选车”或“选人+车”。':'看券、用券阶段仅可选择“选人+车”。';
}
function renderProperties(){
 const host=$('#properties');host.replaceChildren();
 if(!state.levels.length){const empty=document.createElement('p');empty.className='empty-config';empty.textContent='请先勾选准入等级，再分别配置活动属性。';host.append(empty);return}
 grades.filter(([grade])=>state.levels.includes(grade)).forEach(([grade,title])=>{
  const section=document.createElement('section'),heading=document.createElement('h3'),group=document.createElement('div'),hint=document.createElement('p');
  section.className='level-property';section.dataset.level=grade;
  heading.id='property-heading-'+grade;heading.textContent=title;
  group.className='radio-group';group.setAttribute('role','group');group.setAttribute('aria-labelledby',heading.id);
  group.append(...choiceItems('property-'+grade,properties,state.levelProperties[grade],allowedProperties(state.phase,grade)));
  hint.className='help';hint.textContent=ruleText(grade);
  section.append(heading,group,hint);host.append(section);
 });
}
function render(){
 $('#phases').replaceChildren(...choiceItems('phase',phases,state.phase,phases.map(p=>p[0])));
 $('#levels').replaceChildren(...choiceItems('level',grades,state.levels,grades.map(p=>p[0]).filter(v=>!(state.phase==='view'&&v==='none')),true));
 renderProperties();
 $('#level-help').textContent=state.phase==='view'?'支持多选；看券（查券）阶段不支持“无级别”，切换至此阶段会取消其勾选。':'支持多选；勾选后可分别配置各准入等级的活动属性。';
 $('#property-help').textContent='每个等级独立配置；取消勾选某等级不会影响其他等级的设置。';
 document.querySelectorAll('[name=checkNode]').forEach(el=>{el.checked=state.nodes.includes(el.value);el.disabled=state.confirmed});
 $('#status').textContent=state.confirmed?'已确认 · 不可修改':saved&&!saved.confirmed?'草稿':'编辑中';
 $('#status').classList.toggle('confirmed',state.confirmed);
 document.querySelectorAll('[data-action=draft],[data-action=confirm]').forEach(el=>el.hidden=state.confirmed);
 $('#new-config').hidden=!state.confirmed;
 $('[data-action=cancel]').hidden=state.confirmed;
}
document.addEventListener('change',e=>{
 if(state.confirmed)return;
 const {name,value,checked}=e.target;
 const grade=name?.startsWith('property-')?name.slice('property-'.length):null;
 if(!['phase','level','checkNode'].includes(name)&&!grades.some(g=>g[0]===grade))return;
 if(name==='phase')state.phase=value;
 if(name==='level')state.levels=checked?[...state.levels,value]:state.levels.filter(g=>g!==value);
 if(grade&&state.levels.includes(grade))state.levelProperties[grade]=value;
 if(name==='checkNode')state.nodes=checked?[...state.nodes,value]:state.nodes.filter(n=>n!==value);
 state=normalize(state);render();
 [...document.getElementsByName(name)].find(input=>input.value===value&&!input.disabled)?.focus({preventScroll:true});
});
function validate(){
 if(!state.levels.length){toast('请至少选择一个准入等级。',true);$('#levels input:not(:disabled)').focus();return false}
 if(!state.nodes.length){toast('请至少选择一个校验节点。',true);$('[name=checkNode]').focus();return false}
 return true;
}
function label(items,value){return items.find(p=>p[0]===value)?.[1]||value}
function showSummary(mode){
 if(window.BasicInfo?.active()){window.BasicInfo.showSummary();return}
 if(!validate())return;
 const preview=mode==='next';
 $('#dialog-title').textContent=preview?'下一步 · 配置核对':'确认准入配置';
 $('#dialog-copy').textContent=state.confirmed?'当前准入配置已确认，以下为只读内容。':preview?'请逐一核对各准入等级及对应活动属性。':'请逐一核对各准入等级的活动属性；确认后触发阶段、已选等级、校验节点和各等级的活动属性不可修改。';
 $('#summary').replaceChildren();
 const rows=[['触发阶段',label(phases,state.phase)],['准入等级',state.levels.map(g=>label(grades,g)).join('、')],['校验节点',state.nodes.map(v=>v==='enter'?'进入活动':'领券前').join('、')],...state.levels.map(g=>[label(grades,g)+' · 活动属性',label(properties,state.levelProperties[g])]),['用户标识','VIN']];
 rows.forEach(([k,v])=>{
 const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('#summary').append(dt,dd);
 });
 $('#dialog-confirm').hidden=state.confirmed;$('#dialog-back').textContent=state.confirmed?'关闭':'返回修改';$('#confirm-dialog').showModal();
}
function confirm(){
 const previous=state.confirmed;state.confirmed=true;
 if(!persist()){state.confirmed=previous;return false}
 render();return true;
}
document.querySelectorAll('[data-action=draft]').forEach(el=>el.addEventListener('click',()=>{if(window.BasicInfo?.active()){window.BasicInfo.saveDraft();return}if(persist()){render();toast('草稿已保存，可继续修改。')}}));
document.querySelectorAll('[data-action=confirm]').forEach(el=>el.addEventListener('click',()=>showSummary('confirm')));
$('#access-form').addEventListener('submit',e=>{e.preventDefault();showSummary('next')});
$('#dialog-confirm').addEventListener('click',()=>{if(confirm()){$('#confirm-dialog').close();toast('配置已确认，准入配置不可修改。')}});
$('#dialog-back').addEventListener('click',()=>$('#confirm-dialog').close());
$('.close').addEventListener('click',()=>$('#confirm-dialog').close());
$('[data-action=cancel]').addEventListener('click',()=>{state=normalize(saved||initial());render();toast(saved?'已恢复最近保存的配置。':'已取消未保存的修改。')});
function reset(){state=normalize(initial());saved=null;try{localStorage.removeItem(key)}catch{storageAvailable=false}render()}
$('#new-config').addEventListener('click',()=>{reset();toast('已新建配置，可重新编辑。')});
render();
window.ActivityAdmission={validate,save:persist,getState:()=>structuredClone(state),confirm,reset,toast};
if(!storageAvailable)toast('浏览器存储不可用，当前配置仅在本次页面内保留。',true);
})();

