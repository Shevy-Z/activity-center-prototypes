(() => {
'use strict';
const $=s=>document.querySelector(s),A=window.ActivityAdmission,key='activity-coupon-basic-v001';
const kinds=[['member','会员权益'],['maintenance','维保活动'],['renewal','续保活动'],['delivery','取送车活动']];
const prizes=[['coupon','卡券中心-卡券'],['renewal','续保权益'],['combined','续保权益&售后卡券']];
const subjects=[['factory','厂家-->用户'],['joint','厂家+店端-->用户'],['dealer','店端-->用户'],['after','商城 售后'],['around','商城 周边']];
const auto=[['push','后台统一推送'],['behavior','用户行为触发']],manual=[['participate','C端主动参与活动'],['claim','C端主动领取']];
const rules={
 maintenance:{subjects:['factory','joint','after','around'],prizes:['coupon'],triggers:['push','behavior','participate','claim'],types:[['bimc','BIMC双月活动'],['memberWeek','BIMC会员周活动'],['store','BIMC单店机动券活动']],disabledTypes:['store']},
 member:{subjects:['factory','after','around'],prizes:['coupon'],triggers:['behavior'],types:[],disabledTypes:[]},
 renewal:{subjects:['factory'],prizes:['coupon','renewal','combined'],triggers:['push'],types:[['cvt','CVT变速箱活动'],['value','超值购活动']],disabledTypes:[]},
 delivery:{subjects:['factory'],prizes:['coupon'],triggers:['push','behavior'],types:[['deliveryBimonth','取送车双月活动'],['firstOrder','首单优惠活动【初始化】']],disabledTypes:[]}
};
const blankVariant=k=>({prize:'coupon',subjects:k==='delivery'?['factory']:[],trigger:k==='maintenance'?'participate':['renewal','delivery'].includes(k)?'push':'',type:'',preheat:'',issueStatus:'',syncMall:false,channels:[],cover:'',coverName:'',link:'',identifier:'',mallOwner:'',pvSubsidy:'',mallChannels:[],timeMode:'',periods:[{start:'',end:''}],maxSubsidy:'',validMonths:'',insurers:Array.from({length:10},(_,i)=>'保险公司'+String(i+1).padStart(2,'0')+'（演示）'),scene:''});
function businessRules(k,v){
 const mall=v.subjects?.some(s=>['after','around'].includes(s));
 let subjects=rules[k].subjects,triggers=rules[k].triggers;
 if(k==='maintenance')triggers=v.subjects.includes('joint')?['participate']:mall?['push','behavior','claim']:['push','behavior','participate','claim'];
 if(k==='renewal'){subjects=v.prize==='combined'?['factory','after']:['factory'];triggers=v.prize==='coupon'?['push']:v.prize==='combined'?['behavior']:[]}
 return {subjects,triggers,mall};
}
const initial=()=>({legacy:'no',brand:'nissan',name:'测试',kind:'maintenance',start:'2026-12-23',end:'2026-12-25',policy:'',subsidy:'',status:'',submitted:false,variants:Object.fromEntries(kinds.map(([k])=>[k,blankVariant(k)]))});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normalize(raw){
 const s={...initial(),...raw};if(!rules[s.kind])s.kind='maintenance';
 s.brand=['nissan','venucia'].includes(s.brand)?s.brand:'nissan';s.submitted=s.submitted===true;
 s.variants=Object.fromEntries(kinds.map(([k])=>{
  const v={...blankVariant(k),...raw?.variants?.[k]},r=rules[k];
  if(!r.prizes.includes(v.prize))v.prize='coupon';
  v.subjects=Array.isArray(v.subjects)?[...new Set(v.subjects.filter(x=>businessRules(k,v).subjects.includes(x)))]:[];
  if(k==='maintenance'&&v.subjects.includes('joint'))v.subjects=['joint'];
  const allowed=businessRules(k,v);
  if(!allowed.triggers.includes(v.trigger))v.trigger='';
  if(k==='delivery'){if(v.type==='deliveryBimonth')v.type='deliveryFirst';if(v.trigger==='behavior')v.type='deliveryFirst';if(!['deliveryFirst','firstOrder'].includes(v.type))v.type=''}
  else v.type='';
  v.mallChannels=Array.isArray(v.mallChannels)?[...new Set(v.mallChannels.filter(c=>['app','mini','web'].includes(c)))]:[];
  v.periods=Array.isArray(v.periods)&&v.periods.length?v.periods.map(p=>({start:String(p.start||''),end:String(p.end||'')})):[{start:'',end:''}];
  v.insurers=Array.isArray(v.insurers)?v.insurers:[];
  v.channels=Array.isArray(v.channels)?[...new Set(v.channels.filter(c=>['app','wechat','service'].includes(c)))]:[];
  return [k,v];
 }));return s;
}
let stored;try{stored=JSON.parse(localStorage.getItem(key)||'null')}catch{}
let data=normalize(stored||initial()),lastSaved=stored?structuredClone(data):null,linkChecked='';
const panel=$('#basic-panel'),dialog=document.createElement('dialog');
dialog.id='basic-confirm-dialog';dialog.setAttribute('aria-labelledby','basic-dialog-title');
dialog.innerHTML='<div class="dialog-heading"><h2 id="basic-dialog-title">确认基本信息</h2><button class="close" type="button" aria-label="关闭">×</button></div><p>请核对配置。首次提交后，品牌、业务子版块、活动奖品、活动时间模式、活动主体、商城配置、触发方式及取送车子类型不可修改。</p><dl id="basic-summary"></dl><div class="dialog-actions"><button type="button" class="secondary" data-basic-back>返回修改</button><button type="button" data-basic-confirm>确认提交</button></div>';
document.body.append(dialog);
const row=(id,label,required,body)=>'<div class="form-row basic-row" data-field="'+id+'"><span class="field-label" id="'+id+'-label">'+(required?'<i>*</i> ':'')+label+'：</span><div class="field-body">'+body+'</div></div>';
const warning='<p class="first-submit-note">ⓘ 首次提交后不可再修改</p>';
function choices(items,name,value,allowed,checkbox=false,locked=false){
 return '<div class="'+(checkbox?'check-group':'radio-group')+'" role="group">'+items.map(([v,label])=>'<label><input type="'+(checkbox?'checkbox':'radio')+'" name="'+name+'" value="'+v+'" '+((checkbox?value.includes(v):value===v)?'checked ':'')+((locked||!allowed.includes(v))?'disabled ':'')+'>'+label+'</label>').join('')+'</div>';
}
const input=(name,value,type='text',placeholder='')=>'<input class="text-input" name="'+name+'" type="'+type+'" value="'+esc(value)+'" placeholder="'+placeholder+'">';
function render(){
 const k=data.kind,v=data.variants[k],r=rules[k],locked=data.submitted,b=businessRules(k,v),rights=k==='renewal'&&v.prize!=='coupon';
 let html=row('legacy','是否旧E3S活动',true,choices([['yes','是'],['no','否']],'legacy',data.legacy,['yes','no']));
 html+=row('brand','品牌',true,choices([['nissan','东风日产'],['venucia','启辰'],['infiniti','英菲尼迪']],'brand',data.brand,['nissan','venucia'],false,locked)+warning);
 html+=row('activity-name','活动名称',true,input('name',data.name,'text','请输入活动名称，不超过30个字符').replace('name="name"','name="name" maxlength="30"'));
 html+=row('business','业务板块',true,choices([['retention','保客营销']],'business','retention',[],false));
 html+=row('business-kind','业务子版块',true,choices(kinds,'kind',k,kinds.map(x=>x[0]),false,locked)+warning);
 html+=row('prize','活动奖品',true,choices(prizes,'prize',v.prize,r.prizes,false,locked)+warning);
 const range='<div class="date-range">'+input('start',data.start,'date')+'<span aria-hidden="true">→</span>'+input('end',data.end,'date')+'</div><p class="help">开始时间默认为当天00:00:00，结束时间默认为当天23:59:59</p>';
 const periods=v.periods.map((p,i)=>'<div class="period-row" data-period="'+i+'">'+input('periodStart'+i,p.start,'date')+'<span>→</span>'+input('periodEnd'+i,p.end,'date')+(locked?'':'<button class="secondary" type="button" data-remove-period="'+i+'" '+(v.periods.length===1?'disabled':'')+'>删除</button>')+'</div>').join('');
 html+=row('activity-time','活动时间',true,rights?choices([['fixed','固定时间'],['periods','划分时间段']],'timeMode',v.timeMode,['fixed','periods'],false,locked)+(v.timeMode==='fixed'?range:v.timeMode==='periods'?periods+(locked?'':'<button type="button" class="secondary" data-add-period>添加时间段</button>'):''):range);
 html+='<section class="activity-type" aria-labelledby="activity-type-title"><h2 id="activity-type-title"><i>*</i> 活动类型：</h2>'+warning;
 html+=row('subjects','活动主体',true,choices(subjects,'subjects',v.subjects,b.subjects,true,locked)+(k==='renewal'?'<label class="sync-option"><input type="checkbox" name="syncMall" '+(v.syncMall?'checked ':'')+(locked?'disabled':'')+'>同步至商城 不同步e3s</label>':''));
 if(b.mall){
  html+=row('mall-owner','商城-业务归属',false,'<select class="text-input" name="mallOwner" '+(locked?'disabled':'')+'><option value="">请选择</option>'+[['after','商城售后（演示）'],['around','商城周边（演示）']].map(([id,text])=>'<option value="'+id+'" '+(v.mallOwner===id?'selected':'')+'>'+text+'</option>').join('')+'</select>');
  html+=row('pv-subsidy','商城-是否PV补贴',false,choices([['yes','是'],['no','否']],'pvSubsidy',v.pvSubsidy,['yes','no'],false,locked));
  html+=row('mall-channels','商城-渠道',true,choices([['app','商城APP'],['mini','商城小程序'],['web','商城官网']],'mallChannels',v.mallChannels,['app','mini','web'],true,locked));
 }
 let trigger='<div class="trigger-line"><span>后台自动触发(直接发到用户卡包)：</span>'+choices(auto,'trigger',v.trigger,b.triggers,false,locked)+'</div>';
 if(k==='delivery'){
  const types=v.trigger==='behavior'?[['deliveryFirst','取送车首单优惠']]:[['deliveryFirst','取送车首单优惠'],['firstOrder','首单优惠活动【初始化】']];
  trigger+='<div class="trigger-details">'+choices(types,'type',v.type,types.map(t=>t[0]),false,locked||v.trigger==='behavior')+(v.trigger==='push'?'<p class="help">以上两项可任选一项，也可均不选；再次点击已选项可取消。</p><div class="preheat"><label for="preheat">活动预热时间：</label><input class="text-input" id="preheat" type="date" name="preheat" value="'+esc(v.preheat)+'"><p class="help">设置活动预热时间，默认提前发放卡券，活动预热时间开始就发放</p></div>':v.trigger==='behavior'?'<div class="scene-picker"><label>行为触发场景：</label><input class="text-input" readonly value="'+esc(v.scene)+'"><button type="button" data-pick-scene '+(locked?'disabled':'')+'>选择场景</button></div>':'')+'</div>';
 }
 if(k!=='member')trigger+='<div class="trigger-line"><span>客户主动领取(需要用户点击领取)：</span>'+choices(manual,'trigger',v.trigger,b.triggers,false,locked)+'</div>';
 if(!(k==='renewal'&&v.prize==='renewal'))html+=row('trigger','触发方式',true,trigger);
 html+='</section>';
 if(k==='delivery'&&v.trigger==='push')html+=row('issue-status','发放的卡券状态',true,choices([['inactive','发放未激活卡券'],['active','发放已激活卡券']],'issueStatus',v.issueStatus,['inactive','active']));
 if(rights){
  html+=row('max-subsidy','最大补贴金额',true,input('maxSubsidy',v.maxSubsidy,'number','请输入最大补贴金额').replace('type="number"','type="number" min="0" step="0.01"'));
  html+=row('valid-months','产品有效期(月)',true,input('validMonths',v.validMonths,'number','请输入产品有效期(月)').replace('type="number"','type="number" min="1" step="1"'));
  html+=row('insurers','保险公司',false,'<div class="scene-picker"><input class="text-input" readonly value="已选择'+v.insurers.length+'家保险公司"><button type="button" data-pick-insurers>选择保险公司</button></div>');
 }
 html+=row('policy','活动政策(对客户)',false,'<textarea class="text-input" name="policy" maxlength="1000" placeholder="请输入，不超过1000个字符">'+esc(data.policy)+'</textarea>');
 html+=row('subsidy','活动补贴(对专营店)',false,'<textarea class="text-input" name="subsidy" maxlength="1000" placeholder="请输入，不超过1000个字符">'+esc(data.subsidy)+'</textarea>');
 html+=row('activity-status','活动状态',true,choices([['enabled','启用'],['disabled','禁用']],'status',data.status,['enabled','disabled']));
 html+='<div class="bottom-actions"><button type="button" data-basic-draft>保存草稿</button><button type="submit">下一步</button><button class="secondary" type="button" data-basic-cancel>取消</button>'+(locked?'<button type="button" class="secondary" data-basic-new>新建活动</button>':'')+'</div><p class="local-note">交互原型 · 草稿与确认状态仅保存在当前浏览器</p>';
 panel.innerHTML='<form id="basic-form" novalidate>'+html+'</form>';
 $('#share-step').hidden=!(k==='maintenance'&&!b.mall);
 const rightsStep=$('#rights-step');rightsStep.hidden=!(k==='renewal'&&v.prize==='combined');
 $('#object-tab').innerHTML='<i>*</i> step'+(k==='renewal'&&v.prize==='combined'?'4':'3')+': 活动对象';
 $('#reward-step').disabled=k==='renewal'&&v.prize==='renewal';
 $('#reward-step').innerHTML='<i>*</i> step2: '+(k==='renewal'&&v.prize==='renewal'?'关联权益':'关联卡券');
 if(active()){
  document.querySelectorAll('.actions [data-action]').forEach(e=>e.hidden=false);
  $('#status').textContent=locked?'已提交 · 部分字段锁定':lastSaved?'草稿':'编辑中';
  $('#status').classList.toggle('confirmed',locked);
 }
 const check=$('[data-check-link]');if(check)check.addEventListener('click',checkLink);
 const sceneButton=$('[data-pick-scene]');if(sceneButton)sceneButton.addEventListener('click',()=>pickOptions('scene'));
 const insurerButton=$('[data-pick-insurers]');if(insurerButton)insurerButton.addEventListener('click',()=>pickOptions('insurers'));
 const addPeriod=$('[data-add-period]');if(addPeriod)addPeriod.addEventListener('click',()=>{v.periods.push({start:'',end:''});render()});
 panel.querySelectorAll('[data-remove-period]').forEach(btn=>btn.addEventListener('click',()=>{v.periods.splice(Number(btn.dataset.removePeriod),1);render()}));
 $('[data-basic-draft]').addEventListener('click',saveDraft);
 $('[data-basic-cancel]').addEventListener('click',()=>{data=normalize(lastSaved||initial());A.refreshEligibility();render();A.toast(lastSaved?'已恢复最近保存的基本信息。':'已取消未保存的基本信息修改。')});
 const newButton=$('[data-basic-new]');if(newButton)newButton.addEventListener('click',()=>{data=initial();lastSaved=null;try{localStorage.removeItem(key)}catch{}A.reset();window.ActivitySteps?.reset();render();A.toast('已新建活动，可重新配置。')});
 $('#basic-form').addEventListener('submit',e=>{e.preventDefault();if(validate()&&persist()){setStep(k==='renewal'&&v.prize==='renewal'?3:2);A.toast('基本信息已保存。')}});
}
function active(){return !panel.hidden}
function setStep(step,updateHash=true){
 const isBasic=step===1,isObject=step===3;
 panel.hidden=!isBasic;$('#access-form').hidden=!isObject;
 $('#coupon-panel').hidden=step!==2;$('#share-panel').hidden=step!==4;
 for(const [id,num] of [['basic-tab',1],['reward-step',2],['object-tab',3],['share-tab',4]]){
  const tab=$('#'+id);tab.setAttribute('aria-selected',String(step===num));tab.parentElement.classList.toggle('current',step===num);
 }
 if(isBasic)render();else if(isObject){
  A.refreshEligibility();const s=A.getState();
  document.querySelectorAll('.actions [data-action]').forEach(e=>e.hidden=s.confirmed);
  $('#status').textContent=s.confirmed?'已确认 · 不可修改':'编辑中';$('#status').classList.toggle('confirmed',s.confirmed);
 }else window.ActivitySteps?.show(step);
 const hash={1:'#basic-info',2:'#related-coupons',3:'#activity-object',4:'#share-seo'}[step];
 $('.topbar-right a').href='docs.html'+hash;
 if(updateHash)history.replaceState(null,'',hash);
 $('.steps').scrollIntoView({block:'start'});
}

function checkLink(){
 const v=data.variants.maintenance,el=$('#link-feedback');let text='';
 if(!v.link.trim()||!v.identifier.trim())text='请输入活动链接及唯一标识';
 else{try{const u=new URL(v.link);if(!['http:','https:'].includes(u.protocol))throw Error()}catch{text='请输入有效的HTTP/HTTPS链接'}}
 linkChecked=text?'':v.link+'|'+v.identifier;
 el.textContent=text?'× '+text:'✓ 格式检查通过';el.className=text?'invalid':'valid';return !text;
}
function validate(){
 const v=data.variants[data.kind],b=businessRules(data.kind,v),rights=data.kind==='renewal'&&v.prize!=='coupon';
 const fail=(message,selector)=>{A.toast(message,true);const el=panel.querySelector(selector);if(el){el.scrollIntoView({block:'center'});el.focus()}return false};
 if(!String(data.name).trim())return fail('请输入活动名称。','[name=name]');
 if(data.name.length>30)return fail('活动名称不能超过30个字符。','[name=name]');
 if(rights&&!v.timeMode)return fail('请选择活动时间模式。','[name=timeMode]');
 if(rights&&v.timeMode==='periods'){if(v.periods.some(p=>!p.start||!p.end||p.start>p.end))return fail('请填写有效的划分时间段。','[name=periodStart0]')}
 else if(!data.start||!data.end||data.start>data.end)return fail('请选择有效的活动时间，结束日期不得早于开始日期。','[name=start]');
 if(!v.subjects.length&&!(data.kind==='renewal'&&v.syncMall))return fail('请至少选择一个活动主体。','[name=subjects]:not(:disabled)');
 if(b.triggers.length&&!v.trigger)return fail('请选择触发方式。','[name=trigger]:not(:disabled)');
 if(data.kind==='delivery'&&v.trigger==='push'){
  if(v.preheat&&v.preheat>data.start)return fail('活动预热时间不得晚于活动开始日期。','[name=preheat]');
  if(!v.issueStatus)return fail('请选择发放的卡券状态。','[name=issueStatus]');
 }
 if(b.mall&&!v.mallChannels.length)return fail('请至少选择一个商城渠道。','[name=mallChannels]');
 if(rights){if(v.maxSubsidy===''||!Number.isFinite(Number(v.maxSubsidy))||Number(v.maxSubsidy)<0)return fail('请输入有效的最大补贴金额。','[name=maxSubsidy]');if(!Number.isInteger(Number(v.validMonths))||Number(v.validMonths)<1)return fail('产品有效期须为正整数月。','[name=validMonths]')}
 if(!data.status)return fail('请选择活动状态。','[name=status]');
 return true;
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(data));lastSaved=structuredClone(data);return true}catch{A.toast('浏览器存储空间不足，草稿未保存，请释放空间后重试。',true);return false}
}
function saveDraft(){if(persist()){render();A.toast('基本信息草稿已保存，可继续修改。')}}
function showSummary(){
 if(!validate())return;
 $('#basic-summary').replaceChildren();
 const v=data.variants[data.kind];
 [['活动名称',data.name],['业务子版块',kinds.find(k=>k[0]===data.kind)[1]],['活动奖品',prizes.find(p=>p[0]===v.prize)[1]],['活动主体',v.subjects.map(s=>subjects.find(x=>x[0]===s)[1]).concat(v.syncMall?['同步至商城 不同步e3s']:[]).join('、')],['活动时间',v.timeMode==='periods'&&data.kind==='renewal'&&v.prize!=='coupon'?v.periods.map(p=>p.start+' → '+p.end).join('；'):data.start+' → '+data.end],['活动状态',data.status==='enabled'?'启用':'禁用']].forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('#basic-summary').append(dt,dd)});
 dialog.showModal();
}
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.querySelector('[data-basic-back]').addEventListener('click',()=>dialog.close());
dialog.querySelector('[data-basic-confirm]').addEventListener('click',()=>{
 const previous=data.submitted;data.submitted=true;if(!persist()){data.submitted=previous;return}
 dialog.close();render();A.toast('基本信息已提交，首次提交后不可修改的字段已锁定。');
});
panel.addEventListener('input',e=>{
 const {name,value,type,checked}=e.target;if(!name||type==='file')return;
 const v=data.variants[data.kind];
 if(name in data&&name!=='variants')data[name]=value;
 else if(['subjects','channels','mallChannels'].includes(name))v[name]=checked?[...new Set([...v[name],value])]:v[name].filter(x=>x!==value);
 else if(/^period(Start|End)\d+$/.test(name)){const match=name.match(/^period(Start|End)(\d+)$/);v.periods[Number(match[2])][match[1].toLowerCase()]=value}
 else if(name==='syncMall')v.syncMall=checked;else if(name in v)v[name]=value;
});
panel.addEventListener('change',async e=>{
 const {name,type}=e.target;
 if(type==='file'){
  const file=e.target.files[0];if(!file)return;
  if(file.size>2*1024*1024||!['image/jpeg','image/png','image/gif'].includes(file.type)){A.toast('请上传不超过2M的JPG/PNG/GIF/JPEG图片。',true);e.target.value='';return}
  const kind=data.kind,reader=new FileReader();
  reader.onload=()=>{data.variants[kind].cover=reader.result;data.variants[kind].coverName=file.name;if(kind===data.kind)render()};reader.readAsDataURL(file);return;
 }
 if(name==='subjects'&&data.kind==='maintenance'&&e.target.checked){const v=data.variants.maintenance;v.subjects=e.target.value==='joint'?['joint']:v.subjects.filter(s=>s!=='joint')}
 if(name==='trigger'&&data.kind==='delivery'){const v=data.variants.delivery;if(v.trigger==='behavior'){v.pushType=v.type;v.type='deliveryFirst'}else if(v.trigger==='push')v.type=v.pushType||''}
 if(name==='type'&&data.kind==='delivery')data.variants.delivery.pushType=e.target.value;
 if(['kind','trigger','subjects','prize','timeMode','syncMall'].includes(name)){data=normalize(data);A.refreshEligibility();render()}
});
panel.addEventListener('click',e=>{const el=e.target;if(el.name==='type'&&data.kind==='delivery'&&data.variants.delivery.trigger==='push'&&data.variants.delivery.type===el.value){e.preventDefault();data.variants.delivery.type='';data.variants.delivery.pushType='';render()}});
const picker=document.createElement('dialog');picker.id='basic-options';document.body.append(picker);
function pickOptions(kind){
 const v=data.variants[data.kind],insurers=kind==='insurers',items=insurers?blankVariant('renewal').insurers:['取送车首单优惠（演示场景）'];
 picker.innerHTML='<div class="dialog-heading"><h2>'+(insurers?'选择保险公司':'选择场景')+'</h2></div><p class="help">原型演示选项，实际字典待对齐。</p><div class="picker-options">'+items.map(text=>'<label><input type="'+(insurers?'checkbox':'radio')+'" name="pickerValue" value="'+esc(text)+'" '+((insurers?v.insurers.includes(text):v.scene===text)?'checked':'')+'>'+text+'</label>').join('')+'</div><div class="dialog-actions"><button type="button" class="secondary" data-picker-cancel>取消</button><button type="button" data-picker-ok>确定</button></div>';
 picker.querySelector('[data-picker-cancel]').onclick=()=>picker.close();picker.querySelector('[data-picker-ok]').onclick=()=>{const chosen=[...picker.querySelectorAll('[name=pickerValue]:checked')].map(el=>el.value);if(insurers)v.insurers=chosen;else v.scene=chosen[0]||'';picker.close();render()};picker.showModal();
}
$('#basic-tab').addEventListener('click',()=>setStep(1));$('#object-tab').addEventListener('click',()=>setStep(3));
window.addEventListener('hashchange',()=>setStep(location.hash==='#basic-info'?1:location.hash==='#related-coupons'?2:location.hash==='#share-seo'?4:3,false));
window.BasicInfo={active,saveDraft,showSummary,getTrigger:()=>data.variants[data.kind].trigger,getContext:()=>({kind:data.kind,prize:data.variants[data.kind].prize}),setStep};
A.refreshEligibility();render();if(location.hash==='#basic-info')setStep(1,false);
})();
