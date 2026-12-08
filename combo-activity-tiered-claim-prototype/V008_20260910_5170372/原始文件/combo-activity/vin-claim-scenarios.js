(function () {
  'use strict';
  var data=window.StateBoardData;
  var resultSection=data.sections.find(function(s){return s.id==='results';});
  resultSection.height=3820;
  resultSection.subtitle='原有五种结果状态，以及同VIN限领与库存不足的三种领取场景';
  data.version='20261208-claim-failure-dialogs';
  var cases=[
    {id:'vin-limit-two',limit:2,x:1930,title:'场景一 · VIN限领2张',description:'A已领1张，B快捷绑车同一VIN后，仍可再领1张。',rule:'R18',
      ruleTitle:'VIN限领2张 · B可领取',text:'A与B绑定同一VIN，A已领1张、B本人未领。B显示立即领取，领取成功后VIN累计2张，按钮改为查看卡券且仅展示，不展开卡包。'},
    {id:'vin-limit-one',limit:1,x:3050,title:'场景二 · VIN限领1张',description:'默认展示VIN限领失败弹窗；卡券按钮置灰并显示失败原因。',failure:'vin',rule:'R19',
      ruleTitle:'VIN限领1张 · 默认失败',text:'默认弹出当前卡券名称对应的领取失败提示。点击我知道了仅关闭弹窗；列表按钮置灰为领取失败，下方显示“已被他人领取，每车限领一张”，不再提供立即领取或超限toast。'},
    {id:'stock-empty',limit:2,x:4170,title:'场景三 · 卡券库存不足',description:'默认展示库存不足弹窗；失败卡券仅作展示，不可领取。',failure:'stock',rule:'R20',
      ruleTitle:'库存不足 · 默认失败',text:'默认弹窗标题读取当前卡券名称，内容“库存不足，卡券已领完～”。我知道了关闭弹窗；列表按钮置灰为领取失败，下方显示“库存不足，卡券已领完”，不增加领取记录或扣库存。'}
  ];
  cases.forEach(function(c){
    data.nodes.push({id:c.id,type:'vin-claim',title:c.title,description:c.description,x:c.x,y:4380,width:340,height:1080,sectionId:'results',vinLimit:c.limit,failureReason:c.failure||''});
    data.annotations.push({id:c.rule,nodeId:c.id,x:c.x+370,y:4380,width:310,title:c.ruleTitle,text:c.text,functions:'领取结果场景 · 当前确认规则',status:'2026-12-07 用户确认',pending:''});
  });
  data.edges.push(
    {id:'E14',from:'bound-folded',to:'vin-limit-two',fromSide:'bottom',toSide:'top',fromRatio:.5,points:[{x:2100,y:4260}],label:'B快捷绑车同一VIN\nVIN限领2张',labelX:2100,labelY:4190},
    {id:'E15',from:'bound-folded',to:'vin-limit-one',fromSide:'bottom',toSide:'top',fromRatio:.75,points:[{x:2185,y:4310},{x:3220,y:4310}],label:'同VIN已被他人领取\n默认失败弹窗',labelX:2780,labelY:4310},
    {id:'E16',from:'bound-folded',to:'stock-empty',fromSide:'bottom',toSide:'top',fromRatio:.9,points:[{x:2236,y:4340},{x:4340,y:4340}],label:'库存不足\n默认失败弹窗',labelX:3920,labelY:4340}
  );
  function mount(card,node){
    var vin='LGB******1234',currentUser='B',coupon={name:'车辆养护优惠券'},failed=!!node.failureReason,stockFailure=node.failureReason==='stock';
    function initialRecords(){return stockFailure?[]:[{user:'A',vin:vin,count:1}];}
    var records=initialRecords(),timer;
    var failureHint=stockFailure?'库存不足，卡券已领完':'已被他人领取，每车限领一张';
    var dialogCopy=stockFailure?'库存不足，卡券已领完～':'该 VIN 已在其他手机领取卡券，每台车限领 1 张，不可重复领取';
    var surface=document.createElement('div');surface.className='vin-case-surface';
    surface.innerHTML='<section class="vin-phone" aria-label="'+node.title+'交互演示">'+
      '<header class="vin-phone-header"><span aria-hidden="true">‹</span><strong>领取结果</strong><span aria-hidden="true">•••</span></header>'+
      '<div class="vin-result-summary"><span class="vin-result-symbol" aria-hidden="true">'+(failed?'!':'券')+'</span><div><h4 data-vin-heading></h4><p data-vin-summary></p></div></div>'+
      '<div class="vin-vehicle"><span>当前用户：B用户 · 139****0002</span><strong>已绑定车辆 · '+vin+'</strong><small>通过快捷绑车进入 · 绑车级</small></div>'+
      '<section class="vin-coupon-section"><h4>车主专享养护礼</h4><div class="vin-coupon"><div><strong>50<small>元</small></strong><b data-coupon-name></b><span>满300元可用</span></div><div class="vin-coupon-actions"><button data-vin-claim type="button">立即领取</button><small class="vin-failure-hint" data-failure-hint hidden></small></div></div></section>'+
      '<p class="vin-customer-hint">优惠券仅示意，请以卡包实际到账为准</p><div class="vin-case-toast" role="status" aria-live="polite" hidden></div>'+
      '<div class="vin-failure-overlay" data-failure-overlay hidden><section class="vin-failure-dialog" role="dialog" aria-label="领取失败提示"><span class="vin-failure-symbol" aria-hidden="true">!</span><h4 data-failure-title></h4><p data-failure-copy></p><button data-dismiss-failure type="button">我知道了</button></section></div></section>'+
      '<section class="vin-review"><h4>场景核对</h4><p>'+(stockFailure?'当前卡券库存为0，B用户尚未领取；失败后不扣库存、不增加领取记录。':'A用户已绑车并领取1张；B用户绑定同一VIN，本人尚未领取。')+'</p>'+
      '<dl><div><dt>'+(stockFailure?'剩余库存':'VIN限领')+'</dt><dd>'+(stockFailure?'0':node.vinLimit)+'张</dd></div><div><dt>A用户已领</dt><dd>'+(stockFailure?'0':'1')+'张</dd></div><div><dt>B用户已领</dt><dd data-vin-user-count>0张</dd></div><div><dt>VIN累计</dt><dd data-vin-total></dd></div></dl>'+
      '<p class="vin-review-rule">'+(failed?'默认显示领取失败弹窗，关闭后失败券仍只作展示，不可点击领取。':'按钮按B本人领取记录展示，点击时校验VIN总限额。领取后查看卡券只作展示。')+'</p>'+
      '<div class="vin-review-actions"><button data-vin-reset type="button">重置本场景</button>'+cases.map(function(c,i){return '<button data-case-target="'+c.id+'" type="button"'+(node.id===c.id?' aria-current="true"':'')+'>场景'+['一','二','三'][i]+'</button>';}).join('')+'</div></section>';
    card.append(surface);
    var button=surface.querySelector('[data-vin-claim]'),toast=surface.querySelector('.vin-case-toast'),overlay=surface.querySelector('[data-failure-overlay]');
    surface.querySelector('[data-coupon-name]').textContent=coupon.name;
    surface.querySelector('[data-failure-title]').textContent='【'+coupon.name+'】领取失败';
    surface.querySelector('[data-failure-copy]').textContent=dialogCopy;
    surface.querySelector('[data-failure-hint]').textContent=failureHint;
    function userCount(){return records.filter(function(r){return r.user===currentUser&&r.vin===vin;}).reduce(function(n,r){return n+r.count;},0);}
    function vinCount(){return records.filter(function(r){return r.vin===vin;}).reduce(function(n,r){return n+r.count;},0);}
    function feedback(message){clearTimeout(timer);toast.textContent=message;toast.hidden=false;timer=setTimeout(function(){toast.hidden=true;},4500);}
    function render(){
      var count=userCount();button.textContent=failed?'领取失败':count?'查看卡券':'立即领取';button.disabled=failed||!!count;
      button.classList.toggle('is-failed',failed);surface.querySelector('[data-failure-hint]').hidden=!failed;
      surface.querySelector('[data-vin-heading]').textContent=failed?'卡券领取失败':count?'领取成功':'专属优惠待领取';
      surface.querySelector('[data-vin-summary]').textContent=failed?failureHint:count?'好礼已放入您的卡包，本次到账1张卡券':'完成快捷绑车，领取后可在卡包查看';
      surface.querySelector('[data-vin-user-count]').textContent=count+'张';surface.querySelector('[data-vin-total]').textContent=vinCount()+'/'+node.vinLimit+'张';
      card.dataset.vinCount=String(vinCount());card.dataset.currentUserCount=String(count);
    }
    button.addEventListener('click',function(){if(failed||userCount())return;if(vinCount()+1>node.vinLimit)return;records.push({user:currentUser,vin:vin,count:1});render();feedback('领取成功，1张卡券已放入您的卡包');});
    surface.querySelector('[data-dismiss-failure]').addEventListener('click',function(){overlay.hidden=true;});
    surface.querySelector('[data-vin-reset]').addEventListener('click',function(){records=initialRecords();clearTimeout(timer);toast.hidden=true;overlay.hidden=!failed;render();});
    surface.querySelectorAll('[data-case-target]').forEach(function(b){b.addEventListener('click',function(){window.StateBoard.focusNode(b.getAttribute('data-case-target'));});});
    render();overlay.hidden=!failed;
  }
  window.VinClaimScenarios={mount:mount};
  var entry=document.getElementById('vin-cases-toggle');if(entry)entry.addEventListener('click',function(){window.StateBoard.focusNode('vin-limit-two');});
})();
