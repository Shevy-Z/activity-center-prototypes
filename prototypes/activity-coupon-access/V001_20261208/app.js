(() => {
'use strict';
const $=s=>document.querySelector(s);
const key='activity-coupon-access-v001';
const phases=[['claim','领券'],['view','看券'],['use','用券']];
const levels=[['none','无级别'],['phone','号码级'],['bound','绑车级'],['verified','认证级']];
const properties=[['person','选人'],['vehicle','选车'],['both','选人+车']];
const initial=()=>({phase:'claim',level:'none',property:'vehicle',nodes:[],confirmed:false});
function allowedProperties(phase,level){
 if(level==='phone')return ['person'];
 if(level==='none')return ['vehicle'];
 return phase==='claim'?['person','vehicle','both']:['both'];
}
function normalize(value){
 const s={...initial(),...value};
 if(!phases.some(p=>p[0]===s.phase))s.phase='claim';
 if(!levels.some(p=>p[0]===s.level)||s.phase==='view'&&s.level==='none')s.level='phone';
 const allowed=allowedProperties(s.phase,s.level);
 if(!allowed.includes(s.property))s.property=allowed[0];
 s.nodes=Array.isArray(s.nodes)?[...new Set(s.nodes.filter(n=>['enter','before'].includes(n)))]:[];
 s.confirmed=s.confirmed===true&&s.nodes.length>0;
 return s;
}
let storageAvailable=true;
function read(){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{storageAvailable=false;return null}}
let saved=read(),state=normalize(saved||initial()),timer;
function persist(){try{localStorage.setItem(key,JSON.stringify(state));saved=structuredClone(state);return true}catch{storageAvailable=false;toast('浏览器存储不可用，当前配置仅在本次页面内保留。',true);return false}}
function toast(message,error=false){clearTimeout(timer);$('#toast').textContent=message;$('#toast').classList.toggle('error',error);$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3500)}
function options(target,name,items,selected,allowed){
 $(target).replaceChildren(...items.map(([value,text])=>{
 const label=document.createElement('label'),input=document.createElement('input');
 input.type='radio';input.name=name;input.value=value;input.checked=selected===value;input.disabled=state.confirmed||!allowed.includes(value);
 label.append(input,document.createTextNode(text));return label;
 }));
}
function render(){
 options('#phases','phase',phases,state.phase,phases.map(p=>p[0]));
 options('#levels','level',levels,state.level,levels.map(p=>p[0]).filter(v=>!(state.phase==='view'&&v==='none')));
 const allowed=allowedProperties(state.phase,state.level);
 options('#properties','property',properties,state.property,allowed);
 $('#level-help').textContent=state.phase==='view'?'看券（查券）阶段不支持“无级别”，仅可选择号码级、绑车级、认证级。':'当前阶段支持无级别、号码级、绑车级、认证级。';
 $('#property-help').textContent=allowed.length===3?'领券阶段的绑车级、认证级可选择全部活动属性。':state.level==='phone'?'号码级仅可选择“选人”。':state.level==='none'?'无级别仅可选择“选车”。':'看券、用券阶段的绑车级、认证级仅可选择“选人+车”。';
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
 if(!['phase','level','property','checkNode'].includes(name))return;
 if(['phase','level','property'].includes(name))state[name]=value;
 if(name==='checkNode')state.nodes=checked?[...state.nodes,value]:state.nodes.filter(n=>n!==value);
 state=normalize(state);render();
});
function validate(){
 if(!state.nodes.length){toast('请至少选择一个校验节点。',true);$('[name=checkNode]').focus();return false}
 return true;
}
function label(items,value){return items.find(p=>p[0]===value)?.[1]||value}
function showSummary(mode){
 if(window.BasicInfo?.active()){window.BasicInfo.showSummary();return}
 if(!validate())return;
 const preview=mode==='next';
 $('#dialog-title').textContent=preview?'下一步 · 配置核对':'确认准入配置';
 $('#dialog-copy').textContent=state.confirmed?'当前准入配置已确认，以下为只读内容。':preview?'已完成活动对象配置。此原型展示准入联动，可在此核对并确认配置。':'请核对以下配置，确认后触发阶段、准入等级、校验节点和活动属性不可修改。';
 $('#summary').replaceChildren();
 [['触发阶段',label(phases,state.phase)],['准入等级',label(levels,state.level)],['校验节点',state.nodes.map(v=>v==='enter'?'进入活动':'领券前').join('、')],['活动属性',label(properties,state.property)],['用户标识','VIN']].forEach(([k,v])=>{
 const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('#summary').append(dt,dd);
 });
 $('#dialog-confirm').hidden=state.confirmed;$('#dialog-back').textContent=state.confirmed?'关闭':'返回修改';$('#confirm-dialog').showModal();
}
document.querySelectorAll('[data-action=draft]').forEach(el=>el.addEventListener('click',()=>{if(window.BasicInfo?.active()){window.BasicInfo.saveDraft();return}if(persist()){render();toast('草稿已保存，可继续修改。')}}));
document.querySelectorAll('[data-action=confirm]').forEach(el=>el.addEventListener('click',()=>showSummary('confirm')));
$('#access-form').addEventListener('submit',e=>{e.preventDefault();showSummary('next')});
$('#dialog-confirm').addEventListener('click',()=>{state.confirmed=true;const ok=persist();render();$('#confirm-dialog').close();if(ok)toast('配置已确认，准入配置不可修改。')});
$('#dialog-back').addEventListener('click',()=>$('#confirm-dialog').close());
$('.close').addEventListener('click',()=>$('#confirm-dialog').close());
$('[data-action=cancel]').addEventListener('click',()=>{state=normalize(saved||initial());render();toast(saved?'已恢复最近保存的配置。':'已取消未保存的修改。')});
$('#new-config').addEventListener('click',()=>{state=initial();saved=null;try{localStorage.removeItem(key)}catch{storageAvailable=false}render();toast('已新建配置，可重新编辑。')});
render();
window.ActivityAdmission={validate,save:persist,getState:()=>structuredClone(state),confirm:()=>{state.confirmed=true;persist();render()},reset:()=>{state=initial();saved=null;try{localStorage.removeItem(key)}catch{}render()},toast};
if(!storageAvailable)toast('浏览器存储不可用，当前配置仅在本次页面内保留。',true);
})();

