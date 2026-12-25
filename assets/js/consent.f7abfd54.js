
/* ═══════════════ 合规功能 JS ═══════════════ */
// ── 同意横幅 ──
(function(){
  var banner=document.getElementById('consent-banner');
  if(!banner)return;
  if(!localStorage.getItem('cssd_consent')){
    setTimeout(function(){banner.classList.add('show');},1200);
  }
})();
function acceptConsent(){
  localStorage.setItem('cssd_consent','accepted');
  localStorage.setItem('cssd_consent_ts',Date.now());
  var b=document.getElementById('consent-banner');
  if(b){b.classList.remove('show');setTimeout(function(){b.style.display='none';},500);}
}
function dismissConsent(){
  var b=document.getElementById('consent-banner');
  if(b){b.classList.remove('show');setTimeout(function(){b.style.display='none';},500);}
}

// ── 隐私政策弹窗 ──
function openPrivacyModal(section){
  var m=document.getElementById('privacy-modal');
  if(!m)return;
  m.classList.add('on');
  document.body.style.overflow='hidden';
  if(section==='data'){
    setTimeout(function(){
      var el=document.getElementById('pv-section-data');
      if(el)el.scrollIntoView({behavior:'smooth'});
    },100);
  } else {
    m.scrollTop=0;
  }
}
function closePrivacyModal(){
  var m=document.getElementById('privacy-modal');
  if(m)m.classList.remove('on');
  document.body.style.overflow='';
}
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){closePrivacyModal();closeClaimModal();}
});

// ── 认领/纠错弹窗 ──
var _claimFormHTML=''; // 初始表单HTML缓存
window.addEventListener('load',function(){
  var body=document.getElementById('claim-modal-body');
  if(body)_claimFormHTML=body.innerHTML;
});
function openClaimModal(scholarId){
  var m=document.getElementById('claim-modal');
  if(!m)return;
  // 若之前已提交（显示成功状态），先恢复表单
  var body=document.getElementById('claim-modal-body');
  if(body&&_claimFormHTML&&body.querySelector('.claim-success')){
    body.innerHTML=_claimFormHTML;
  }
  // 如果传入了学者ID，预填姓名和机构
  if(scholarId){
    var scFound=(typeof S!=='undefined')?S.find(function(x){return String(x.id)===String(scholarId);}):null;
    if(scFound){
      var nameEl=document.getElementById('claim-name');
      var instEl=document.getElementById('claim-inst');
      var typeEl=document.getElementById('claim-type');
      if(nameEl)nameEl.value=scFound.n;
      if(instEl)instEl.value=scFound.institution;
      if(window.__cssdLazyOpts)window.__cssdLazyOpts.ensure('claim-type');
      if(typeEl)typeEl.value='correct';
    }
  }
  m.classList.add('on');
  document.body.style.overflow='hidden';
}
function closeClaimModal(){
  var m=document.getElementById('claim-modal');
  if(m)m.classList.remove('on');
  document.body.style.overflow='';
}
function submitClaim(){
  var type=document.getElementById('claim-type').value;
  var name=document.getElementById('claim-name').value.trim();
  var inst=document.getElementById('claim-inst').value.trim();
  var email=document.getElementById('claim-email').value.trim();
  var desc=document.getElementById('claim-desc').value.trim();
  if(!type||!name||!inst||!email||!desc){
    alert('请填写所有必填项（标 * 字段）');return;
  }
  if(!/[@]/.test(email)){alert('请填写有效的邮箱地址');return;}
  // 记录申请（实际部署时可替换为 API 调用）
  var record={type:type,name:name,inst:inst,email:email,desc:desc,ts:new Date().toISOString()};
  var history=JSON.parse(localStorage.getItem('cssd_claims')||'[]');
  history.push(record);
  localStorage.setItem('cssd_claims',JSON.stringify(history));
  // 显示成功状态
  var body=document.getElementById('claim-modal-body');
  if(body){
    body.innerHTML='<div class="claim-success">'
      +'<div class="cs-icon">✅</div>'
      +'<h4>申请已提交</h4>'
      +'<p>感谢您的反馈！我们将通过 <b>'+email+'</b> 与您联系核实身份，处理周期为 <b>15个工作日内</b>。</p>'
      +'<p style="margin-top:10px;color:#475569;font-size:.7rem;">申请编号：CSSD-'+Date.now().toString(36).toUpperCase()+'</p>'
      +'<button onclick="closeClaimModal()" style="margin-top:20px;padding:9px 28px;border-radius:8px;border:none;background:linear-gradient(135deg,#14476E,#5b21b6);color:#fff;font-size:.8rem;font-weight:600;cursor:pointer;font-family:inherit;">关闭</button>'
      +'</div>';
  }
}
