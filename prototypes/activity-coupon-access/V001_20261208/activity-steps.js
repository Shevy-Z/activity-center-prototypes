(() => {
'use strict';
const $=s=>document.querySelector(s),A=window.ActivityAdmission,B=window.BasicInfo;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const coupons=[{id:'DEMO-CP001',name:'保养优惠券（演示）',models:['model1','model2'],stores:['store1','store2']},{id:'DEMO-CP002',name:'售后服务券（演示）',models:['model2','model3'],stores:['store2']},{id:'DEMO-CP003',name:'精品优惠券（演示）',models:['model1','model2','model3'],stores:['store1','store3']}];
const couponScenes={service:'保养服务（演示）',after:'售后服务（演示）',goods:'精品福利（演示）'};
 coupons.forEach((c,i)=>Object.assign(c,{brand:'nissan',channel:['store','both','mall'][i],scene:['service','after','goods'][i],status:'启用',product:'演示售后产品',verification:'券码核销',description:'原型演示卡券',expiry:'2026-12-09 ～ 2027-12-31',rule:'DEMO-RULE-'+(i+1)}));
 coupons.push(...coupons.map(c=>({...c,id:c.id.replace('CP','VCP'),brand:'venucia',name:'启辰'+c.name})));
 const stores={store1:'演示门店一',store2:'演示门店二',store3:'演示门店三'},models={model1:'演示车型一',model2:'演示车型二',model3:'演示车型三'};
const card=()=>({coupon:'',stores:[],models:[]});
const blank=()=>({coupon:{receive:'',storeMode:'',modelMode:'',stores:[],models:[],cards:[card()]},share:{shareTitle:'',shareDescription:'',wap:null,mini:null,seoTitle:'',seoKeywords:'',seoDescription:''}});
let drafts={},saved={},visibleStep=0,db,storageError=false;
const context=()=>{const c=B.getContext();return c.kind+'-'+c.prize};
function data(){return drafts[context()]||(drafts[context()]=blank())}
const ready=new Promise(resolve=>{try{const req=indexedDB.open('activity-coupon-extra-steps-v001',1);req.onupgradeneeded=()=>req.result.createObjectStore('drafts');req.onerror=()=>{storageError=true;resolve()};req.onsuccess=()=>{db=req.result;const r=db.transaction('drafts').objectStore('drafts').get('all');r.onerror=()=>{storageError=true;resolve()};r.onsuccess=()=>{drafts=r.result||{};saved=structuredClone(drafts);const catalog=db.transaction('drafts').objectStore('drafts').get('couponCatalog');catalog.onsuccess=()=>{if(Array.isArray(catalog.result))coupons.push(...catalog.result.filter(c=>c.custom&&['nissan','venucia'].includes(c.brand)&&!coupons.some(old=>old.id===c.id)));resolve()};catalog.onerror=()=>resolve()}}}catch{storageError=true;resolve()}});
const picker=document.createElement('dialog');picker.id='activity-step-picker';picker.className='extra-step-picker';document.body.append(picker);
const summary=document.createElement('dialog');summary.id='activity-step-summary';document.body.append(summary);
function active(){return (visibleStep===2&&!$('#coupon-panel').hidden)||(visibleStep===4&&!$('#share-panel').hidden)}
function canShare(){return !$('#share-step').hidden}
const input=(name,value,placeholder='',extra='')=>'<input class="text-input" name="'+name+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'" '+extra+'>';
const row=(label,body,required=false)=>'<div class="extra-step-row"><div class="extra-step-label">'+(required?'<i>*</i> ':'')+label+'：</div><div class="extra-step-body">'+body+'</div></div>';
const radios=(name,options,value,disabled=false)=>'<div class="radio-group">'+options.map(([v,t])=>'<label><input type="radio" name="'+name+'" value="'+v+'" '+(value===v?'checked ':'')+(disabled===true||(Array.isArray(disabled)&&disabled.includes(v))?'disabled':'')+'>'+t+'</label>').join('')+'</div>';
const buttons=()=>'<div class="bottom-actions"><button type="button" data-extra-draft>保存草稿</button><button type="submit">下一步</button><button type="button" data-extra-cancel>取消</button></div>';
const selectedNames=(dict,ids)=>ids.map(id=>dict[id]).filter(Boolean).join('、');
function selection(kind,ids,index){return '<div class="coupon-selector">'+input('selection-'+kind+'-'+index,ids.length?'已选择'+ids.length+'项':'','', 'readonly aria-label="'+(kind==='stores'?'门店':'车型')+'选择结果"')+'<button type="button" data-select-kind="'+kind+'" data-index="'+index+'">选择'+(kind==='stores'?'门店':'车型')+'</button></div><p class="choice-summary">'+esc(selectedNames(kind==='stores'?stores:models,ids))+'</p>'}
function modes(name,type,value){const place=type==='store'?'门店':'车型';const isStore=type==='store';return '<div class="value-modes">'+[['center','以卡券中心配置的为准','非必填，不填写则以卡券配置的为准'],['per','以活动为准，每张卡券单独设置'+place,isStore?'可在卡券已配置门店的基础上，进行增减':'可在卡券已配置车型的基础上，进行减少'],['unified','以活动为准，多张卡券统一设置'+place,isStore?'可在卡券已配置门店的基础上，进行增减':'取值为多张卡券已配置车型的交集，可在交集基础上进行减少']].map(([v,t,h])=>'<div><label><input type="radio" name="'+name+'" value="'+v+'" '+(value===v?'checked':'')+'>'+t+'</label><p class="help">'+h+'</p></div>').join('')+'</div>'}
const participating=()=>B.getTrigger()==='participate';
const policies=[['stackSome','与指定券叠加'],['excludeSome','与指定券互斥'],['stackAll','与全部券叠加'],['excludeAll','与全部券互斥'],['none','无']];
const executions=[['issueActivate','需要发券，也需激活'],['activate','只需激活，不需发券'],['draw','按照概率抽取'],['issue','只需要发券']];
const channels=[['store','店头'],['mall','商城'],['both','店头&商城']];
const periods=['每日','每周','每月','活动期间','每人'];
const mutexActivities=[
 {id:'DEMO-ACT001',name:'BIMC会员周活动（演示）'},
 {id:'DEMO-ACT002',name:'BIMC双月活动（演示）'}
];
const lockedHint='<p class="first-submit-note">ⓘ 首次提交后不可再修改</p>';

function couponIdRow(c,i){
 const name=coupons.find(item=>item.id===c.coupon)?.name;
 return row('关联卡券ID','<div class="coupon-selector">'+input('coupon-'+i,c.coupon,'','readonly aria-label="关联卡券ID '+(i+1)+'"')+
  '<button type="button" data-pick-coupon="'+i+'">选择卡券</button></div>'+(name?'<p class="coupon-note">'+esc(name)+'</p>':''),true);
}

function participationCard(c,i){
 const details=c.participation||={};
 const selected=coupons.find(item=>item.id===c.coupon);
 const quantity=(key,label,prefix='')=>'<div class="coupon-amount"><span>'+prefix+'</span>'+
  input(key+'-'+i,details[key],'','inputmode="numeric" aria-label="'+label+'"')+'<span>张</span></div>';
 const period='<select class="text-input" name="period-'+i+'" aria-label="发放限制周期"><option value=""></option>'+
  periods.map(t=>'<option '+(details.period===t?'selected':'')+'>'+t+'</option>').join('')+'</select>';
 return row('购买渠道',radios('channel-'+i,channels,selected?.channel,true))+
  row('卡券限领数量',quantity('claimLimit','卡券限领数量（第一项）'))+
  row('活动发放卡券数量',quantity('issueCount','活动发放卡券数量'),true)+
  row('卡券执行逻辑',radios('execution-'+i,executions,details.execution),true)+
  row('卡券限领数量',quantity('executionLimit','卡券限领数量（第二项）'))+
  row('发放限制','<div class="coupon-frequency">'+period+quantity('periodLimit','发放限制张数','限制')+'</div>')+
  row('门店','<button type="button" data-view-range="stores">查看门店</button>')+
  row('车系','<button type="button" data-view-range="models">查看车型</button>')+
  row('卡券补贴结算规则ID',input('rule-'+i,details.rule??selected?.rule));
}

function participationFields(d){
 const p=d.participation||={method:'',policy:'',specified:[],mutex:'',activities:[]};
 let html=row('活动卡券的领取方式',radios('receive',[['auto','自动领取'],['manual','手动领取']],'manual',['auto'])+
  '<div class="manual-method">'+radios('method',[['each','逐一领取'],['all','一键领取']],p.method)+'</div>',true);
 html+=row('卡券策略',radios('policy',policies,p.policy,p.locked)+lockedHint,true);
 if(['stackSome','excludeSome'].includes(p.policy)){
  html+=row('指定卡券',relationControl('specified','选择指定卡券',p));
 }
 return html;
}

function relationControl(key,label,p){
 return (p.locked?'':'<button type="button" data-relation="'+key+'">'+label+'</button>')+
  '<span class="relation-selection">'+esc(p[key].join('、')||'未选择')+'</span>';
}

function mutexFields(p){
 return row('是否互斥活动',radios('mutex',[['yes','是'],['no','否']],p.mutex,p.locked)+lockedHint,true)+
  (p.mutex==='yes'?row('互斥活动',relationControl('activities','选择互斥活动',p)):'')+
  '<button type="button" class="secondary" data-view-mutex>查看全部互斥活动</button>';
}

function showList(title,items){
 picker.innerHTML='<div class="dialog-heading"><h2>'+title+'</h2><button class="close" type="button" aria-label="关闭">×</button></div>'+
  '<ul class="coupon-range-list">'+items.map(text=>'<li>'+esc(text)+'</li>').join('')+'</ul>';
 picker.querySelector('.close').onclick=()=>picker.close();
 picker.showModal();
}

function bindParticipation(form,d){
 const p=d.participation;
 form.oninput=({target})=>{
  const [key,index]=target.name.split('-');
  if(index!==undefined)d.cards[index].participation[key]=target.value;
  else if(['method','policy','mutex'].includes(key))p[key]=target.value;
 };
 form.onchange=({target})=>{
  if(target.name==='policy'||target.name==='mutex')render();
 };
 form.querySelectorAll('[data-view-range]').forEach(button=>button.onclick=()=>{
  const c=d.cards[button.closest('[data-coupon-card]').dataset.couponCard];
  const coupon=coupons.find(item=>item.id===c.coupon);
  if(!coupon)return A.toast('请先选择卡券。',true);
  const kind=button.dataset.viewRange,dict=kind==='stores'?stores:models;
  showList(button.textContent,coupon[kind].map(id=>dict[id]));
 });
 form.querySelectorAll('[data-relation]').forEach(button=>button.onclick=()=>{
  const key=button.dataset.relation;
  if(key==='specified'&&!B.getContext().brand)return A.toast('请先选择品牌',true);
  const options=key==='specified'?coupons.filter(c=>c.brand===B.getContext().brand):mutexActivities;
  setupPicker(button.textContent,options,p[key],true,ids=>{p[key]=ids});
 });
 form.querySelector('[data-view-mutex]').onclick=()=>{
  const list=mutexActivities.filter(o=>p.mutex==='yes'&&p.activities.includes(o.id));
  showList('全部互斥活动',list.length?list.map(o=>o.id+' · '+o.name):['暂无互斥活动']);
 };
}

function validateParticipation(d){
 const p=d.participation;
 if(!p.method)return fail('请选择逐一领取或一键领取。','[name=method]');
 if(!p.policy)return fail('请选择卡券策略。','#coupon-form [name=policy]');
 for(const [i,c] of d.cards.entries()){
  if(!c.coupon)return fail('请选择第'+(i+1)+'项关联卡券。','[data-pick-coupon="'+i+'"]');
  const details=c.participation;
  for(const [key,label] of [['claimLimit','卡券限领数量'],['issueCount','活动发放卡券数量'],['executionLimit','卡券限领数量'],['periodLimit','发放限制张数']]){
   if((key==='issueCount'||details[key])&&!/^[1-9]\d*$/.test(details[key]))return fail(label+'请填写正整数。','[name="'+key+'-'+i+'"]');
  }
  if(!details.execution)return fail('请选择卡券执行逻辑。','[name="execution-'+i+'"]');
 }
 if(!p.mutex)return fail('请选择是否互斥活动。','[name=mutex]');
 return true;
}

async function confirmCoupon(){
 if(!validateCoupon())return;
 if(!participating())return saveDraft();
 const p=data().coupon.participation,previous=p.locked;
 p.locked=true;
 if(!await persist()){p.locked=previous;return}
 render();
 A.toast('关联卡券已提交，卡券策略及活动互斥设置已锁定。');
}

function standardFields(d){
 let html=row('活动卡券的领取方式',radios('receive',[['auto','自动领取'],['manual','手动领取']],d.receive),true);
 html+=row('活动门店取值',modes('storeMode','store',d.storeMode));if(d.storeMode==='unified')html+=row('统一活动门店',selection('stores',d.stores,-1));
 html+=row('活动车型取值',modes('modelMode','model',d.modelMode));if(d.modelMode==='unified')html+=row('统一活动车型',selection('models',d.models,-1));
 return html;
}
function standardCard(c,i,d){
 return (d.storeMode==='per'&&c.coupon?row('活动门店',selection('stores',c.stores,i)):'')+(d.modelMode==='per'&&c.coupon?row('活动车型',selection('models',c.models,i)):'');
}
function renderCoupon(){
 const d=data().coupon,brand=B.getContext().brand;
 if(brand&&d.cards.some(c=>c.coupon&&coupons.find(x=>x.id===c.coupon)?.brand!==brand)){
  d.cards=d.cards.map(c=>c.coupon&&coupons.find(x=>x.id===c.coupon)?.brand!==brand?card():c);
  if(d.participation)d.participation.specified=[];
  d.stores=[];d.models=[];A.toast('品牌已变更，请重新选择对应品牌的卡券。')
 }
 const manual=participating();
 let html=manual?participationFields(d):standardFields(d);
 html+=d.cards.map((c,i)=>{
  const remove=i?'<div class="coupon-controls"><button type="button" data-remove-coupon="'+i+'">移除此配置</button></div>':'';
  return '<section class="coupon-card" data-coupon-card="'+i+'">'+remove+couponIdRow(c,i)+
   (manual?participationCard(c,i):standardCard(c,i,d))+'</section>';
 }).join('');
 html+='<button class="add-coupon" type="button" data-add-coupon>＋ 添加卡券配置</button>';
 if(manual)html+=mutexFields(d.participation);
 html+=buttons();
 if(!manual)html+='<p class="local-note">交互原型 · 卡券、门店与车型候选项为演示数据</p>';
 $('#coupon-panel').innerHTML='<form id="coupon-form" class="extra-step-form'+(manual?' participation-form':'')+'" novalidate>'+html+'</form>';
 const form=$('#coupon-form');
 $('[data-add-coupon]').onclick=()=>{d.cards.push(card());render()};$('#coupon-panel').querySelectorAll('[data-remove-coupon]').forEach(b=>b.onclick=()=>{d.cards.splice(Number(b.dataset.removeCoupon),1);pruneModels();render()});
 $('#coupon-panel').querySelectorAll('[data-pick-coupon]').forEach(b=>b.onclick=()=>pickCoupon(Number(b.dataset.pickCoupon)));
 $('#coupon-panel').querySelectorAll('[data-select-kind]').forEach(b=>b.onclick=()=>pickValues(b.dataset.selectKind,Number(b.dataset.index)));
 if(manual)bindParticipation(form,d);
 else{
  form.oninput=e=>{if(['receive','storeMode','modelMode'].includes(e.target.name))d[e.target.name]=e.target.value};
  form.onchange=e=>{if(['storeMode','modelMode'].includes(e.target.name))render()};
 }
 form.onsubmit=async e=>{e.preventDefault();if(validateCoupon()&&await persist()){B.setStep(3);A.toast('关联卡券已保存，进入活动对象配置。')}};
}
function upload(key,badge){const img=data().share[key];return '<div class="share-upload"><label class="cover-upload"><span class="cover-badge">'+badge+'</span>'+(img?'<img src="'+esc(img.data)+'" alt="'+badge+'分享图标预览">':'<span class="upload-plus" aria-hidden="true">＋</span>')+'<input type="file" name="'+key+'" accept="image/jpeg,image/png,image/gif" aria-label="上传'+badge+'分享图标"></label><p class="help">1:1<br>点击图片区域，选择需要上传的图片，<br>图片文件大小不超过2M，支持图片格式：JPG/PNG/GIF'+(img?'<br>'+esc(img.name):'')+'</p></div>'}
function renderShare(){const d=data().share;let html=row('分享标题',input('shareTitle',d.shareTitle,'请输入分享标题'),true)+row('分享描述',input('shareDescription',d.shareDescription,'请输入分享描述'),true);
 html+=row('分享图标','<div class="share-upload-stack">'+upload('wap','WAP/APP')+upload('mini','小程序')+'</div>');
 html+=row('SEO标题',input('seoTitle',d.seoTitle,'请输入标题'))+row('SEO关键词',input('seoKeywords',d.seoKeywords,'请输入关键词')+'<p class="help">多个关键字使用英文逗号分隔</p>')+row('SEO描述',input('seoDescription',d.seoDescription,'请输入描述'))+buttons()+'<p class="local-note">交互原型 · 草稿与图片仅保存在当前浏览器</p>';
 $('#share-panel').innerHTML='<form id="share-form" class="extra-step-form" novalidate>'+html+'</form>';
 $('#share-form').oninput=e=>{if(e.target.type!=='file'&&e.target.name in d)d[e.target.name]=e.target.value};
 $('#share-form').onchange=e=>{const el=e.target;if(el.type!=='file')return;const file=el.files[0];if(!file)return;if(file.size>2*1024*1024||!['image/jpeg','image/png','image/gif'].includes(file.type)){A.toast('请上传不超过2M的JPG/PNG/GIF图片。',true);el.value='';return}const key=el.name,reader=new FileReader();reader.onload=()=>{d[key]={name:file.name,data:reader.result};if(active()&&visibleStep===4&&data().share===d)render()};reader.onerror=()=>A.toast('图片读取失败，请重试。',true);reader.readAsDataURL(file)};
 $('#share-form').onsubmit=e=>{e.preventDefault();confirm()};
}
function render(){if(!active())return;if(visibleStep===2)renderCoupon();else renderShare();
 document.querySelectorAll('.actions [data-action]').forEach(el=>el.hidden=false);$('#status').textContent=saved[context()]?'草稿':'编辑中';$('#status').classList.remove('confirmed');
 const host=visibleStep===2?$('#coupon-panel'):$('#share-panel');host.querySelector('[data-extra-draft]').onclick=saveDraft;host.querySelector('[data-extra-cancel]').onclick=()=>{const k=context(),section=visibleStep===2?'coupon':'share';data()[section]=structuredClone(saved[k]?.[section]||blank()[section]);render();A.toast('已恢复最近保存的本步骤草稿。')};
 host.querySelectorAll('.extra-step-row').forEach(r=>r.querySelectorAll('input[type=text],input:not([type])').forEach(el=>{if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',r.querySelector('.extra-step-label')?.textContent.replace('*','').replace('：','').trim()||'配置字段')}));
}
function show(step){visibleStep=step;if(step===2&&B.getContext().prize==='renewal'){B.setStep(3);return}if(picker.open)picker.close();if(couponDialog.open)couponDialog.close();if(couponEditor.open)couponEditor.close();if(summary.open)summary.close();ready.then(()=>{if(active())render()})}
function fail(message,selector){A.toast(message,true);const el=$(selector);if(el){el.scrollIntoView({block:'center'});el.focus()}return false}
function validateCoupon(){if(!B.getContext().brand){A.toast('请先选择品牌',true);return false}const d=data().coupon;if(participating())return validateParticipation(d);if(!d.receive)return fail('请选择活动卡券的领取方式。','#coupon-form [name=receive]');for(let i=0;i<d.cards.length;i++)if(!d.cards[i].coupon)return fail('请选择第'+(i+1)+'项关联卡券。','[data-pick-coupon="'+i+'"]');return true}
function validateShare(){const d=data().share;if(!d.shareTitle.trim())return fail('请输入分享标题。','[name=shareTitle]');if(!d.shareDescription.trim())return fail('请输入分享描述。','[name=shareDescription]');return true}
async function persist(all=false){await ready;if(!db||storageError){A.toast('浏览器存储不可用，草稿未保存；当前填写内容仍保留。',true);return false}const snapshot=structuredClone(all?drafts:saved);if(!all){const k=context(),section=visibleStep===2?'coupon':'share';snapshot[k]||=blank();snapshot[k][section]=structuredClone(data()[section])}try{await new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put(snapshot,'all');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});saved=snapshot;return true}catch{A.toast('浏览器空间不足或存储失败，草稿未保存；当前填写内容仍保留。',true);return false}}
async function saveDraft(){if(await persist()){render();A.toast('本步骤草稿已保存。')}}
function confirm(){if(visibleStep===2)return confirmCoupon();if(!validateShare())return;const d=data().share;
 summary.innerHTML='<div class="dialog-heading"><h2>核对分享与SEO配置</h2><button class="close" type="button" aria-label="关闭">×</button></div><dl>'+[['分享标题',d.shareTitle],['分享描述',d.shareDescription],['分享图标',[d.wap?'WAP/APP':'',d.mini?'小程序':''].filter(Boolean).join('、')||'未上传'],['SEO标题',d.seoTitle||'未填写'],['SEO关键词',d.seoKeywords||'未填写'],['SEO描述',d.seoDescription||'未填写']].map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><div class="dialog-actions"><button class="secondary" type="button" data-back>返回修改</button><button type="button" data-confirm>确认保存</button></div>';
 summary.querySelector('.close').onclick=()=>summary.close();summary.querySelector('[data-back]').onclick=()=>summary.close();summary.querySelector('[data-confirm]').onclick=async()=>{if(await persist()){summary.close();render();A.toast('分享与SEO配置已保存。')}};summary.showModal();}
function setupPicker(title,options,selected,multiple,onOK){picker.innerHTML='<div class="dialog-heading"><h2>'+title+'</h2><button class="close" type="button" aria-label="关闭">×</button></div><p>以下为原型演示选项。</p>'+input('optionSearch','','输入ID或名称筛选','aria-label="筛选候选项"')+'<div class="extra-step-options">'+options.map(o=>'<label data-option-text="'+esc(o.id+' '+o.name)+'"><input type="'+(multiple?'checkbox':'radio')+'" name="extraPicker" value="'+esc(o.id)+'" '+(selected.includes(o.id)?'checked':'')+'><span>'+esc(o.name)+'<small>'+esc(o.id)+'</small></span></label>').join('')+'</div><div class="dialog-actions"><button type="button" class="secondary" data-cancel>取消</button><button type="button" data-ok>确定</button></div>';
 picker.querySelector('.close').onclick=()=>picker.close();picker.querySelector('[data-cancel]').onclick=()=>picker.close();picker.querySelector('[name=optionSearch]').oninput=e=>picker.querySelectorAll('[data-option-text]').forEach(el=>el.hidden=!el.dataset.optionText.toLowerCase().includes(e.target.value.toLowerCase()));picker.querySelector('[data-ok]').onclick=()=>{const selected=[...picker.querySelectorAll('[name=extraPicker]:checked')].map(el=>el.value);if(onOK(selected)!==false){picker.close();render()}};picker.showModal();}
function allowedModels(index){const d=data().coupon,selected=(index<0?d.cards:[d.cards[index]]).map(c=>coupons.find(x=>x.id===c.coupon)).filter(Boolean);if(!selected.length)return [];return selected.reduce((all,c)=>all.filter(m=>c.models.includes(m)),selected[0].models)}
function pruneModels(){const d=data().coupon;d.models=d.models.filter(m=>allowedModels(-1).includes(m));d.cards.forEach((c,i)=>c.models=c.models.filter(m=>allowedModels(i).includes(m)))}
function pickCoupon(index){if(!B.getContext().brand){A.toast('请先选择品牌',true);return}openCouponPicker(index)}

function pickValues(kind,index){const d=data().coupon,target=index<0?d:d.cards[index],dict=kind==='stores'?stores:models,allowed=kind==='stores'?Object.keys(stores):allowedModels(index);setupPicker('选择'+(kind==='stores'?'门店':'车型'),allowed.map(id=>({id,name:dict[id]})),target[kind],true,selected=>{target[kind]=selected})}

const couponDialog=document.createElement('dialog');couponDialog.id='coupon-selection-dialog';couponDialog.className='coupon-selection-dialog';couponDialog.setAttribute('aria-labelledby','coupon-selection-title');document.body.append(couponDialog);
const couponEditor=document.createElement('dialog');couponEditor.id='coupon-demo-editor';document.body.append(couponEditor);
function openCouponPicker(index){
 const d=data().coupon,brand=B.getContext().brand;let filters={scene:'',id:'',name:''},selectedId='',rows=[];
 const empty='<div class="coupon-empty"><svg viewBox="0 0 80 60" aria-hidden="true"><path d="M12 28 26 10h28l14 18v25H12Z M12 28h17l6 9h12l6-9h15" fill="#fafafa" stroke="#d9d9d9" stroke-width="1.5"/></svg><span>暂无数据</span></div>';
 couponDialog.innerHTML='<div class="coupon-dialog-heading"><h2 id="coupon-selection-title">选择卡券</h2><button class="close" type="button" aria-label="关闭">×</button></div><div class="coupon-dialog-body"><form id="coupon-search-form" class="coupon-search-form"><label class="coupon-scene-field"><span><i>*</i> 卡券业务场景：</span><select class="text-input" name="scene" aria-label="卡券业务场景"><option value="">请选择卡券业务场景</option>'+Object.entries(couponScenes).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select></label><label><span>卡券id：</span>'+input('id','','请输入卡券id','aria-label="卡券id"')+'</label><label><span>卡券名称：</span>'+input('name','','请输入卡券名称','aria-label="卡券名称"')+'</label><div class="coupon-search-actions"><button type="submit">⌕ 搜索</button><button type="reset" class="secondary">重置</button></div></form><div class="coupon-results-heading"><h3>卡券业务场景下全部卡券（<span id="coupon-result-count">0</span>）</h3><div class="coupon-result-actions"><button type="button" class="secondary" data-refresh disabled>↻ 刷新</button><button type="button" data-create>新增卡券</button><button type="button" class="secondary" data-copy>复制卡券</button></div></div><div class="table-scroll coupon-results-scroll"><table class="coupon-result-table"><thead><tr>'+['单选','卡券id','卡券名称','卡券状态','售后产品','核销方式','卡券描述','有效期','补贴结算规则ID'].map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody id="coupon-result-rows"><tr><td colspan="9">'+empty+'</td></tr></tbody></table></div><p class="coupon-catalog-note">'+(brand==='nissan'?'东风日产':'启辰')+' · 当前候选卡券与业务场景为原型演示数据</p></div><div class="coupon-dialog-footer"><button type="button" data-confirm>确认</button><button type="button" class="secondary" data-cancel>取消</button></div>';
 const form=couponDialog.querySelector('form');
 function apply(){
  rows=filters.scene?coupons.filter(c=>c.brand===brand&&c.scene===filters.scene&&c.id.toLowerCase().includes(filters.id.toLowerCase().trim())&&c.name.toLowerCase().includes(filters.name.toLowerCase().trim())):[];
  if(!rows.some(c=>c.id===selectedId))selectedId='';
  couponDialog.querySelector('#coupon-result-count').textContent=rows.length;couponDialog.querySelector('[data-refresh]').disabled=!filters.scene;
  couponDialog.querySelector('#coupon-result-rows').innerHTML=rows.length?rows.map(c=>'<tr data-coupon-id="'+esc(c.id)+'"><td><input type="radio" name="couponChoice" aria-label="选择'+esc(c.name)+'" value="'+esc(c.id)+'" '+(selectedId===c.id?'checked':'')+'></td>'+[c.id,c.name,c.status,c.product,c.verification,c.description,c.expiry,c.rule].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="9">'+empty+'</td></tr>';
  couponDialog.querySelectorAll('[name=couponChoice]').forEach(el=>el.onchange=()=>selectedId=el.value);
 }
 function search(){filters=Object.fromEntries(new FormData(form));selectedId='';if(!filters.scene){A.toast('请选择卡券业务场景',true);form.elements.scene.focus()}apply()}
 form.onsubmit=e=>{e.preventDefault();search()};form.elements.scene.onchange=()=>{search()};form.onreset=e=>{e.preventDefault();filters={scene:'',id:'',name:''};for(const el of form.querySelectorAll('input,select'))el.value='';selectedId='';apply()};
 couponDialog.querySelector('.close').onclick=()=>couponDialog.close();couponDialog.querySelector('[data-cancel]').onclick=()=>couponDialog.close();couponDialog.querySelector('[data-refresh]').onclick=search;
 couponDialog.querySelector('[data-confirm]').onclick=()=>{if(!B.getContext().brand){A.toast('请先选择品牌',true);return}const c=rows.find(c=>c.id===selectedId);if(!c){A.toast('请选择一张卡券。',true);return}if(B.getContext().brand!==brand){couponDialog.close();A.toast('品牌已变更，请重新选择卡券。',true);return}if(d.cards.some((card,i)=>i!==index&&card.coupon===c.id)){A.toast('请勿重复关联同一卡券。',true);return}if(d.cards[index].coupon!==c.id){
  const previous=d.cards[index];
  d.cards[index]={coupon:c.id,stores:[...c.stores],models:[...c.models]};
  if(!previous.coupon&&previous.participation)d.cards[index].participation=previous.participation;
 }pruneModels();couponDialog.close();render()};
 function editCoupon(source){
  couponEditor.innerHTML='<div class="dialog-heading"><h2>'+(source?'复制卡券':'新增卡券')+'</h2><button type="button" class="close" aria-label="关闭">×</button></div><p>仅创建当前浏览器中的演示卡券。</p><form id="coupon-demo-form" novalidate><label class="demo-coupon-field">卡券业务场景<select class="text-input" name="scene"><option value="">请选择卡券业务场景</option>'+Object.entries(couponScenes).map(([id,name])=>'<option value="'+id+'" '+((source?.scene||filters.scene)===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label><label class="demo-coupon-field">卡券名称'+input('name',source?source.name+'副本':'','请输入卡券名称','maxlength="60"')+'</label><div class="dialog-actions"><button class="secondary" type="button" data-cancel>取消</button><button type="submit">保存演示卡券</button></div></form>';
  couponEditor.querySelector('.close').onclick=()=>couponEditor.close();couponEditor.querySelector('[data-cancel]').onclick=()=>couponEditor.close();couponEditor.querySelector('form').onsubmit=async e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.target));if(!values.scene||!values.name.trim()){A.toast('请选择业务场景并填写卡券名称。',true);return}const c={...(source||coupons.find(c=>c.brand===brand)),id:'DEMO-LOCAL-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),brand,scene:values.scene,name:values.name.trim(),custom:true};try{await ready;if(!db)throw Error('storage');await new Promise((resolve,reject)=>{const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put([...coupons.filter(c=>c.custom),c],'couponCatalog');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});coupons.push(c);couponEditor.close();filters={scene:c.scene,id:'',name:''};form.elements.scene.value=c.scene;form.elements.id.value='';form.elements.name.value='';selectedId=c.id;apply();A.toast('演示卡券已保存。')}catch{A.toast('浏览器存储不可用，演示卡券未保存。',true)}};couponEditor.showModal();
 }
 couponDialog.querySelector('[data-create]').onclick=()=>editCoupon();couponDialog.querySelector('[data-copy]').onclick=()=>{const c=rows.find(c=>c.id===selectedId);if(!c){A.toast('请先选择一张卡券。',true);return}editCoupon(c)};
 apply();couponDialog.showModal();
}

$('#reward-step').onclick=()=>B.setStep(2);$('#share-tab').onclick=()=>B.setStep(4);
window.ActivitySteps={active,show,saveDraft,confirm,canShare,reset:async()=>{await ready;drafts={};saved={};await persist(true)}};
if(location.hash==='#related-coupons')B.setStep(2,false);else if(location.hash==='#share-seo')B.setStep(4,false);
})();
