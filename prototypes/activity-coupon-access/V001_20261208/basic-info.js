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
const blankVariant=k=>({prize:'coupon',subjects:k==='delivery'?['factory']:[],trigger:k==='maintenance'?'participate':['renewal','delivery'].includes(k)?'push':'',type:'',preheat:'',issueStatus:'',syncMall:false,channels:[],cover:'',coverName:'',link:'',identifier:''});
const initial=()=>({legacy:'no',brand:'nissan',name:'测试',kind:'maintenance',start:'2026-12-23',end:'2026-12-25',policy:'',subsidy:'',status:'',submitted:false,variants:Object.fromEntries(kinds.map(([k])=>[k,blankVariant(k)]))});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normalize(raw){
 const s={...initial(),...raw};if(!rules[s.kind])s.kind='maintenance';
 s.brand=['nissan','venucia'].includes(s.brand)?s.brand:'nissan';s.submitted=s.submitted===true;
 s.variants=Object.fromEntries(kinds.map(([k])=>{
  const v={...blankVariant(k),...raw?.variants?.[k]},r=rules[k];
  if(!r.prizes.includes(v.prize))v.prize='coupon';
  v.subjects=Array.isArray(v.subjects)?[...new Set(v.subjects.filter(x=>r.subjects.includes(x)))]:[];
  if(!r.triggers.includes(v.trigger))v.trigger='';
  if(!r.types.some(t=>t[0]===v.type)||r.disabledTypes.includes(v.type))v.type='';
  v.channels=Array.isArray(v.channels)?[...new Set(v.channels.filter(c=>['app','wechat','service'].includes(c)))]:[];
  return [k,v];
 }));return s;
}
let stored;try{stored=JSON.parse(localStorage.getItem(key)||'null')}catch{}
let data=normalize(stored||initial()),lastSaved=stored?structuredClone(data):null,linkChecked='';
const panel=$('#basic-panel'),dialog=document.createElement('dialog');
dialog.id='basic-confirm-dialog';dialog.setAttribute('aria-labelledby','basic-dialog-title');
dialog.innerHTML='<div class="dialog-heading"><h2 id="basic-dialog-title">确认基本信息</h2><button class="close" type="button" aria-label="关闭">×</button></div><p>请核对配置。首次提交后，品牌、业务子版块、活动奖品、活动类型及维保活动链接不可修改。</p><dl id="basic-summary"></dl><div class="dialog-actions"><button type="button" class="secondary" data-basic-back>返回修改</button><button type="button" data-basic-confirm>确认提交</button></div>';
document.body.append(dialog);
const row=(id,label,required,body)=>'<div class="form-row basic-row" data-field="'+id+'"><span class="field-label" id="'+id+'-label">'+(required?'<i>*</i> ':'')+label+'：</span><div class="field-body">'+body+'</div></div>';
const warning='<p class="first-submit-note">ⓘ 首次提交后不可再修改</p>';
function choices(items,name,value,allowed,checkbox=false,locked=false){
 return '<div class="'+(checkbox?'check-group':'radio-group')+'" role="group">'+items.map(([v,label])=>'<label><input type="'+(checkbox?'checkbox':'radio')+'" name="'+name+'" value="'+v+'" '+((checkbox?value.includes(v):value===v)?'checked ':'')+((locked||!allowed.includes(v))?'disabled ':'')+'>'+label+'</label>').join('')+'</div>';
}
const input=(name,value,type='text',placeholder='')=>'<input class="text-input" name="'+name+'" type="'+type+'" value="'+esc(value)+'" placeholder="'+placeholder+'">';
function render(){
 const k=data.kind,v=data.variants[k],r=rules[k],locked=data.submitted;
 let html=row('legacy','是否旧E3S活动',true,choices([['yes','是'],['no','否']],'legacy',data.legacy,['yes','no']));
 html+=row('brand','品牌',true,choices([['nissan','东风日产'],['venucia','启辰'],['infiniti','英菲尼迪']],'brand',data.brand,['nissan','venucia'],false,locked)+warning);
 html+=row('activity-name','活动名称',true,input('name',data.name,'text','请输入活动名称'));
 html+=row('business','业务板块',true,choices([['retention','保客营销']],'business','retention',[],false));
 html+=row('business-kind','业务子版块',true,choices(kinds,'kind',k,kinds.map(x=>x[0]),false,locked)+warning);
 html+=row('prize','活动奖品',true,choices(prizes,'prize',v.prize,r.prizes,false,locked)+warning);
 html+=row('activity-time','活动时间',true,'<div class="date-range">'+input('start',data.start,'date')+'<span aria-hidden="true">→</span>'+input('end',data.end,'date')+'</div><p class="help">开始时间默认为当天00:00:00，结束时间默认为当天23:59:59</p>');
 html+='<section class="activity-type" aria-labelledby="activity-type-title"><h2 id="activity-type-title"><i>*</i> 活动类型：</h2>'+warning;
 html+=row('subjects','活动主体',true,choices(subjects,'subjects',v.subjects,r.subjects,true,locked)+(k==='renewal'?'<label class="sync-option"><input type="checkbox" name="syncMall" '+(v.syncMall?'checked ':'')+(locked?'disabled':'')+'>同步至商城 不同步e3s</label>':''));
 let trigger='<div class="trigger-line"><span>后台自动触发(直接发到用户卡包)：</span>'+choices(auto,'trigger',v.trigger,r.triggers,false,locked)+'</div>';
 if(['renewal','delivery'].includes(k)){
  trigger+='<div class="trigger-details">'+choices(r.types,'type',v.type,r.types.map(t=>t[0]),false,locked)+'<div class="preheat"><label for="preheat">活动预热时间：</label><input class="text-input" id="preheat" type="date" name="preheat" value="'+esc(v.preheat)+'"><p class="help">设置活动预热时间，默认提前发放卡券，活动预热时间开始就发放</p></div></div>';
 }
 if(k!=='member')trigger+='<div class="trigger-line"><span>客户主动领取(需要用户点击领取)：</span>'+choices(manual,'trigger',v.trigger,r.triggers,false,locked)+'</div>';
 if(k==='maintenance')trigger+='<div class="trigger-details">'+choices(r.types,'type',v.type,r.types.filter(t=>!r.disabledTypes.includes(t[0])).map(t=>t[0]),false,locked)+'</div>';
 html+=row('trigger','触发方式',true,trigger)+'</section>';
 if(['renewal','delivery'].includes(k))html+=row('issue-status','发放的卡券状态',true,choices([['inactive','发放未激活卡券'],['active','发放已激活卡券']],'issueStatus',v.issueStatus,['inactive','active']));
 if(k==='maintenance'){
  html+=row('channels','推广渠道',true,choices([['app','App'],['wechat','微信小程序'],['service','服务号']],'channels',v.channels,['app','wechat','service'],true)+'<p class="help">渠道与品牌对应，例：品牌选择了日产+渠道为APP，推广渠道为“日产APP”</p>');
  html+=row('cover','活动封面',true,'<label class="cover-upload"><span class="cover-badge">移动</span>'+(v.cover?'<img alt="活动封面预览" src="'+esc(v.cover)+'">':'<span class="upload-plus">＋</span>')+'<input type="file" name="cover" accept=".jpg,.jpeg,.png,.gif" aria-label="上传活动封面"></label><p class="help">16:9 图片文件大小不超过2M，支持图片格式：JPG/PNG/GIF/JPEG；</p>'+(v.coverName?'<p class="help">'+esc(v.coverName)+'</p>':''));
  html+=row('activity-link','活动链接',true,'<div class="link-inputs"><input class="text-input" name="link" value="'+esc(v.link)+'" placeholder="请输入" '+(locked?'disabled':'')+'><input class="text-input identifier" name="identifier" value="'+esc(v.identifier)+'" placeholder="唯一标识" '+(locked?'disabled':'')+'><button type="button" data-check-link '+(locked?'disabled':'')+'>检查</button><span id="link-feedback" role="status"></span></div><p class="help">创建后不可二次更改，请仔细核对后填入；链接与移动端图片对应</p>');
 }
 html+=row('policy','活动政策(对客户)',false,'<textarea class="text-input" name="policy" maxlength="1000" placeholder="请输入，不超过1000个字符">'+esc(data.policy)+'</textarea>');
 html+=row('subsidy','活动补贴(对专营店)',false,'<textarea class="text-input" name="subsidy" maxlength="1000" placeholder="请输入，不超过1000个字符">'+esc(data.subsidy)+'</textarea>');
 html+=row('activity-status','活动状态',true,choices([['enabled','启用'],['disabled','禁用']],'status',data.status,['enabled','disabled']));
 html+='<div class="bottom-actions"><button type="button" data-basic-draft>保存草稿</button><button type="submit">下一步</button><button class="secondary" type="button" data-basic-cancel>取消</button>'+(locked?'<button type="button" class="secondary" data-basic-new>新建活动</button>':'')+'</div><p class="local-note">交互原型 · 草稿与确认状态仅保存在当前浏览器</p>';
 panel.innerHTML='<form id="basic-form" novalidate>'+html+'</form>';
 $('#share-step').hidden=active()&&['renewal','delivery'].includes(k);
 if(active()){
  document.querySelectorAll('.actions [data-action]').forEach(e=>e.hidden=false);
  $('#status').textContent=locked?'已提交 · 部分字段锁定':lastSaved?'草稿':'编辑中';
  $('#status').classList.toggle('confirmed',locked);
 }
 const check=$('[data-check-link]');if(check)check.addEventListener('click',checkLink);
 $('[data-basic-draft]').addEventListener('click',saveDraft);
 $('[data-basic-cancel]').addEventListener('click',()=>{data=normalize(lastSaved||initial());A.refreshEligibility();render();A.toast(lastSaved?'已恢复最近保存的基本信息。':'已取消未保存的基本信息修改。')});
 const newButton=$('[data-basic-new]');if(newButton)newButton.addEventListener('click',()=>{data=initial();lastSaved=null;try{localStorage.removeItem(key)}catch{}A.reset();render();A.toast('已新建活动，可重新配置。')});
 $('#basic-form').addEventListener('submit',e=>{e.preventDefault();if(validate()&&persist()){setStep(3);A.toast('基本信息已保存，进入活动对象配置。')}});
}
function active(){return !panel.hidden}
function setStep(step,updateHash=true){
 const isBasic=step===1;panel.hidden=!isBasic;$('#access-form').hidden=isBasic;
 $('#basic-tab').setAttribute('aria-selected',String(isBasic));$('#object-tab').setAttribute('aria-selected',String(!isBasic));
 $('#basic-tab').parentElement.classList.toggle('current',isBasic);$('#object-tab').parentElement.classList.toggle('current',!isBasic);
 if(isBasic)render();else{
  A.refreshEligibility();$('#share-step').hidden=false;const s=A.getState();
  document.querySelectorAll('.actions [data-action]').forEach(e=>e.hidden=s.confirmed);
  $('#status').textContent=s.confirmed?'已确认 · 不可修改':'编辑中';$('#status').classList.toggle('confirmed',s.confirmed);
 }
 $('.topbar-right a').href=isBasic?'docs.html#basic-info':'docs.html#activity-object';
 if(updateHash)history.replaceState(null,'',isBasic?'#basic-info':'#activity-object');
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
 const v=data.variants[data.kind];
 const fail=(message,selector)=>{A.toast(message,true);const el=panel.querySelector(selector);if(el){el.scrollIntoView({block:'center'});el.focus()}return false};
 if(!String(data.name).trim())return fail('请输入活动名称。','[name=name]');
 if(!data.start||!data.end||data.start>data.end)return fail('请选择有效的活动时间，结束日期不得早于开始日期。','[name=start]');
 if(!v.subjects.length)return fail('请至少选择一个活动主体。','[name=subjects]:not(:disabled)');
 if(!v.trigger)return fail('请选择触发方式。','[name=trigger]:not(:disabled)');
 if(['renewal','delivery'].includes(data.kind)&&!v.type)return fail('请选择对应的活动类型。','[name=type]:not(:disabled)');
 if(v.preheat&&v.preheat>data.start)return fail('活动预热时间不得晚于活动开始日期。','[name=preheat]');
 if(['renewal','delivery'].includes(data.kind)&&!v.issueStatus)return fail('请选择发放的卡券状态。','[name=issueStatus]');
 if(data.kind==='maintenance'){
  if(!v.channels.length)return fail('请至少选择一个推广渠道。','[name=channels]');
  if(!v.cover)return fail('请上传活动封面。','[name=cover]');
  if(!checkLink())return fail('请填写有效活动链接与唯一标识。','[name=link]');
 }
 if(!data.status)return fail('请选择活动状态。','[name=status]');
 return true;
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(data));lastSaved=structuredClone(data);return true}catch{A.toast('浏览器存储空间不足，草稿未保存，请缩小封面图片后重试。',true);return false}
}
function saveDraft(){if(persist()){render();A.toast('基本信息草稿已保存，可继续修改。')}}
function showSummary(){
 if(!validate())return;
 $('#basic-summary').replaceChildren();
 const v=data.variants[data.kind];
 [['活动名称',data.name],['业务子版块',kinds.find(k=>k[0]===data.kind)[1]],['活动奖品',prizes.find(p=>p[0]===v.prize)[1]],['活动时间',data.start+' → '+data.end],['活动状态',data.status==='enabled'?'启用':'禁用']].forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('#basic-summary').append(dt,dd)});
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
 else if(['subjects','channels'].includes(name))v[name]=checked?[...new Set([...v[name],value])]:v[name].filter(x=>x!==value);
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
 if(['kind','trigger'].includes(name)){data=normalize(data);A.refreshEligibility();render()}
});
$('#basic-tab').addEventListener('click',()=>setStep(1));$('#object-tab').addEventListener('click',()=>setStep(3));
window.addEventListener('hashchange',()=>setStep(location.hash==='#basic-info'?1:3,false));
window.BasicInfo={active,saveDraft,showSummary,getTrigger:()=>data.variants[data.kind].trigger};
A.refreshEligibility();render();if(location.hash==='#basic-info')setStep(1,false);
})();
