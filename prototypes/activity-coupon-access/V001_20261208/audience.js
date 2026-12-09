(() => {
'use strict';
const A=window.ActivityAdmission,B=window.BasicInfo,host=document.querySelector('#audience-config');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const packages=[{id:'DEMO-AUDIENCE-001',name:'维保意向用户（演示）',count:1280},{id:'DEMO-AUDIENCE-002',name:'近期活跃车主（演示）',count:860},{id:'DEMO-AUDIENCE-003',name:'续保关注用户（演示）',count:520}];
const blank=()=>({mode:'',packages:[],vins:[],fileName:''});
const context=()=>{const c=B.getContext();return c.kind+'-'+c.prize};
function visible(){const c=B.getContext();return c.kind!=='member'&&!(c.kind==='renewal'&&['coupon','combined'].includes(c.prize))}
function scopeKey(){return visible()?context():'hidden'}
let lastScope=scopeKey(),revision=0;
const dialog=document.createElement('dialog');dialog.id='audience-picker';dialog.setAttribute('aria-labelledby','audience-dialog-title');document.body.append(dialog);
function config(){const raw=A.getState().audienceConfigs[context()]||{};return {mode:['pack','vin'].includes(raw.mode)?raw.mode:'',packages:Array.isArray(raw.packages)?raw.packages.filter(id=>packages.some(p=>p.id===id)):[],vins:Array.isArray(raw.vins)?raw.vins.filter(v=>typeof v==='string'&&/^[A-HJ-NPR-Z0-9]{17}$/.test(v)):[],fileName:typeof raw.fileName==='string'?raw.fileName:''}}
function update(value){if(A.setAudience(context(),value)){render();return true}return false}
function refreshContext(){const next=scopeKey(),state=A.getState();if(next!==lastScope){revision++;if(dialog.open)dialog.close()}if(state.confirmed&&((state.confirmedAudienceScope&&state.confirmedAudienceScope!==next)||lastScope!==next))A.invalidateConfirmation();lastScope=next}
function render(){
 host.hidden=!visible();if(host.hidden)return;
 const c=config(),delivery=B.getContext().kind==='delivery',locked=A.getState().confirmed,disabled=locked?' disabled':'',help='<p class="help audience-help">提供可选择的大数据用户人群包，可以根据活动需求选择相关的人群包</p>';
 const packButton='<button type="button" data-audience-pick'+disabled+'>选择人群包</button>';
 const selected=c.packages.length?'<p class="audience-selected">已选择'+c.packages.length+'个人群包：'+c.packages.map(id=>esc(packages.find(p=>p.id===id).name)).join('、')+'</p>':'';
 const upload='<div class="audience-upload"><label class="button'+(locked?' audience-disabled':'')+'">上传VIN<input type="file" name="audienceVinFile" accept=".csv,.txt,text/csv,text/plain" aria-label="上传VIN文件"'+disabled+'></label><button type="button" class="secondary" data-vin-template>下载模板</button>'+(c.vins.length?'<button type="button" class="secondary" data-vin-clear'+disabled+'>移除文件</button>':'')+'</div><p class="help">支持单列CSV/TXT，每行一个17位VIN，文件不超过2M。</p>'+(c.vins.length?'<p class="audience-selected">'+esc(c.fileName)+' · 已上传'+c.vins.length+'个VIN（已去重）</p><p class="audience-vin-preview">'+c.vins.slice(0,5).map(esc).join('、')+(c.vins.length>5?' …':'')+'</p>':'');
 host.innerHTML='<div class="form-row"><span class="field-label" id="audience-label">大数据人群包选择：</span><div class="field-body">'+(delivery?'<div class="radio-group" role="group" aria-labelledby="audience-label"><label><input type="radio" name="audienceMode" value="pack" '+(c.mode==='pack'?'checked':'')+disabled+'>选择人群包</label><label><input type="radio" name="audienceMode" value="vin" '+(c.mode==='vin'?'checked':'')+disabled+'>上传VIN</label></div>'+(c.mode==='pack'?'<div class="audience-detail">'+packButton+help+selected+'</div>':c.mode==='vin'?'<div class="audience-detail">'+upload+'</div>':''):packButton+help+selected)+'</div></div>';
 const button=host.querySelector('[data-audience-pick]');if(button)button.onclick=pick;
 host.querySelectorAll('[name=audienceMode]').forEach(el=>el.onchange=()=>{revision++;update({...config(),mode:el.value})});
 const file=host.querySelector('[name=audienceVinFile]');if(file)file.onchange=()=>readVin(file);
 const clear=host.querySelector('[data-vin-clear]');if(clear)clear.onclick=()=>{revision++;update({...config(),vins:[],fileName:''})};
 const template=host.querySelector('[data-vin-template]');if(template)template.onclick=()=>{const url=URL.createObjectURL(new Blob(['\ufeffVIN\nLGBF1AE07HR123456\n'],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='VIN导入模板.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
}
function pick(){
 if(A.getState().confirmed)return;const c=config(),startContext=context(),chosen=new Set(c.packages);
 dialog.innerHTML='<div class="dialog-heading"><h2 id="audience-dialog-title">选择人群包</h2><button type="button" class="close" aria-label="关闭">×</button></div><p class="help">以下为原型演示人群包，不代表真实用户数据。</p><input class="text-input audience-search" aria-label="搜索人群包" placeholder="输入人群包ID或名称搜索"><div class="table-scroll"><table class="doc-table"><thead><tr><th>选择</th><th>人群包ID</th><th>人群包名称</th><th>用户数</th></tr></thead><tbody>'+packages.map(p=>'<tr data-search="'+esc(p.id+' '+p.name)+'"><td><input type="checkbox" name="audiencePackage" value="'+p.id+'" aria-label="'+p.name+'" '+(chosen.has(p.id)?'checked':'')+'></td><td>'+p.id+'</td><td>'+p.name+'</td><td>'+p.count+'</td></tr>').join('')+'</tbody></table></div><div class="dialog-actions"><button type="button" class="secondary" data-cancel>取消</button><button type="button" data-confirm>确认</button></div>';
 dialog.querySelector('.close').onclick=()=>dialog.close();dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.querySelector('.audience-search').oninput=e=>dialog.querySelectorAll('[data-search]').forEach(row=>row.hidden=!row.dataset.search.toLowerCase().includes(e.target.value.toLowerCase()));
 dialog.querySelector('[data-confirm]').onclick=()=>{if(context()!==startContext||A.getState().confirmed){dialog.close();return}const selected=[...dialog.querySelectorAll('[name=audiencePackage]:checked')].map(el=>el.value);update({...config(),mode:'pack',packages:selected});dialog.close()};dialog.showModal();
}
async function readVin(input){
 const file=input.files[0];if(!file)return;const startContext=context(),version=revision;
 const fail=message=>{A.toast(message,true);input.value=''};
 if(file.size>2*1024*1024||! /\.(csv|txt)$/i.test(file.name)){fail('请上传不超过2M的单列CSV/TXT文件。');return}
 try{const text=(await file.text()).replace(/^\uFEFF/,'');const lines=text.split(/\r\n|\n|\r/),vins=[];for(let i=0;i<lines.length;i++){let value=lines[i].trim();if(!value)continue;if(value.startsWith('"')&&value.endsWith('"'))value=value.slice(1,-1).trim();if(!vins.length&&/^vin$/i.test(value))continue;value=value.toUpperCase();if(!/^[A-HJ-NPR-Z0-9]{17}$/.test(value)){fail('第'+(i+1)+'行VIN格式不正确，请填写17位字母或数字（不含I、O、Q）。');return}vins.push(value)}if(!vins.length){fail('文件中没有可用的VIN。');return}if(context()!==startContext||version!==revision||A.getState().confirmed)return;update({...config(),mode:'vin',vins:[...new Set(vins)],fileName:file.name});A.toast('VIN文件已读取，可保存草稿。')}catch{fail('文件读取失败，请使用UTF-8编码的CSV/TXT文件重试。')}
}
function summaryRows(){if(!visible())return [];const c=config(),delivery=B.getContext().kind==='delivery';if(delivery&&c.mode==='vin')return [['大数据人群包选择','上传VIN：'+(c.vins.length?c.fileName+'，'+c.vins.length+'个VIN':'未上传')]];return [['大数据人群包选择',delivery&&!c.mode?'未选择':c.packages.length?c.packages.map(id=>packages.find(p=>p.id===id).name).join('、'):'未选择人群包']]}
window.AudienceConfig={render,refreshContext,scopeKey,summaryRows,cancelPending:()=>{revision++;if(dialog.open)dialog.close()}};A.refreshEligibility();
})();
