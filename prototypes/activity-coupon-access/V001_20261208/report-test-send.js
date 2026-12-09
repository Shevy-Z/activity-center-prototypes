(() => {
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const limit=1000;
function pairs(vins,phones){
 if(!vins.length)throw Error('请输入VIN和手机号，或导入已填写的模板。');
 if(vins.length!==phones.length)throw Error('VIN与手机号数量不一致，请按相同顺序一一对应填写。');
 if(vins.length>limit)throw Error('单次最多支持1000组VIN与手机号。');
 return vins.map((vin,i)=>{vin=String(vin).trim().toUpperCase();const phone=String(phones[i]).trim();if(!vin||!phone)throw Error('第'+(i+1)+'组VIN或手机号为空，请补全对应信息。');if(!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin))throw Error('第'+(i+1)+'组VIN格式不正确，须为17位字母和数字（不含I、O、Q）。');if(!/^1[3-9]\d{9}$/.test(phone))throw Error('第'+(i+1)+'组手机号格式不正确，请填写11位手机号。');return {vin,phone}});
}
function tokens(value){value=value.trim();return value?value.split(/[,，]|\r?\n/).map(s=>s.trim()):[]}
function csv(text){
 const rows=[];let row=[],value='',quoted=false;
 text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){value+='"';i++}else if(!quoted&&value.trim())throw Error('CSV引号格式不正确。');else quoted=!quoted}else if(!quoted&&(c===','||c==='\n'||c==='\r')){row.push({value,type:'text'});value='';if(c!==','){rows.push(row);row=[];if(c==='\r'&&text[i+1]==='\n')i++}}else value+=c}
 if(quoted)throw Error('CSV引号未闭合。');if(value||row.length){row.push({value,type:'text'});rows.push(row)}return rows;
}
function xml(text){const doc=new DOMParser().parseFromString(text,'application/xml');if(doc.querySelector('parsererror'))throw Error('表格内容无法读取，请重新下载模板填写。');return doc}
const nodes=(el,name)=>[...el.getElementsByTagNameNS('*',name)];
const cellText=el=>nodes(el,'t').map(n=>n.textContent).join('');
async function xlsx(file){
 const data=new Uint8Array(await file.arrayBuffer()),view=new DataView(data.buffer);let eocd=-1;
 for(let i=data.length-22;i>=Math.max(0,data.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){eocd=i;break}
 if(eocd<0)throw Error('不是有效的XLSX文件，请使用下载的模板。');
 const count=view.getUint16(eocd+10,true),dir=view.getUint32(eocd+16,true);if(count>1000||dir===0xffffffff)throw Error('表格结构过大，请使用模板并最多填写1000组。');
 const entries=new Map();let p=dir,total=0;
 for(let i=0;i<count;i++){if(p+46>data.length||view.getUint32(p,true)!==0x02014b50)throw Error('表格文件已损坏。');const flags=view.getUint16(p+8,true),method=view.getUint16(p+10,true),compressed=view.getUint32(p+20,true),expanded=view.getUint32(p+24,true),nameLen=view.getUint16(p+28,true),extra=view.getUint16(p+30,true),comment=view.getUint16(p+32,true),offset=view.getUint32(p+42,true);total+=expanded;if(flags&1||total>25*1024*1024)throw Error('不支持加密或解压后超过25MB的表格。');const name=new TextDecoder().decode(data.subarray(p+46,p+46+nameLen));entries.set(name,{method,compressed,expanded,offset});p+=46+nameLen+extra+comment}
 async function read(name,optional=false){const entry=entries.get(name);if(!entry){if(optional)return null;throw Error('表格缺少必要内容，请重新下载模板填写。')}const {method,compressed,offset}=entry;if(offset+30>data.length||view.getUint32(offset,true)!==0x04034b50)throw Error('表格文件已损坏。');const start=offset+30+view.getUint16(offset+26,true)+view.getUint16(offset+28,true);if(start+compressed>data.length)throw Error('表格文件不完整。');let bytes=data.subarray(start,start+compressed);if(method===8){if(typeof DecompressionStream==='undefined')throw Error('当前浏览器不支持XLSX解压，请另存为CSV导入。');let stream;try{stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))}catch{throw Error('当前浏览器不支持XLSX解压，请另存为CSV导入。')}const reader=stream.getReader(),chunks=[];let length=0;while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>25*1024*1024){await reader.cancel();throw Error('表格解压内容过大。')}chunks.push(value)}bytes=new Uint8Array(length);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length}}else if(method!==0)throw Error('不支持此表格压缩格式，请另存为CSV导入。');return new TextDecoder().decode(bytes)}
 const book=xml(await read('xl/workbook.xml')),sheet=nodes(book,'sheet')[0];if(!sheet)throw Error('表格中没有工作表。');const id=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');const relations=xml(await read('xl/_rels/workbook.xml.rels'));const relation=nodes(relations,'Relationship').find(el=>el.getAttribute('Id')===id);if(!relation||relation.getAttribute('TargetMode')==='External')throw Error('不支持外部工作表。');const sheetPath=new URL(relation.getAttribute('Target'),'https://xlsx.local/xl/workbook.xml').pathname.slice(1);
 const sharedXML=await read('xl/sharedStrings.xml',true),shared=sharedXML?nodes(xml(sharedXML),'si').map(cellText):[];
 const rows=[];for(const row of nodes(xml(await read(sheetPath)),'row')){const result=[];for(const c of nodes(row,'c')){const address=c.getAttribute('r')||'',letters=address.match(/^[A-Z]+/i)?.[0];if(!letters)continue;let column=0;for(const ch of letters.toUpperCase())column=column*26+ch.charCodeAt(0)-64;if(column>50)continue;const type=c.getAttribute('t'),raw=nodes(c,'v')[0]?.textContent||'';result[column-1]={value:type==='s'?(shared[Number(raw)]??''):type==='inlineStr'?cellText(c):raw,type:type||'n',formula:nodes(c,'f').length>0}}rows.push(result);if(rows.length>10005)throw Error('工作表行数过多，请最多填写1000组。')}return rows;
}
function fromRows(rows){
 const nonempty=rows.filter(row=>row.some(c=>String(c?.value??'').trim()));if(!nonempty.length)throw Error('导入文件为空。');
 const header=nonempty.shift().map(c=>String(c?.value??'').trim()),vinColumns=[],phoneColumns=[];header.forEach((name,i)=>{if(name.toUpperCase()==='VIN')vinColumns.push(i);if(['手机号','手机号码'].includes(name))phoneColumns.push(i)});if(vinColumns.length!==1||phoneColumns.length!==1)throw Error('表头必须包含唯一的“VIN”和“手机号”两列，请使用下载的模板。');
 if(!nonempty.length)throw Error('模板尚未填写，请先填写VIN和手机号。');const vins=[],phones=[];
 nonempty.forEach((row,i)=>{const vin=row[vinColumns[0]],phone=row[phoneColumns[0]];if(!String(vin?.value??'').trim()&&!String(phone?.value??'').trim())throw Error('第'+(i+2)+'行未填写VIN和手机号。');if(vin?.formula||phone?.formula)throw Error('第'+(i+2)+'行含公式，请将VIN和手机号粘贴为文本值。');if(vin?.type==='n'&&String(vin.value).trim())throw Error('第'+(i+2)+'行VIN须为文本，请按模板文本格式重新填写，避免Excel长数字精度损失。');let p=String(phone?.value??'').trim();if(phone?.type==='n'&&p&&Number.isSafeInteger(Number(p)))p=String(Number(p));vins.push(vin?.value??'');phones.push(p)});return pairs(vins,phones);
}
function open(activity,card){
 const dialog=document.querySelector('#report-dialog');dialog.classList.add('test-send-dialog');let active=true,busy=false,generation=0;
 dialog.innerHTML='<div class="dialog-heading"><h2>测试发放</h2><button type="button" class="close" aria-label="关闭">×</button></div><form id="test-send-form"><p>卡券id: '+esc(card)+'</p><p>测试VIN与手机号，查看对应用户是否收到卡券</p><p class="test-send-hint">VIN和手机号均支持多个，用英文逗号或换行分隔；第1个VIN对应第1个手机号，依次一一对应。</p><label class="test-send-field"><span><i>*</i> VIN：</span><textarea class="text-input" name="vins" rows="3" placeholder="请输入VIN，多个用英文逗号隔开" spellcheck="false"></textarea></label><label class="test-send-field"><span><i>*</i> 手机号：</span><textarea class="text-input" name="phones" rows="3" placeholder="请输入手机号，多个用英文逗号隔开" inputmode="tel"></textarea></label><div class="test-send-import"><a class="button secondary" href="assets/test-delivery-template.xlsx" download="测试发放VIN手机号导入模板.xlsx">下载模板</a><button type="button" class="secondary" data-import>导入</button><input type="file" accept=".xlsx,.csv" hidden><span>支持XLSX、UTF-8 CSV，最大5MB，最多1000组；读取第一个工作表。</span></div><div class="test-send-feedback" role="status" aria-live="polite" hidden></div><div class="test-send-preview" hidden></div><p class="test-send-hint">当前为原型演示，仅校验和展示配对结果，不执行真实发券。</p><div class="dialog-actions"><button type="submit">确定发放</button><button type="button" class="secondary" data-cancel>取消</button></div></form>';
 const form=dialog.querySelector('form'),file=form.querySelector('input[type=file]'),feedback=form.querySelector('.test-send-feedback'),preview=form.querySelector('.test-send-preview'),submit=form.querySelector('[type=submit]');
 const message=(text,error=false)=>{feedback.hidden=false;feedback.textContent=text;feedback.classList.toggle('error',error)};
 const showPairs=items=>{preview.hidden=false;preview.innerHTML='<p>已配对 '+items.length+' 组（按填写／导入顺序）</p><div class="test-send-pair-scroll"><table><thead><tr><th>序号</th><th>VIN</th><th>手机号</th></tr></thead><tbody>'+items.map((item,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(item.vin)+'</td><td>'+esc(item.phone)+'</td></tr>').join('')+'</tbody></table></div>'};
 const close=()=>dialog.close();dialog.querySelector('.close').onclick=close;form.querySelector('[data-cancel]').onclick=close;
 dialog.addEventListener('close',()=>{active=false;generation++;dialog.classList.remove('test-send-dialog')},{once:true});
 form.querySelector('[data-import]').onclick=()=>{file.value='';file.click()};
 file.onchange=async()=>{const selected=file.files[0];if(!selected)return;const token=++generation;busy=true;submit.disabled=true;message('正在读取导入文件…');try{if(selected.size>5*1024*1024)throw Error('文件超过5MB，请缩小后导入。');const extension=selected.name.split('.').pop().toLowerCase();if(!['xlsx','csv'].includes(extension))throw Error('请选择XLSX或CSV文件。');const rows=extension==='xlsx'?await xlsx(selected):csv(await selected.text());const items=fromRows(rows);if(!active||token!==generation)return;form.elements.vins.value=items.map(p=>p.vin).join(',');form.elements.phones.value=items.map(p=>p.phone).join(',');showPairs(items);message('已导入 '+items.length+' 组，VIN与手机号已按表格行顺序一一对应回填。')}catch(error){if(active&&token===generation)message(error.message||'导入失败，请使用下载的模板。',true)}finally{if(active&&token===generation){busy=false;submit.disabled=false}}};
 for(const name of ['vins','phones'])form.elements[name].oninput=()=>{preview.hidden=true;feedback.hidden=true;generation++;if(busy){busy=false;submit.disabled=false}};
 form.onsubmit=e=>{e.preventDefault();if(busy)return;try{const items=pairs(tokens(form.elements.vins.value),tokens(form.elements.phones.value));showPairs(items);message('已完成 '+items.length+' 组VIN与手机号配对校验，原型未执行真实发券。')}catch(error){preview.hidden=true;message(error.message,true)}};
 dialog.showModal();form.elements.vins.focus();
}
window.ReportTestSend={open};
})();
