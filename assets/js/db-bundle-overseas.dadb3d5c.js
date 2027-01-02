/* === assets/js/v46-45-nav-polish-js.ab139c03.js === */

(function(){
  var VERSION='v4.6-87';
  function ready(fn){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});
    else fn();
  }
  function setButtonLabel(selector,label){
    var btn=document.querySelector(selector);
    if(!btn)return;
    var svg=btn.querySelector('svg');
    btn.childNodes.forEach(function(node){
      if(node.nodeType===3)node.nodeValue='';
    });
    btn.insertBefore(document.createTextNode(label+' '),svg||null);
  }
  function patch(){
    document.documentElement.classList.add('cssd-v46-45');
    if(document.body)document.body.classList.add('cssd-v46-45');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el||!el.textContent)return;
      el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
    setButtonLabel('#ndd-deg>.ndd-t','学位点');
    setButtonLabel('#ndd-journal>.ndd-t','资源');
    setButtonLabel('#ndd-founders>.ndd-t','奠基人');
    var news=document.getElementById('nb-academicnews');
    if(news)news.textContent='动态';
    var projects=document.getElementById('nb-projects');
    if(projects)projects.textContent='项目';
  }
  ready(function(){
    /* v4.6-53: 移除原6个setTimeout，仅执行一次 */
    patch();
  });
})();
;

/* === assets/js/v46-45-final-version-js.2f26a7ce.js === */

(function(){
  /* v4.6-53: 仅执行一次，不再启动 setInterval 反复覆盖 */
  function force(){
    document.documentElement.classList.add('cssd-v46-45');
    if(document.body)document.body.classList.add('cssd-v46-45');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',force,{once:true});
  else force();
})();
;

/* === assets/js/v46-46-overseas-js.2c443c9e.js === */

(function(){
  var VERSION='v4.6-87';
  var DATA=[
    {"id":"A001","cn":"顾湘丽","en":"Xiangli Gu","title":"Associate Professor","univ":"University of Texas at Arlington","role":"Past President(前任会长 2026-2027；2025-2026 会长)","field":"体育活动与健康促进","source":"2025 ICSPAH Newsletter / icspah.org","cred":"A-官方文件确认"},
    {"id":"A002","cn":"付优","en":"You Fu","title":"Associate Professor","univ":"University of Nevada, Reno","role":"President-Elect(候任会长 2025-2026)","field":"身体活动、久坐与健康促进","source":"2025 ICSPAH Newsletter；University of Nevada, Reno 官方主页","cred":"A-官方文件确认"},
    {"id":"A003","cn":"张建辉","en":"James J. Zhang","title":"Professor","univ":"University of Georgia","role":"Past President(前任会长)兼提名委员会主席","field":"体育管理","source":"2025 ICSPAH Newsletter","cred":"A-官方文件确认"},
    {"id":"A004","cn":"王宝福","en":"Baofu Wang","title":"Assistant Professor","univ":"SUNY Cortland","role":"Secretary(秘书 2026-2027)；2024-25 Early Career Research Award；终身会员(2022)","field":"体育教师教育(PETE)","source":"2025/2023 Newsletter","cred":"A-官方文件确认"},
    {"id":"A005","cn":"邓安琪","en":"Anqi Deng","title":"Assistant Professor","univ":"University of Arkansas","role":"Treasurer(财务长 2026-2027)","field":"体育教学、身体活动干预与青少年健康","source":"University of Arkansas HHPR / BRIDGE Lab 官方页；ICSPAH 2026-2027 执委会","cred":"A-官方主页确认"},
    {"id":"A006","cn":"刘静文","en":"Jingwen Liu","title":"Associate Professor","univ":"California State University, Fullerton","role":"Business Manager(业务主管 2026-2027)","field":"体育教师教育、教师身份与体育教学","source":"ICSPAH 2026-2027 执委会；CSUF Kinesiology / CSUF News 官方页","cred":"A-官方主页确认"},
    {"id":"A007","cn":"吴彩访","en":"Caifang Wu","title":"Ph.D. Student","univ":"University of Texas at Arlington","role":"Student Representative(学生代表 2025-2026)兼简报委员","field":"儿童青少年疾病与认知功能障碍干预","source":"2025 ICSPAH Newsletter；ICSPAH 官网中文页","cred":"A-官方文件确认"},
    {"id":"A008","cn":"陈蔚云","en":"Weiyun Chen","title":"Associate Professor","univ":"University of Michigan","role":"Past President(2023-2024)；微信讲座组织者","field":"体育课程与教学、青少年健康","source":"2025/2023 Newsletter","cred":"A-官方文件确认"},
    {"id":"A009","cn":"李卫东","en":"Weidong Li","title":"Professor","univ":"Ohio State University","role":"Past President(2022-2023)；终身会员(2013)；NAK Fellow #653","field":"学生动机、体重歧视、生活方式干预","source":"Ohio State EHE 官方教师页（person/li.832）；2025/2023 Newsletter","cred":"A-官方文件确认"},
    {"id":"A010","cn":"沈波","en":"Bo Shen","title":"Professor of Physical Education and Physical Activity Leadership","univ":"Wayne State University","role":"ICSPAH 前会长；SHAPE America Research Fellow；IJPAH 主编","field":"动机、体育课程教学、身体活动干预、适应性体育(ASD)","source":"Wayne State 官方主页（education.wayne.edu/profile/av4286）","cred":"A-官方主页确认","ph":"assets/overseas/bo_shen.webp","url":"https://education.wayne.edu/profile/av4286"},
    {"id":"A011","cn":"刘继领","en":"Jiling Liu","title":"Clinical Associate Professor, Associate Department Head for Graduate Studies","univ":"Texas A&M University","role":"Secretary(秘书长 2021-2025)；终身会员","field":"体育教学、自我调节学习、测量与评价","source":"Texas A&M Education 官方目录与官方履历；2025/2023 Newsletter","cred":"A-官方主页确认"},
    {"id":"A012","cn":"张晓霞","en":"Xiaoxia Zhang","title":"Assistant Professor","univ":"West Virginia University","role":"President(会长 2026-2027)；Treasurer(财务长 2022-2025)；终身会员","field":"体育测量、健康促进","source":"2025/2023 Newsletter","cred":"A-官方文件确认(原属 Centenary College of Louisiana)"},
    {"id":"A013","cn":"白洋","en":"Yang Bai","title":"Associate Professor","univ":"University of Utah","role":"Business Manager(业务主管 2022-2025)","field":"身体活动测量与评价、健康促进","source":"University of Utah Faculty Profile；2025/2023 Newsletter","cred":"A-官方主页确认"},
    {"id":"A018","cn":"关红卫","en":"Hongwei Guan","title":"Tenured Professor","univ":"Ithaca College","role":"ICSPAH 杰出服务奖(2010/2016/2024)","field":"运动行为、动作行为","source":"Ithaca College 官方主页","cred":"A-官方文件确认"},
    {"id":"A019","cn":"张涛","en":"Tao Zhang","title":"Professor","univ":"University of North Texas","role":"NAK Fellow #666；SHAPE 南区候任主席","field":"儿童青少年运动发展、身体活动干预","source":"2025 Newsletter; SHAPE","cred":"A-官方文件确认"},
    {"id":"A020","cn":"张松宁","en":"Songning Zhang","title":"Professor","univ":"University of Tennessee, Knoxville","role":"NAK Fellow #658","field":"运动生物力学、运动医学","source":"2025 ICSPAH Newsletter","cred":"A-官方文件确认"},
    {"id":"A021","cn":"高赞","en":"Zan Gao","title":"Professor and Department Head","univ":"University of Tennessee, Knoxville","role":"NAK Fellow #633；ICSPAH 会员(2006 起)","field":"身体活动与健康、可穿戴/VR/AI 干预","source":"2025 Newsletter; Zan Gao CV","cred":"A-官方文件确认(曾在 University of Minnesota)"},
    {"id":"A022","cn":"安若鹏","en":"Ruopeng An","title":"Professor","univ":"New York University","role":"2025 年会主旨报告人","field":"肥胖流行病学、AI 与公共卫生","source":"2025 ICSPAH Newsletter","cred":"B-年会/讲座记录确认"},
    {"id":"A024","cn":"朱为模","en":"Weimo Zhu","title":"Professor","univ":"University of Illinois at Urbana-Champaign","role":"微信讲座主讲(儿童身体活动测量与评价)","field":"体育测量与评价","source":"2023 Newsletter; RQES","cred":"B-讲座记录确认"},
    {"id":"A025","cn":"于冰","en":"Bing Yu","title":"Professor","univ":"University of North Carolina at Chapel Hill","role":"微信讲座主讲(竞技体育科技)","field":"运动生物力学","source":"2023 ICSPAH Newsletter","cred":"B-讲座记录确认"},
    {"id":"A027","cn":"孙海春","en":"Haichun Sun","title":"Professor","univ":"University of South Florida","role":"微信讲座主讲嘉宾","field":"体育教学、身体活动","source":"2023 ICSPAH Newsletter","cred":"B-讲座记录确认"},
    {"id":"A033","cn":"陈昂","en":"Ang Chen","title":"Professor","univ":"University of North Carolina at Greensboro","role":"社群核心成员；AAHPERD Research Fellow","field":"K-12 体育学习、动机、体育素养、课程干预","source":"UNCG 主页; RQES 会议","cred":"B-社群/会议确认"},
    {"id":"A034","cn":"向萍","en":"Ping Xiang","title":"Professor","univ":"Texas A&M University","role":"体育教学法资深学者(常与李卫东/张涛合作发表)","field":"成就动机、跨文化比较、PETE","source":"TAMU 主页; RQES 会议","cred":"B-社群/会议确认"},
    {"id":"A035","cn":"邓晓芬","en":"Xiaofen Deng Hamilton (Keating)","title":"Professor","univ":"University of Texas at Austin","role":"President-Elect(候任会长 2026-2027)；社群核心成员","field":"健身教育、K-16 身体活动促进、PETE 技术","source":"UT Austin 主页","cred":"B-社群确认"},
    {"id":"A036","cn":"黄超群","en":"Chaoqun Huang","title":"Associate Professor","univ":"Wayland Baptist University","role":"会议合作发表(曾在 University of Utah)","field":"体育教学","source":"RQES 会议记录","cred":"C-需进一步核实"},
    {"id":"A037","cn":"陈森林","en":"Senlin Chen","title":"Professor","univ":"Louisiana State University","role":"社群核心成员(王宝福博导)","field":"体育教学、体育素养","source":"2023 Newsletter; LSU","cred":"B-社群确认"}
  ];
  window.CSSD_OVERSEAS_SCHOLARS=DATA;
  /* 快照首批名单的高校/方向/可信度：晚到脚本（v46-49）会向共享数组 push 追加记录，
     下拉选项需保持与开机首帧一致，不能在首次聚焦时读到被扩充后的合并名单。 */
  /* 选项取自完整名录：后续脚本会往 CSSD_OVERSEAS_SCHOLARS 追加学者，不能在此处提前快照 */
  function _ovAll(){return window.CSSD_OVERSEAS_SCHOLARS||DATA;}
  function _ovUnivs(){return unique(_ovAll().map(function(d){return d.univ;}));}
  function _ovFields(){return unique(_ovAll().map(function(d){return fieldBucket(d.field);}));}
  var _OV_CRED_SNAP=['A','B','C'];
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function norm(s){return String(s||'').toLowerCase();}
  function unique(arr){return Array.from(new Set(arr.filter(Boolean))).sort(function(a,b){return String(a).localeCompare(String(b),'zh-Hans-CN');});}
  function credClass(v){return /^C/.test(v)?'c':(/^B/.test(v)?'b':'');}
  function fieldBucket(v){
    v=String(v||'');
    if(/管理|公共卫生|流行病/.test(v))return '管理与公共健康';
    if(/生物力学|医学|康复|测量|评价|动作|行为/.test(v))return '运动人体科学';
    if(/教学|课程|PETE|体育教育|教师教育|素养|K-12|动机/.test(v))return '体育教育与教学';
    if(/身体活动|健康|干预|肥胖|促进/.test(v))return '身体活动与健康促进';
    return '其他方向';
  }
  function buildView(){
    if(document.getElementById('vw-overseas'))return;
    var el=document.createElement('div');
    el.className='vw';
    el.id='vw-overseas';
    el.innerHTML='<section class="ov-page"><div class="ov-wrap">'+
      '<div class="ov-hero"><div class="ov-kicker">ICSPAH OVERSEAS CHINESE SCHOLARS</div>'+
      '<h2 class="ov-title cssd-h2v">海外华人体育学者</h2>'+
      '<p class="ov-lead">基于 ICSPAH 可信名单整理海外华人体育学者、任职高校、学术角色、研究方向与信源可信度。该专题作为国际学术网络观察板块独立呈现，暂不并入国内 5,000+ 学者主库统计。</p>'+
      '<div class="ov-stats"><div class="ov-stat"><b>'+DATA.length+'</b><span>已导入学者</span></div><div class="ov-stat"><b>'+unique(DATA.map(function(d){return d.univ;})).length+'</b><span>海外高校/机构</span></div><div class="ov-stat"><b>'+DATA.filter(function(d){return /^A/.test(d.cred);}).length+'</b><span>A级官方文件确认</span></div><div class="ov-stat"><b>'+unique(DATA.map(function(d){return fieldBucket(d.field);})).length+'</b><span>研究方向聚类</span></div></div></div>'+
      '<div class="ov-panel"><div class="ov-tools"><input class="ov-input" id="ovQ" aria-label="搜索海外学者姓名、英文名、高校或方向" placeholder="搜索中文名、拼音、英文名、大学、方向、ICSPAH角色"><select class="ov-select" id="ovUniv" aria-label="按高校或机构筛选"><option value="">全部高校/机构</option></select><select class="ov-select" id="ovField" aria-label="按研究方向筛选"><option value="">全部研究方向</option></select><select class="ov-select" id="ovCred" aria-label="按可信度筛选"><option value="">全部可信度</option></select></div>'+
      '<div class="ov-meta"><span id="ovInfo"></span><button class="ov-reset" id="ovReset" type="button">重置筛选</button></div><div class="ov-list" id="ovList"></div><div class="ov-note">数据来源：ICSPAH 名单与各高校官方页面。标注“待核”或 C 级的记录，中文姓名等信息尚未经官方来源确认，仅供参考。</div></div>'+
      '</div></section>';
    document.body.appendChild(el);
  }
  function fillSelect(id,label,items){
    var s=document.getElementById(id);if(!s)return;
    s.innerHTML='<option value="">'+label+'</option>'+items.map(function(v){return '<option value="'+esc(v)+'">'+esc(v)+'</option>';}).join('');
  }
  function render(){
    var q=norm(document.getElementById('ovQ')&&document.getElementById('ovQ').value);
    var univ=document.getElementById('ovUniv')&&document.getElementById('ovUniv').value;
    var field=document.getElementById('ovField')&&document.getElementById('ovField').value;
    var cred=document.getElementById('ovCred')&&document.getElementById('ovCred').value;
    var rows=DATA.filter(function(d){
      var blob=norm([d.id,d.cn,d.en,d.title,d.univ,d.role,d.field,d.source,d.cred].join(' '));
      return (!q||blob.indexOf(q)>-1)&&(!univ||d.univ===univ)&&(!field||fieldBucket(d.field)===field)&&(!cred||String(d.cred).charAt(0)===cred);
    });
    var info=document.getElementById('ovInfo');if(info)info.innerHTML='当前显示 <b>'+rows.length+'</b> / '+DATA.length+' 位海外华人学者';
    var list=document.getElementById('ovList');if(!list)return;
    if(!rows.length){list.innerHTML='<div class="ov-empty">没有匹配的学者，请调整关键词或筛选条件。</div>';return;}
    list.innerHTML=rows.map(function(d){
      var cc=credClass(d.cred),bucket=fieldBucket(d.field);
      return '<article class="ov-card"><div><div class="ov-name">'+esc(d.cn)+'<small>'+esc(d.en)+' · '+esc(d.id)+'</small></div><div class="ov-role">'+esc(d.title)+'</div></div>'+
        '<div class="ov-main"><div class="ov-univ">'+esc(d.univ)+'</div><div class="ov-text">'+esc(d.role)+'</div><div class="ov-tags"><span class="ov-tag">'+esc(bucket)+'</span><span class="ov-tag">'+esc(d.field)+'</span></div></div>'+
        '<div class="ov-source"><div class="ov-cred-row"><span class="ov-cred '+cc+'">'+esc(String(d.cred).charAt(0))+'</span><span class="ov-cred-label">'+esc(d.cred)+'</span></div><div class="ov-src-line">信源：'+esc(d.source)+'</div></div></article>';
    }).join('');
  }
  function initFilters(){
    if(window.__cssdLazyOpts){
      window.__cssdLazyOpts.watch('ovUniv',function(){fillSelect('ovUniv','全部高校/机构',_ovUnivs());});
      window.__cssdLazyOpts.watch('ovField',function(){fillSelect('ovField','全部研究方向',_ovFields());});
      window.__cssdLazyOpts.watch('ovCred',function(){fillSelect('ovCred','全部可信度',_OV_CRED_SNAP);});
    }else{
      fillSelect('ovUniv','全部高校/机构',_ovUnivs());
      fillSelect('ovField','全部研究方向',_ovFields());
      fillSelect('ovCred','全部可信度',_OV_CRED_SNAP);
    }
    ['ovQ','ovUniv','ovField','ovCred'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener(id==='ovQ'?'input':'change',function(){if(!el.__cssdV49Bound)render();});});
    var reset=document.getElementById('ovReset');
    if(reset)reset.addEventListener('click',function(){['ovQ','ovUniv','ovField','ovCred'].forEach(function(id){var el=document.getElementById(id);if(el)el.value='';});render();});
  }
  function addNav(){
    if(document.getElementById('nb-overseas'))return;
    var li=document.createElement('li');
    li.innerHTML="<button class=\"nb\" id=\"nb-overseas\" onclick=\"go('overseas')\">海外</button>";
    var hat=document.getElementById('ndd-hat'), nm=document.querySelector('.nm');
    if(hat&&hat.parentNode)hat.parentNode.insertBefore(li,hat.nextSibling);
    else if(nm)nm.appendChild(li);
  }
  function addHomeEntry(){
    var grid=document.querySelector('.cnki-topic-grid');
    if(!grid||document.getElementById('homeOverseasEntry'))return;
    var a=document.createElement('button');
    a.type='button';a.className='cnki-topic-card';a.id='homeOverseasEntry';a.onclick=function(){go('overseas');};
    a.innerHTML='<b>海外华人学者</b><span>ICSPAH · 国际学术网络 · 可信度标记</span>';
    grid.appendChild(a);
  }
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-46');
    if(document.body)document.body.classList.add('cssd-v46-46');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(el&&el.textContent)el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
    if(document.body){
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
        var p=n.parentNode&&n.parentNode.nodeName;
        if(p==='SCRIPT'||p==='STYLE')return NodeFilter.FILTER_REJECT;
        return /[vV]4\.6-\d+/.test(n.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
      }});
      var nodes=[],node;
      while((node=walker.nextNode()))nodes.push(node);
      nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');});
    }
  }
  ready(function(){
    /* v4.6-53: 移除原8个setTimeout + setInterval，仅执行一次 */
    buildView();addNav();addHomeEntry();initFilters();patchVersion();
    if(location.hash==='#overseas'||location.search.indexOf('view=overseas')>-1)setTimeout(function(){if(window.go)go('overseas');},120);
  });
})();
;

/* === assets/js/v46-47-scholar-overseas-js.8192ca3e.js === */

(function(){
  var VERSION='v4.6-87';
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-47');
    if(document.body)document.body.classList.add('cssd-v46-47');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(el&&el.textContent)el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
    if(document.body){
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
        var p=n.parentNode&&n.parentNode.nodeName;
        if(p==='SCRIPT'||p==='STYLE')return NodeFilter.FILTER_REJECT;
        return /[vV]4\.6-\d+/.test(n.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
      }});
      var nodes=[],node;
      while((node=walker.nextNode()))nodes.push(node);
      nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');});
    }
  }
  function removeTopOverseas(){
    var btn=document.getElementById('nb-overseas');
    if(btn){
      var li=btn.closest&&btn.closest('li');
      if(li&&li.parentNode)li.parentNode.removeChild(li);
      else btn.remove();
    }
  }
  function goOverseas(){
    if(window.navCloseAll)window.navCloseAll();
    if(window.go)window.go('overseas');
  }
  window.cssdGoOverseas=goOverseas;
  function addScholarDropdownItem(){
    var grid=document.querySelector('#ndp-scholar .ndd-grid');
    if(!grid||document.getElementById('scholarOverseasNavItem'))return;
    var btn=document.createElement('button');
    btn.className='ndd-item';
    btn.id='scholarOverseasNavItem';
    btn.type='button';
    btn.onclick=goOverseas;
    btn.innerHTML='<span class="ndd-ico"></span><span class="ndd-info"><b>海外华人学者</b><small id="scholarOverseasNavCnt">ICSPAH · 国际学术网络</small></span>';
    grid.appendChild(btn);
  }
  function setBranchActive(active){
    document.querySelectorAll('.sch-branch-tab').forEach(function(b){
      const on=b.getAttribute('data-branch')===active;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
  }
  function addScholarBranchTabs(){
    var host=document.getElementById('scholarHeroTabs')||document.querySelector('#vw-scholars .phi');
    if(!host||document.getElementById('scholarBranchTabs'))return;
    var tabs=document.createElement('div');
    tabs.className='sch-branch-tabs';
    tabs.id='scholarBranchTabs';
    tabs.innerHTML='<button class="sch-branch-tab on" aria-pressed="true" data-branch="main" type="button"><span>国内学者目录</span><small id="schBranchDomesticCnt">—</small></button><button class="sch-branch-tab" aria-pressed="false" data-branch="overseas" type="button"><span>海外华人学者</span><small id="schBranchOverseasCnt">—</small></button><span class="sch-branch-note">海外板块作为学者目录下的独立分栏，不并入国内主库统计</span>';
    host.appendChild(tabs);
    var main=tabs.querySelector('[data-branch="main"]');
    var overseas=tabs.querySelector('[data-branch="overseas"]');
    if(main)main.addEventListener('click',function(){if(window.navGoScholars)window.navGoScholars('all');else if(window.go)window.go('scholars');});
    if(overseas)overseas.addEventListener('click',goOverseas);
  }
  function patchGoActive(){
    if(window.__cssdV47GoPatched||typeof window.go!=='function')return;
    var oldGo=window.go;
    window.go=function(name,opts){
      var ret=oldGo.apply(this,arguments);
      setTimeout(function(){setBranchActive(name==='overseas'?'overseas':'main');removeTopOverseas();},20);
      return ret;
    };
    window.__cssdV47GoPatched=true;
  }
  function patch(){
    patchVersion();
    removeTopOverseas();
    addScholarDropdownItem();
    addScholarBranchTabs();
    try{ if(window.cssdFillOverseasKpis) window.cssdFillOverseasKpis(); }catch(e){}
    patchGoActive();
    var ov=document.getElementById('vw-overseas');
    if(ov)ov.setAttribute('data-parent','scholars');
    if(location.hash==='#overseas'||location.search.indexOf('view=overseas')>-1)setTimeout(goOverseas,80);
    if(location.hash==='#scholars'||location.search.indexOf('view=scholars')>-1){
      setTimeout(function(){if(window.go)window.go('scholars');setBranchActive('main');},80);
    }
  }
  ready(function(){
    /* v4.6-53: 移除原9个setTimeout + setInterval，仅执行一次 */
    patch();
    if(location.hash==='#overseas'||location.search.indexOf('view=overseas')>-1)setTimeout(goOverseas,80);
    if(location.hash==='#scholars'||location.search.indexOf('view=scholars')>-1){
      setTimeout(function(){if(window.go)window.go('scholars');setBranchActive('main');},80);
    }
  });
})();
;

/* === assets/js/v46-48-overseas-profile-js.106c7967.js === */

(function(){
  var VERSION='v4.6-107';
  var profileBtnLabel=function(u){u=String(u||'').toLowerCase();if(u.indexOf('scholar.google.')>=0)return 'Scholar ↗';if(u.indexOf('researchgate.net')>=0)return 'ResearchGate ↗';return '官方主页 ↗';};
  var ENRICH={
    A001:{url:'https://www.uta.edu/academics/faculty/profile?username=xiangligu',url_status:'ok',url_checked_at:'2026-12-28',role:'Past President(前任会长 2026-2027；2025-2026 会长)',bio:'美国德州大学阿灵顿分校运动机能学系副教授，研究聚焦儿童青少年身体活动、健康促进与学校体育干预；现任 ICSPAH Past President（前任会长，2026–2027；2025–2026 年任会长）。',urlNote:'UTA 官方教师主页',nameSrc:[['ICSPAH 官网','https://www.icspah.org/'],['华东师范大学','https://tyxx.ecnu.edu.cn/skcxbase/ca/dc/c16726a183004/page.htm']]},
    A002:{url:'https://www.unr.edu/public-health/people/you-fu',url_status:'ok',url_checked_at:'2026-12-28',field:'身体活动、久坐与健康促进',bio:'内华达大学里诺分校公共卫生学院副教授，犹他大学运动与体育科学博士，本科、硕士毕业于北京体育大学。研究聚焦全生命周期身体活动行为、动作模式与健康结局，尤其关注儿童青少年；结合学校与社区干预及 YRBS、NHANES、BRFSS 等全美大型数据集，考察身体活动、久坐行为、动作能力与健康相关结局的关系。已发表同行评议论文70余篇，主持及参与外部与校内经费超过140万美元，其中包括美国环境保护署（EPA）资助项目；现任 ICSPAH President-Elect（候任会长，2025–2026）。',urlNote:'University of Nevada, Reno 官方主页'},
    A003:{url:'https://people.coe.uga.edu/james-jianhui-zhang/',url_status:'ok',url_checked_at:'2026-10-13',bio:'佐治亚大学教育学院教授，长期从事体育管理、体育组织与消费行为研究；曾任 ICSPAH 会长，兼提名委员会主席。',urlNote:'UGA COE directory（James Jianhui Zhang）',nameSrc:[['北京体育大学','https://www.bsu.edu.cn/xshd/e017ced8dc0d4e0b8d332ece7fae181b.htm'],['武汉理工大学','http://sports.whut.edu.cn/xkjs/dwjl/202407/t20240708_591030.shtml']]},
    A004:{url:'https://www2.cortland.edu/departments/physical-education/faculty-staff.dot',url_status:'ok',url_checked_at:'2026-12-28',role:'Secretary(秘书 2026-2027)；2024-25 Early Career Research Award；终身会员(2022)',bio:'纽约州立大学科特兰分校体育教育系助理教授，主要方向为体育教师教育、课程与教学，兼具 ICSPAH 秘书和早期职业研究奖记录；现任 ICSPAH Secretary（秘书，2026–2027）。',urlNote:'SUNY Cortland PE 教师名录（含 Baofu Wang）'},
    A005:{url:'https://hhpr.uark.edu/directory/uid/adeng/name/Anqi+Deng/',url_status:'ok',url_checked_at:'2026-12-28',title:'Assistant Professor of Exercise Science',field:'体育教学、身体活动干预与青少年健康',bio:'阿肯色大学教育与健康专业学院健康、人类表现与娱乐系运动科学助理教授，ICSPAH 2026–2027 财务长。获北卡罗来纳大学格林斯伯勒分校运动机能学博士学位，并在南卡罗来纳大学心理学系完成博士后研究、曾任研究助理教授；曾为职业羽毛球运动员。研究整合公共卫生、行为科学与技术，面向 K–12 青少年及教师、课后项目人员和家长设计整体性身体活动干预，关注身体素养、学校与社区社会动机氛围，以及生态瞬时评估（EMA）与即时自适应干预（JITAI）的应用。2026 年获近 10 万美元资助开展面向阿肯色州农村小学儿童的 Rural PLAY 项目。',urlNote:'University of Arkansas HHPR 官方目录；BRIDGE Lab 官方成员页',source:'University of Arkansas HHPR / BRIDGE Lab 官方页；ICSPAH 2026–2027 执委会'},
    A006:{url:'https://www.researchgate.net/profile/Jingwen-Liu-3',url_status:'ok',url_checked_at:'2026-12-28',title:'Associate Professor',field:'体育教师教育、教师身份与体育教学',bio:'加州州立大学富勒顿分校运动机能学系副教授（2025 年晋升），ICSPAH 2026–2027 业务主管（Business Manager）。获德州大学奥斯汀分校体育教师教育博士学位、佛罗里达州立大学运动心理学硕士学位、南京师范大学应用心理学学士学位；2019 年起任教于 CSUF，此前在 Henderson State University 任助理教授。研究聚焦体育教师培养、教师身份发展与职前体育教师信念，参与教师身份与动机（TIM）实验室工作，并开展学校体育干预、活跃课堂与健康体适能测评研究。',urlNote:'ResearchGate；CSUF 官方页面确认现职与 2025 年晋升',source:'ICSPAH 2026–2027 执委会；CSUF Kinesiology / CSUF News 官方页'},
    A007:{url:'https://mpaelab.uta.edu/lab-members/',url_status:'ok',url_checked_at:'2026-10-13',bio:'德州大学阿灵顿分校运动机能学系博士生，M&PAE 实验室成员；2025–2026 年任 ICSPAH Student Representative（学生代表）兼简报委员。研究关注儿童青少年疾病与认知功能障碍的干预。',urlNote:'UTA MPAE Lab 成员页',nameSrc:[['ICSPAH 官网','https://www.icspah.org/'],['ICSPAH 2025 会议手册','https://static1.squarespace.com/static/61a56f652b6f1364f43a7af5/t/6853c2b63b53ca32c91fb67a/1750319800662/2025ICSPAH%E5%9B%BD%E9%99%85%E7%A0%94%E8%AE%A8%E4%BC%9A%E4%BC%9A%E8%AE%AE%E6%89%8B%E5%86%8C-%E4%B8%AD%E6%96%87%E7%89%88.pdf']]},
    A008:{url:'https://scholar.google.com/citations?user=x9ugZ4oAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',bio:'密歇根大学运动机能学院副教授，研究集中在体育课程与教学、青少年健康、身体活动促进和学校体育学习。',urlNote:'Google Scholar'},
    A009:{url:'https://ehe.osu.edu/directory/person/li.832',url_status:'ok',url_checked_at:'2026-11-18',bio:'俄亥俄州立大学教育与人类生态学院教授，研究方向包括学生动机、体重污名、体育课程和生活方式干预；曾任 ICSPAH 会长，NAK Fellow。',urlNote:'Ohio State EHE 官方教师页 person/li.832'},
    A010:{url:'https://education.wayne.edu/profile/av4286',url_status:'ok',url_checked_at:'2026-11-18',ph:'assets/overseas/bo_shen.webp',bio:'韦恩州立大学运动机能学、健康与运动研究系终身正教授（Professor of Physical Education and Physical Activity Leadership），研究聚焦兴趣型动机理论、自我决定理论、体育课程教学、身体活动干预与适应性体育（含 ASD 亲子瑜伽干预），现任 IJPAH 主编、JTPE 编委，SHAPE America Research Fellow，曾任 AERA SIG 主席与 ICSPAH 会长。',urlNote:'Wayne State 官方主页'},
    A011:{url:'https://directory.education.tamu.edu/view/746',url_status:'ok',url_checked_at:'2026-12-28',title:'Clinical Associate Professor, Associate Department Head for Graduate Studies',field:'体育教学、自我调节学习、测量与评价',bio:'德州农工大学运动机能与运动管理系临床副教授、研究生项目副主任，ICSPAH 2021–2025 秘书长。2016 年获德州农工大学运动机能学（运动教学法）博士学位，2004 年获上海体育大学体育教育训练学硕士学位，2001 年获山东师范大学体育教育学士学位；2004–2008 年任教于上海体育大学，2017 年起任教于德州农工大学。主要教授本科体育教学法与运动机能学基础课程，研究聚焦有效教学、自我调节学习、身体活动与动机、测量与评价。2019 年当选 SHAPE America Research Fellow 并获 ICSPAH Early Career Research Award，2021 年获 ICSPAH 优秀教学奖，2022–2023 年获德州农工大学 Provost 教学卓越奖；自 2022 年任 JOPERD 编委。',urlNote:'Texas A&M Education 官方目录与官方履历',source:'Texas A&M Education 官方目录/CV；ICSPAH 2026–2027 执委会'},
    A012:{url:'https://appliedhumansciences.wvu.edu/faculty-and-staff/faculty-directory/school-of-sport-sciences/xiaoxia-zhang',url_status:'ok',url_checked_at:'2026-12-28',role:'President(会长 2026-2027)；Treasurer(财务长 2022-2025)；终身会员',bio:'西弗吉尼亚大学助理教授，研究涉及体育测量、身体活动与健康促进；现任 ICSPAH President（会长，2026–2027），曾于 2022–2025 年任财务长；曾任职 Centenary College of Louisiana。',urlNote:'WVU Applied Human Sciences / Sport Sciences 教师页'},
    A013:{url:'https://profiles.faculty.utah.edu/u6025091',url_status:'ok',url_checked_at:'2026-12-28',title:'Associate Professor',field:'身体活动测量与评价、健康促进',bio:'犹他大学健康与运动机能学系副教授（2024 年 7 月起），ICSPAH 2022–2025 业务主管。获爱荷华州立大学身体活动评估与健康促进硕士、博士学位，上海体育大学运动机能学学士学位。研究聚焦身体活动测量与评价、公共健康与流行病学、儿童青少年健康行为及运动干预，涉及运动科学、临床科学与健康服务等交叉领域。',urlNote:'University of Utah 官方教师档案（u6025091）',source:'University of Utah Faculty Profile；2025/2023 Newsletter'},
    A018:{url:'https://www.ithaca.edu/faculty/hguan',url_status:'ok',url_checked_at:'2026-10-13',bio:'伊萨卡学院终身教授，研究方向包括运动行为、动作行为和身体活动相关议题；多次获得 ICSPAH 杰出服务奖。',urlNote:'Ithaca College 官方主页'},
    A019:{url:'https://hps.unt.edu/people/tao-zhang.html',url_status:'ok',url_checked_at:'2026-10-13',bio:'北德克萨斯大学教授，研究儿童青少年运动发展、身体活动干预和体育教育；NAK Fellow 与 SHAPE 南区候任主席。',urlNote:'University of North Texas 官方主页'},
    A020:{url:'https://cehhs.utk.edu/krss/people/songning-zhang/',url_status:'ok',url_checked_at:'2026-10-15',bio:'田纳西大学诺克斯维尔分校教授，专长运动生物力学、运动医学和运动表现分析；NAK Fellow。',urlNote:'UTK KRSS Songning Zhang 教师页'},
    A021:{url:'https://cehhs.utk.edu/krss/zan-gao/',url_status:'ok',url_checked_at:'2026-10-13',bio:'田纳西大学诺克斯维尔分校教授兼系主任，研究身体活动与健康、可穿戴设备、VR/AI 干预和儿童青少年健康促进。',urlNote:'University of Tennessee 官方主页'},
    A022:{url:'https://socialwork.nyu.edu/faculty-and-research/our-faculty/ruopeng-an.html',url_status:'ok',url_checked_at:'2026-10-13',bio:'纽约大学教授，研究肥胖流行病学、人工智能与公共卫生、环境和政策对健康行为的影响；2025 年 ICSPAH 年会主旨报告人。',urlNote:'NYU 官方主页'},
    A024:{url:'https://scholar.google.com/citations?user=bS5hv0IAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',bio:'伊利诺伊大学香槟分校教授，长期从事体育测量、评价、身体活动监测和方法学研究；曾任 ICSPAH 微信讲座主讲。',urlNote:'Google Scholar'},
    A025:{url:'https://www.med.unc.edu/healthsciences/people/bing-yu/',url_status:'ok',url_checked_at:'2026-10-13',bio:'北卡罗来纳大学教堂山分校教授，研究聚焦运动生物力学、运动损伤风险和竞技体育科技；曾任 ICSPAH 讲座主讲。',urlNote:'UNC Health Sciences Bing Yu 简介页'},
    A027:{url:'https://usf.discovery.academicanalytics.com/scholar/stack/170530/HAICHUN-SUN',url_status:'ok',url_checked_at:'2026-10-13',bio:'南佛罗里达大学教授，研究体育教学、课程、身体活动促进与儿童青少年健康。',urlNote:'USF 官方学者系统'},
    A033:{url:'https://www.uncg.edu/employees/ang-chen/',url_status:'ok',url_checked_at:'2026-10-13',bio:'北卡罗来纳大学格林斯伯勒分校教授，研究 K-12 体育学习、动机、体育素养和课程干预，在体育教育研究领域具有长期影响。',urlNote:'UNCG employees profile Ang Chen'},
    A034:{url:'https://scholar.google.com/citations?user=fGRHZRUAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',bio:'德州农工大学教授，研究成就动机、跨文化比较、体育教学法和体育教师教育。中文姓名待核。',urlNote:'Google Scholar'},
    A035:{url:'https://education.utexas.edu/faculty/xiaofen_keating/',url_status:'ok',url_checked_at:'2026-12-28',role:'President-Elect(候任会长 2026-2027)；社群核心成员',bio:'德州大学奥斯汀分校教授，研究健身教育、K-16 身体活动促进、体育教师教育与技术应用；现任 ICSPAH President-Elect（候任会长，2026–2027）。',urlNote:'UT Austin 官方主页'},
    A036:{url:'https://www.wbu.edu/about/directories/huang-charles.htm',url_status:'ok',url_checked_at:'2026-10-13',bio:'俄克拉荷马州立大学官方专家页显示其研究更多关联生理科学与呼吸系统方向；因原表标注为会议合作发表且姓名带“待核”，建议后续人工确认是否为同一位体育学相关学者。',urlNote:'Wayland Baptist University Charles Chaoqun Huang 教师页（已从 OSU 转任）'},
    A037:{url:'https://www.lsu.edu/chse/kinesiology/about/faculty-and-staff/chen-senlin.php',url_status:'ok',url_checked_at:'2026-10-13',bio:'路易斯安那州立大学教授，研究体育教学、体育素养、儿童青少年身体活动和学校体育课程；ICSPAH 社群核心成员。',urlNote:'LSU School of Kinesiology Senlin Chen'}
  };
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function norm(s){return String(s||'').toLowerCase();}
  function unique(arr){return Array.from(new Set(arr.filter(Boolean))).sort(function(a,b){return String(a).localeCompare(String(b),'zh-Hans-CN');});}
  function fieldBucket(v){
    v=String(v||'');
    if(/管理|公共卫生|流行病/.test(v))return '管理与公共健康';
    if(/生物力学|医学|康复|测量|评价|动作|行为/.test(v))return '运动人体科学';
    if(/教学|课程|PETE|体育教育|教师教育|素养|K-12|动机/.test(v))return '体育教育与教学';
    if(/身体活动|健康|干预|肥胖|促进/.test(v))return '身体活动与健康促进';
    return '其他方向';
  }
  function credClass(v){return /^C/.test(v)?'c':(/^B/.test(v)?'b':'');}
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-48');
    if(document.body)document.body.classList.add('cssd-v46-48');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-94');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(el&&el.textContent)el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-94');
    });
    if(document.body){
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
        var p=n.parentNode&&n.parentNode.nodeName;
        if(p==='SCRIPT'||p==='STYLE')return NodeFilter.FILTER_REJECT;
        return /[vV]4\.6-\d+/.test(n.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
      }});
      var nodes=[],node;
      while((node=walker.nextNode()))nodes.push(node);
      nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-94');});
    }
  }
  function enrichData(){
    var data=window.CSSD_OVERSEAS_SCHOLARS||[];
    data.forEach(function(d){if(ENRICH[d.id])Object.assign(d,ENRICH[d.id]);});
    return data;
  }
  function renderEnhanced(){
    var DATA=enrichData();
    var list=document.getElementById('ovList');if(!list||!DATA.length)return;
    var q=norm(document.getElementById('ovQ')&&document.getElementById('ovQ').value);
    var univ=document.getElementById('ovUniv')&&document.getElementById('ovUniv').value;
    var field=document.getElementById('ovField')&&document.getElementById('ovField').value;
    var cred=document.getElementById('ovCred')&&document.getElementById('ovCred').value;
    var rows=DATA.filter(function(d){
      var blob=norm([d.id,d.cn,d.en,d.title,d.univ,d.role,d.field,d.source,d.cred,d.bio,d.urlNote].join(' '));
      return (!q||blob.indexOf(q)>-1)&&(!univ||d.univ===univ)&&(!field||fieldBucket(d.field)===field)&&(!cred||String(d.cred).charAt(0)===cred);
    });
    var info=document.getElementById('ovInfo');
    if(info)info.innerHTML='当前显示 <b>'+rows.length+'</b> / '+DATA.length+' 位海外华人学者 · 已补充 <b>'+DATA.filter(function(d){return d.url;}).length+'</b> 条官方主页/官方目录链接';
    if(!rows.length){list.innerHTML='<div class="ov-empty">没有匹配的学者，请调整关键词或筛选条件。</div>';return;}
    list.innerHTML=rows.map(function(d){
      var ph=d.ph||(window.CSSD_OV_PH||{})[d.id]||'';
      var cc=credClass(d.cred),bucket=fieldBucket(d.field),st=String(d.url_status||'').toLowerCase(),hasUrl=!!d.url;
      var linkable=hasUrl&&st!=='dead';
      var pending=st==='blocked'||st==='unknown';
      var name=linkable?'<a href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+esc(d.cn)+'</a>':esc(d.cn);
      var btn,note;
      if(st==='dead'&&hasUrl){
        btn='<span class="ov-profile-btn dead" aria-disabled="true">链失效</span>';
        note='<div class="ov-link-note dead">'+esc((d.urlNote?d.urlNote+' · ':'')+'链失效（保留原址备查）')+'</div>';
      }else if(linkable&&pending){
        btn='<a class="ov-profile-btn" href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+profileBtnLabel(d.url)+'</a>';
        note='<div class="ov-link-note warn">'+esc((d.urlNote?d.urlNote+' · ':'')+'待核链')+'</div>';
      }else if(linkable){
        btn='<a class="ov-profile-btn" href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+profileBtnLabel(d.url)+'</a>';
        note='<div class="ov-link-note">'+esc(d.urlNote||'官方主页')+'</div>';
      }else{
        btn='<span class="ov-profile-btn muted">主页待补</span>';
        note='<div class="ov-link-note">'+esc(d.urlNote||'官方主页待补')+'</div>';
      }
      return '<article class="ov-card '+(linkable?'has-profile':'')+'"><div>'+(ph?'<figure class="ov-face"><img src="'+esc(ph)+'" alt="'+esc(d.cn)+' 官网人像" loading="lazy"><figcaption>官网人像 · 4:5</figcaption></figure>':'')+'<div class="ov-name">'+name+'<small>'+esc(d.en)+' · '+esc(d.id)+'</small></div><div class="ov-role">'+esc(d.title)+'</div></div>'+
        '<div class="ov-main"><div class="ov-univ">'+esc(d.univ)+'</div><div class="ov-text">'+esc(d.role)+'</div><div class="ov-bio"><b>简介：</b>'+esc(d.bio||'暂未补充简介，后续需结合官方主页继续核验。')+'</div><div class="ov-tags"><span class="ov-tag">'+esc(bucket)+'</span><span class="ov-tag">'+esc(d.field)+'</span></div></div>'+
        '<div class="ov-source"><div class="ov-cred-row"><span class="ov-cred '+cc+'">'+esc(String(d.cred).charAt(0))+'</span><span class="ov-cred-label">'+esc(d.cred)+'</span></div><div class="ov-src-line">信源：'+esc(d.source)+'</div><div class="ov-actions">'+btn+'</div>'+note+(d.nameSrc?'<div class="ov-link-note">中文姓名依据：'+d.nameSrc.map(function(s){return '<a href="'+esc(s[1])+'" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline">'+esc(s[0])+'</a>';}).join('、')+'</div>':'')+'</div></article>';
    }).join('');
  }
  function install(){
    enrichData();
    patchVersion();
    ['ovQ','ovUniv','ovField','ovCred'].forEach(function(id){
      var el=document.getElementById(id);
      if(el&&!el.__cssdV48Bound){el.addEventListener(id==='ovQ'?'input':'change',function(){if(!el.__cssdV49Bound)setTimeout(renderEnhanced,0);});el.__cssdV48Bound=true;}
    });
    var reset=document.getElementById('ovReset');
    if(reset&&!reset.__cssdV48Bound){reset.addEventListener('click',function(){setTimeout(renderEnhanced,0);});reset.__cssdV48Bound=true;}
  }
  ready(function(){
    /* v4.6-53: 移除原10个setTimeout + setInterval，仅执行一次 */
    install();
  });
})();


/* v4.6-53: 彻底禁用此脚本。原逻辑每80ms用TreeWalker遍历整个DOM持续45秒，是性能杀手 */


/* 海外学者官网页人像映射：photo 由各人官方主页头像抓取、4:5 裁切压缩后入库 */
window.CSSD_OV_PH={
    "A002":"assets/overseas/a002_fu.webp", "A003":"assets/overseas/a003_zhang.webp", "A004":"assets/overseas/a004_wang.webp", "A008":"assets/overseas/a008_chen.webp", "A009":"assets/overseas/a009_li.webp", "A010":"assets/overseas/bo_shen.webp",
    "A012":"assets/overseas/a012_zhang.webp", "A018":"assets/overseas/a018_guan.webp", "A019":"assets/overseas/a019_zhang.webp", "A033":"assets/overseas/a033_chen.webp",
    "A034":"assets/overseas/a034_xiang.webp", "A037":"assets/overseas/a037_chen.webp", "A039":"assets/overseas/a039_wang.webp", "A040":"assets/overseas/a040_chen.webp",
    "A042":"assets/overseas/a042_li.webp", "A043":"assets/overseas/a043_zhu.webp", "A046":"assets/overseas/a046_guan.webp", "A047":"assets/overseas/a047_wang.webp",
    "A048":"assets/overseas/a048_ji.webp", "A049":"assets/overseas/a049_yan.webp", "A052":"assets/overseas/a052_lai.webp", "A056":"assets/overseas/a056_he.webp",
    "A058":"assets/overseas/a058_zhou.webp", "A059":"assets/overseas/a059_hu.webp", "A060":"assets/overseas/a060_zheng.webp", "A061":"assets/overseas/a061_yin.webp",
    "A062":"assets/overseas/a062_zhu.webp", "A067":"assets/overseas/a067_zhang.webp", "A068":"assets/overseas/a068_zhang.webp", "A069":"assets/overseas/a069_wang.webp",
    "A070":"assets/overseas/a070_li.webp", "A076":"assets/overseas/a076_wong.webp", "A078":"assets/overseas/a078_yang.webp", "A079":"assets/overseas/a079_zhang.webp",
    "A080":"assets/overseas/a080_wang.webp", "A081":"assets/overseas/a081_shum.webp", "A082":"assets/overseas/a082_chen.webp", "A083":"assets/overseas/a083_peng.webp",
    "A087":"assets/overseas/a087_guan.webp", "A089":"assets/overseas/a089_pang.webp", "A092":"assets/overseas/a092_lu.webp", "A096":"assets/overseas/a096_wong.webp",
    "A098":"assets/overseas/a098_han.webp", "A102":"assets/overseas/a102_li.webp", "A106":"assets/overseas/a106_chen.webp", "A107":"assets/overseas/a107_wang.webp",
    "A108":"assets/overseas/a108_wang.webp", "A109":"assets/overseas/a109_liu.webp", "A110":"assets/overseas/a110_chou.webp", "A112":"assets/overseas/a112_zhang.webp",
    "A113":"assets/overseas/a113_sun.webp", "A114":"assets/overseas/a114_chen.webp", "A115":"assets/overseas/a115_wu.webp", "A117":"assets/overseas/a117_kao.webp",
    "A120":"assets/overseas/a120_li.webp", "A121":"assets/overseas/a121_liu.webp", "A125":"assets/overseas/a125_wu.webp", "A126":"assets/overseas/a126_liu.webp",
    "A127":"assets/overseas/a127_wu.webp", "A129":"assets/overseas/a129_pan.webp", "A130":"assets/overseas/a130_jin.webp", "A133":"assets/overseas/a133_xing.webp",
    "A134":"assets/overseas/a134_jiang.webp", "A136":"assets/overseas/a136_xu.webp", "A137":"assets/overseas/a137_chen.webp", "A138":"assets/overseas/a138_gao.webp",
    "A140":"assets/overseas/a140_chen.webp", "A142":"assets/overseas/a142_chen.webp", "A143":"assets/overseas/a143_wang.webp", "A144":"assets/overseas/a144_ge.webp",
    "A145":"assets/overseas/a145_kao.webp", "A146":"assets/overseas/a146_li.webp", "A148":"assets/overseas/a148_yu.webp"
, "A024":"assets/overseas/a024_zhu.webp"};

Object.assign(window.CSSD_OV_PH, {"A005":"assets/overseas/a005_deng.webp","A006":"assets/overseas/a006_liu.webp","A007":"assets/overseas/a007_wu.webp","A011":"assets/overseas/a011_liu.webp","A013":"assets/overseas/a013_bai.webp","A036":"assets/overseas/a036_huang.webp","A038":"assets/overseas/a038_liu.webp","A041":"assets/overseas/a041_gao.webp","A055":"assets/overseas/a055_shan.webp","A073":"assets/overseas/a073_fong.webp","A084":"assets/overseas/a084_ding.webp","A101":"assets/overseas/a101_liu.webp","A111":"assets/overseas/a111_hu.webp","A135":"assets/overseas/a135_zhang.webp","A141":"assets/overseas/a141_shan.webp","A149":"assets/overseas/a149_liu.webp","A153":"assets/overseas/a153_qian.webp","A155":"assets/overseas/a155_weilapierre.webp","A156":"assets/overseas/a156_zhang.webp","A161":"assets/overseas/a161_du.webp","A162":"assets/overseas/a162_zhanglea.webp","A164":"assets/overseas/a164_liu.webp","A170":"assets/overseas/a170_chen.webp","A171":"assets/overseas/a171_kuo.webp","A172":"assets/overseas/a172_sun.webp","A174":"assets/overseas/a174_ma.webp","A175":"assets/overseas/a175_cheung.webp","A176":"assets/overseas/a176_chen.webp","A177":"assets/overseas/a177_lu.webp","A178":"assets/overseas/a178_zhang.webp"} );
Object.assign(window.CSSD_OV_PH, {"A179":"assets/overseas/a179_gui.webp","A180":"assets/overseas/a180_lu.webp","A181":"assets/overseas/a181_liu.webp","A182":"assets/overseas/a182_zheng.webp","A183":"assets/overseas/a183_bian.webp","A184":"assets/overseas/a184_ma.webp","A186":"assets/overseas/a186_duan.webp","A187":"assets/overseas/a187_gao.webp"});
;

/* === assets/js/v46-49-overseas-screenshot-candidates-js.7a38cc79.js === */

(function(){
  var VERSION='v4.6-107';
  var profileBtnLabel=function(u){u=String(u||'').toLowerCase();if(u.indexOf('scholar.google.')>=0)return 'Scholar ↗';if(u.indexOf('researchgate.net')>=0)return 'ResearchGate ↗';return '官方主页 ↗';};
  var EXTRA=[
    {id:'A038',cn:'刘沅龙',en:'Yuanlong Liu',title:'Assistant Professor',univ:'Western Michigan University',role:'海外华人体育学者',field:'体育教育、教师教育、体育课程与教学',source:'Western Michigan University 官方教师主页',cred:'B-官方主页确认',url:'https://wmich.edu/humanperformance/directory/liu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'WMU HPHE directory Yuanlong Liu',bio:'西密歇根大学人类表现与健康教育相关学院助理教授，研究方向与体育教育、教师教育、课程教学和身体活动促进相关。'},
    {id:'A039',cn:'王玉冰',en:'Yubing Wang',title:'Assistant Professor',univ:'Old Dominion University',role:'海外华人体育学者；ODU Human Movement Studies 助理教授',field:'体育教学、身体活动行为改变、身心健康',source:'Old Dominion University 官方教师目录',cred:'B-官方主页确认',url:'https://www.odu.edu/directory/yubing-wang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Old Dominion University 官方主页',bio:'奥多明尼昂大学（弗吉尼亚州）Human Movement Studies 助理教授，研究方向为体育教学、身体活动行为改变与身心健康。'},
    {id:'A040',cn:'陈翰',en:'Han Chen',title:'Professor',univ:'Valdosta State University',role:'海外华人体育学者',field:'体育教育、身体活动、教师教育',source:'Valdosta State University 官方教师页',cred:'B-官方主页确认',url:'https://www.valdosta.edu/about/directory/profile/hanchen',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Valdosta directory profile Han Chen',bio:'瓦尔多斯塔州立大学教授，研究与体育教育、身体活动促进、教师教育及学生健康行为相关。'},
    {id:'A041',cn:'高勇',en:'Yong Gao',title:'Professor',univ:'Boise State University',role:'ICSPAH Former President / 社群核心成员',field:'运动人体科学、身体活动、公共健康',source:'Boise State University 官方教师主页',cred:'B-官方主页确认',url:'https://www.boisestate.edu/kinesiology/faculty-and-staff/yong-gao/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Boise State School of Kinesiology Yong Gao',bio:'博伊西州立大学教授，研究涉及身体活动、健康促进、公共健康和运动人体科学相关主题；曾任 ICSPAH 会长。'},
    {id:'A042',cn:'李立',en:'Li Li',title:'Research Professor',univ:'Georgia Southern University',role:'运动生物力学资深学者；曾任 ICSPAH 相关领导职务（中文报道）',field:'运动生物力学、步态与姿势控制、神经康复',source:'Georgia Southern University 官方教师主页；COSM 博士导师目录',cred:'B-官方主页确认',url:'https://www.georgiasouthern.edu/colleges/science-mathematics/degrees-programs/phd-faculty/li-li-ph-d-cosm',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Georgia Southern University 官方主页',bio:'佐治亚南方大学健康科学与运动机能学系研究教授，研究人体运动生物力学、步态、姿势控制、跑步损伤及病理条件下的运动适应。'},
    {id:'A043',cn:'朱西鹤',en:'Xihe Zhu',title:'Professor',univ:'Old Dominion University',role:'ODU Human Movement Sciences 教授；体育教育研究生项目主任',field:'体育教育、动机、体质健康、身体活动促进',source:'Old Dominion University 官方教师目录',cred:'B-官方主页确认',url:'https://www.odu.edu/directory/xihe-zhu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Old Dominion University 官方主页',bio:'奥多明尼昂大学教授，研究学校体育中的动机、体质与健康知识、身体活动促进及融合体育相关议题。中文姓名为音译，待核。'},
    {id:'A044',cn:'刘文浩',en:'Wenhao Liu',title:'Professor',univ:'Slippery Rock University',role:'ICSPAH Past President；ACSM Fellow；体育活动与健康促进学者',field:'身体活动与健康促进、体育教育学',source:'Slippery Rock University 官方新闻/学院报道；西北工业大学讲学报道',cred:'B-官方主页确认',url:'https://www.sru.edu/news/good-news-050322a',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Slippery Rock University 官方新闻页（职务确认）',bio:'宾州滑石大学体育与健康系教授，研究方向为身体活动与健康促进、体育教育学；曾担任 ICSPAH 会长，ACSM Fellow。'},
    {id:'A045',cn:'黄国元',en:'Guoyuan Huang',title:'Professor',univ:'University of Southern Indiana',role:'USI Kinesiology and Sport 教授；2026 Distinguished Professor',field:'运动科学、康复医学、运动健康',source:'University of Southern Indiana 官方院系教师页；校方奖项新闻',cred:'B-官方主页确认',url:'https://www.usi.edu/science/kinesiology-and-sport/faculty',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'USI Kinesiology and Sport 官方教师名录',bio:'南印第安纳大学运动与体育系教授，长期从事运动科学与康复医学相关研究与国际合作。中文姓名为常用译名，待核。'},
    {id:'A046',cn:'关建民',en:'Jianmin Guan',title:'Associate Professor',univ:'University of Texas at San Antonio',role:'UTSA Kinesiology 副教授；上海体院背景',field:'成就目标与课堂气氛、身体活动测量与评价、体育教学法',source:'UTSA HCAP 官方教师主页',cred:'B-官方主页确认',url:'https://hcap.utsa.edu/faculty/profiles/guan-jianmin.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'UTSA 官方教师主页',bio:'德州大学圣安东尼奥分校运动机能学副教授，研究成就目标、课堂气氛及身体活动情境中的测量评价；博士毕业于德州农工大学体育教学法方向。'},
    {id:'A047',cn:'王永泰',en:'Yong Tai Wang',title:'Professor',univ:'Rochester Institute of Technology',role:'RIT 健康科学与技术学院教授；曾任学院院长；武汉体育学院背景',field:'康复生物力学、物理治疗、运动健康',source:'Rochester Institute of Technology 官方目录；RIT 院长任命新闻',cred:'B-官方主页确认',url:'https://www.rit.edu/healthsciences/directory/ytwchst-yong-tai-wang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'RIT 官方目录',bio:'罗切斯特理工学院教授（Physical Therapy），曾任 College of Health Sciences and Technology 院长；本科与硕士毕业于武汉体育学院，研究康复生物力学与运动健康。'},
    {id:'A048',cn:'季力力',en:'Li Li Ji',title:'Professor Emerita',univ:'University of Minnesota',role:'UMN 运动机能学院荣休教授；运动生理与氧化还原信号权威',field:'运动生理学、自由基与抗氧化、营养与衰老',source:'University of Minnesota School of Kinesiology 官方主页',cred:'B-官方主页确认',url:'https://kin.umn.edu/li-li-ji',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Minnesota 官方主页',bio:'明尼苏达大学运动机能学院荣休教授，长期研究运动、营养与衰老对骨骼肌健康及氧化还原信号的影响，是海外华人运动生理学代表性学者。'},
    {id:'A049',cn:'严诗君',en:'Shijun Yan',title:'Assistant Professor',univ:'University of Georgia',role:'UGA Kinesiology 助理教授；Motor Control and Neurorehabilitation Lab 主任',field:'运动控制、神经康复、生物力学、步态康复',source:'University of Georgia College of Education 官方教师主页',cred:'B-官方主页确认',url:'https://people.coe.uga.edu/shijun-yan/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Georgia 官方主页',bio:'佐治亚大学运动机能学系助理教授，研究神经系统疾病人群的运动控制与学习机制，以及机器人干预改善步行与平衡；本科湖南师范大学，硕士香港中文大学。'},
    {id:'A050',cn:'刘晓璐',en:'Xiaolu Liu',title:'Assistant Professor',univ:'Georgia State University',role:'GSU Kinesiology and Health 助理教授；SHAPE America 青年学者奖',field:'体育教师教育、评价素养、AI 素养融入师范教育',source:'Georgia State University 官方新闻；PETE 项目页',cred:'B-社群/官方新闻确认',url:'https://news.gsu.edu/2026/08/11/early-career-excellence-three-kh-faculty-receive-national-recognition-for-research-efforts/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Georgia State University 官方新闻（职务与奖项确认）',bio:'佐治亚州立大学健康与体育教育方向助理教授，研究职前体育教师评价素养及计算思维/AI 素养融入教师教育。中文姓名为音译，待核。'},
    {id:'A051',cn:'梁坦健',en:'Tanjian Liang',title:'Associate Professor',univ:'Central Washington University',role:'CWU 体育教育与学校健康副教授；华东师大背景；Fulbright 相关报道',field:'体育教师教育、关怀教学效能、自我研究法',source:'Central Washington University 官方教师页',cred:'B-官方主页确认',url:'https://www.cwu.edu/about/directory/sport-movement-studies/tanjian-liang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Central Washington University 官方主页',bio:'中央华盛顿大学副教授，本科华东师范大学体育教育，博士 University of Northern Colorado；研究体育教师教育、关怀教学与 invitational theory。'},
    {id:'A052',cn:'赖勤',en:'Qin Lai',title:'Associate Professor',univ:'Wayne State University',role:'Wayne State 运动与体育科学副教授；北京体育大学背景',field:'运动控制、运动学习、运动神经科学、姿势控制',source:'Wayne State University College of Education 官方教师主页',cred:'B-官方主页确认',url:'https://education.wayne.edu/profile/af5531',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Wayne State University 官方主页',bio:'韦恩州立大学副教授，研究运动控制与学习、肌肉疲劳与姿势控制；本科/硕士背景含北京体育大学，博士德州农工大学。'},
    {id:'A053',cn:'蓝丽琳',en:'Lilin Lan',title:'Ph.D. Student',univ:'Western Michigan University',role:'ICSPAH Student Representative（2026–2027 执委会）',field:'运动科学、电竞表现与运动科学交叉（在读）',source:'ICSPAH 官方 What We Do / Executive Committee 页面',cred:'A-官方文件确认',url:'https://www.icspah.me/what-we-do',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'ICSPAH 官方执委会页',bio:'西密歇根大学博士生，ICSPAH 2026–2027 Student Representative。中文姓名为音译，待核。'},
    {id:'A054',cn:'严慧敏',en:'Huimin Yan',title:'Associate Professor',univ:'University of Massachusetts Boston',role:'UMass Boston Exercise & Health Science 副教授',field:'运动与健康科学、心血管与体力活动',source:'University of Massachusetts Boston 官方教师目录',cred:'B-官方主页确认',url:'https://www.umb.edu/directory/huiminyan/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'UMass Boston 官方目录',bio:'马萨诸塞大学波士顿分校运动与健康科学方向副教授。中文姓名为音译，待核。'},
    {id:'A055',cn:'Gongbing Shan',en:'Gongbing Shan',title:'Professor',univ:'University of Lethbridge',role:'莱斯布里奇大学教授；ISBS Fellow',field:'运动生物力学、运动装备、老年人平衡与防跌倒',source:'University of Lethbridge 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.ulethbridge.ca/artsci/kinesiology/dr-gongbing-shan-professor',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Lethbridge 官方主页',bio:'生于山东；山东师大物理本科；明斯特大学生物力学硕博；ISBS Fellow。'},
    {id:'A056',cn:'Feng He',en:'Feng He',title:'Faculty',univ:'California State University, Chico',role:'美国任职',field:'运动生理学、氧化应激与急/慢性运动适应',source:'California State University, Chico 官方教师主页/目录',cred:'C-中文名待核',url:'https://apps.csuchico.edu/directory/Employee/fhe',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'California State University, Chico 官方主页',bio:'北京体育大学运动生理学硕士、Purdue运动生理学博士。'},
    {id:'A057',cn:'Rui Li',en:'Rui Li',title:'Faculty',univ:'Northeastern University',role:'美国任职',field:'运动生理学、骨骼肌功能与营养干预',source:'Northeastern University 官方教师主页/目录',cred:'C-中文名待核',url:'https://bouve.northeastern.edu/directory/rui-li/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Northeastern University 官方主页',bio:'天津体育学院运动生理学硕士、河北师范大学生物本科；曾任天津体院教师。'},
    {id:'A058',cn:'Ben Zhou',en:'Ben Zhou',title:'Faculty',univ:'California State University, Dominguez Hills',role:'美国任职',field:'有氧能力与体适能量评、运动科学',source:'California State University, Dominguez Hills 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.csudh.edu/kinesiology/faculty/ben-zhou',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'California State University, Dominguez Hills 官方主页',bio:'武汉体院本科、北京体院硕士、BYU运动科学博士。'},
    {id:'A059',cn:'Yang Hu',en:'Yang Hu',title:'Assistant Professor',univ:'San José State University',role:'圣何塞州立大学 Kinesiology 助理教授',field:'神经力学、运动技术、姿势与平衡的皮层控制',source:'San José State University 官方教师主页/目录',cred:'C-中文名待核',url:'https://blogs.sjsu.edu/chhs/2022/12/19/meet-our-new-chhs-faculty/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'San José State University 官方主页',bio:'SJSU Kinesiology助理教授；北京体育大学本科。'},
    {id:'A060',cn:'Peixuan Zheng',en:'Peixuan Zheng',title:'Faculty',univ:'Rutgers University–New Brunswick',role:'美国任职',field:'身体活动与认知/心血管健康、衰老与神经疾病',source:'个人主页；Rutgers University–New Brunswick 教职员页',cred:'C-中文名待核',url:'https://www.peixuanzheng.com/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Rutgers University–New Brunswick 官方主页',bio:'北京体育大学体育科学学士。'},
    {id:'A061',cn:'Zenong Yin',en:'Zenong Yin',title:'Faculty',univ:'The University of Texas at San Antonio',role:'美国任职',field:'身体活动与营养生活方式干预、肥胖与糖尿病预防',source:'The University of Texas at San Antonio 官方教师主页/目录',cred:'C-中文名待核',url:'https://hcap.utsa.edu/faculty/profiles/yin-zenong.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'The University of Texas at San Antonio 官方主页',bio:'北京体育学院体育教育本科、USC体育教育学硕博。'},
    {id:'A062',cn:'Qin "Arthur" Zhu',en:'Qin "Arthur" Zhu',title:'Professor',univ:'University of Wyoming',role:'怀俄明大学 Kinesiology and Health 系主任',field:'运动学习与控制、知觉-动作、羽毛球专项协调',source:'University of Wyoming 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.uwyo.edu/kandh/department-directory/qin-arthur-zhu.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Wyoming 官方主页',bio:'上海体育学院本科/硕士、Indiana University博士；Kinesiology and Health系主任。'},
    {id:'A063',cn:'Jing Chen',en:'Jing Chen',title:'Faculty',univ:'Texas A&M University–Texarkana',role:'美国任职',field:'运动神经科学、程序记忆与运动干预',source:'Texas A&M University–Texarkana 校方 CV/教师页',cred:'C-中文名待核',url:'https://scholar.google.com/citations?user=F37mAT0AAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'山西大学体育本硕、上海体育学院体育教育/运动心理博士；曾任职上海财经大学。'},
    {id:'A064',cn:'Shihui Chen',en:'Shihui Chen',title:'Faculty',univ:'Texas A&M University–Texarkana',role:'美国任职',field:'适应体育、特殊人群运动技能、气功与康复',source:'Texas A&M University–Texarkana 校方 CV/教师页',cred:'C-中文名待核',url:'https://scholar.google.com/citations?user=AVnC-zAAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'武汉体院本科、北京体院教育学硕士；曾任教香港教育大学。'},
    {id:'A065',cn:'Yilin Li',en:'Yilin Li',title:'Faculty',univ:'California State University, Bakersfield',role:'美国任职',field:'体育教师教育、身体活动与健康促进',source:'California State University, Bakersfield 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.csub.edu/kinesiology/directory.shtml',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'California State University, Bakersfield 官方主页',bio:'北京体育大学体育与健康教育本科、Ohio State PETE硕博。'},
    {id:'A066',cn:'Yu Song',en:'Yu Song',title:'Faculty',univ:'University of Kansas',role:'美国任职',field:'运动损伤生物力学、ACL损伤机制与落地/变向力学',source:'University of Kansas 官方教师主页/目录',cred:'C-中文名待核',url:'https://hses.ku.edu/people/yu-song',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Kansas 官方主页',bio:'来自西安；北京体育大学运动生物力学硕士、怀俄明大学生物医学博士。'},
    {id:'A067',cn:'Peng Zhang',en:'Peng Zhang',title:'Faculty',univ:'East Stroudsburg University',role:'美国任职',field:'体育教育、身体活动促进、教学研究',source:'East Stroudsburg University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.esu.edu/academics/colleges-departments/physical-education/faculty.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'East Stroudsburg University 官方主页',bio:'北京体育大学本硕、Ohio State博士；ICSPAH教学奖。'},
    {id:'A068',cn:'Fan Zhang',en:'Fan Zhang',title:'Faculty',univ:'Arkansas State University',role:'美国任职',field:'体育教师教育、内在动机与青少年身体活动',source:'Arkansas State University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.astate.edu/about/faculty-and-staff-directory/fan-zhang.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Arkansas State University 官方主页',bio:'河南大学本科、上海体育学院硕士；曾任新乡学院教师。'},
    {id:'A069',cn:'Eugene Wang (Jian Wang)',en:'Eugene Wang (Jian Wang)',title:'Faculty',univ:'California State University, Bakersfield',role:'美国任职',field:'体育教学与教练效能、动作技能与身体活动促进',source:'California State University, Bakersfield 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.csub.edu/kinesiology/directory.shtml',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'California State University, Bakersfield 官方主页',bio:'武汉体院本科、广州体院硕士、University of South Carolina体育教育学博士。'},
    {id:'A070',cn:'Jing-Sheng Li',en:'Jing-Sheng Li',title:'Faculty',univ:'Seattle University',role:'美国任职',field:'运动生物力学、负重关节肌肉骨骼影像与治疗',source:'Seattle University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.seattleu.edu/directory/profiles/jing-sheng-li-phd.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Seattle University 官方主页',bio:'中国医药大学（台中）物理治疗学士、阳明大学生物医学工程硕士。'},
    {id:'A071',cn:'Vincent Chen',en:'Vincent Chen',title:'Faculty',univ:'Georgian Court University',role:'美国任职',field:'运动科学、运动生理学、运动营养与健康管理',source:'Georgian Court University 官方教师主页/目录',cred:'C-中文名待核',url:'https://georgian.edu/academics/faculty/vincent-chen/',url_status:'ok',url_checked_at:'2026-10-15',urlNote:'Georgian Court University 官方主页',bio:'高雄大学运动健康学士、Texas A&M健康与运动学博士；曾任NATPA北美台湾教授协会副主席。'},
    {id:'A072',cn:'Jianhua Wu',en:'Jianhua Wu',title:'Faculty',univ:'The University of Texas at Arlington',role:'美国任职；系主任',field:'步态与姿势、儿童运动发展与残疾儿童运动',source:'UT Arlington 官方教职员目录',cred:'C-中文名待核',url:'https://www.uta.edu/academics/schools-colleges/conhi/people/directory',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'UTA CONHI 教职员目录（现职 Chair）',bio:'UT Arlington 运动学系主任、教授，此前任佐治亚州立大学 Kinesiology and Health 系主任。'},
    {id:'A073',cn:'Daniel T.P. Fong',en:'Daniel T.P. Fong',title:'Professor',univ:'Loughborough University',role:'拉夫堡大学；Sports Biomechanics 主编',field:'运动医学与生物力学、踝关节扭伤机制与防护',source:'Loughborough University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.lboro.ac.uk/schools/sport-exercise-health-sciences/people/daniel-fong/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Loughborough University 官方主页',bio:'Sports Biomechanics 主编；毕业于香港中文大学。'},
    {id:'A074',cn:'Roy T.H. Cheung',en:'Roy T.H. Cheung',title:'Professor',univ:'Western Sydney University',role:'西悉尼大学物理治疗教授',field:'步态生物力学、可穿戴传感与步态再训练',source:'Western Sydney University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.westernsydney.edu.au/thri/team/members/roy-cheung',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Western Sydney University 官方主页',bio:'西悉尼大学物理治疗教授。'},
    {id:'A075',cn:'Kong Pui Wah',en:'Kong Pui Wah',title:'Associate Professor',univ:'Nanyang Technological University (NIE)',role:'南洋理工大学（NIE）副教授',field:'运动生物力学、步态与鞋具、损伤与康复',source:'Nanyang Technological University (NIE) 官方教师主页/目录',cred:'C-中文名待核',url:'https://dr.ntu.edu.sg/entities/person/Kong-Pui-Wah',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Nanyang Technological University (NIE) 官方主页',bio:'南洋理工大学国立教育学院（NTU/NIE）体育教育与运动科学副教授。'},
    {id:'A076',cn:'王香生',en:'Stephen Heung-sang Wong',title:'Professor',univ:'The Chinese University of Hong Kong',role:'香港中文大学教授；SCSEPF会长',field:'运动营养与代谢、儿童身体活动与久坐行为',source:'The Chinese University of Hong Kong 官方教师主页/目录',cred:'B-官方主页确认',url:'https://spe.cuhk.edu.hk/staff/prof-stephen-heung-sang-wong-%e7%8e%8b%e9%a6%99%e7%94%9f/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'The Chinese University of Hong Kong 官方主页',bio:'SCSEPF 会长；Loughborough 运动生理学博士。'},
    {id:'A077',cn:'刘永松',en:'Patrick Wing Chung Lau',title:'Professor',univ:'Hong Kong Baptist University',role:'香港浸会大学体育与健康科学系教授',field:'运动科学与公共健康、儿童肥胖、奥林匹克教育',source:'Hong Kong Baptist University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://shs.hkbu.edu.hk/en/people/academic_and_teaching_staff_detail/161/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Hong Kong Baptist University 官方主页',bio:'香港浸会大学体育与健康科学系教授。'},
    {id:'A078',cn:'杨怿健',en:'Yi-jian (Yijian) Yang',title:'Professor',univ:'The Chinese University of Hong Kong',role:'香港中文大学教授；运动生物力学与损伤预防',field:'运动生物力学、损伤预防、老年人跌倒与步态',source:'The Chinese University of Hong Kong 官方教师主页/目录',cred:'B-官方主页确认',url:'https://spe.cuhk.edu.hk/staff/prof-yi-jian-yang-%E6%A5%8A%E6%87%8C%E5%81%A5/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'The Chinese University of Hong Kong 官方主页',bio:'香港中文大学教授，运动生物力学与损伤预防实验室。'},
    {id:'A079',cn:'Ming Zhang',en:'Ming Zhang',title:'Chair Professor',univ:'The Hong Kong Polytechnic University',role:'香港理工大学讲座教授；RISports 所长',field:'肌肉骨骼生物力学、足踝/步态、运动科技与鞋具矫形',source:'The Hong Kong Polytechnic University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.polyu.edu.hk/best/people/academic-and-teaching-staff/prof-zhang-ming/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'The Hong Kong Polytechnic University 官方主页',bio:'港理工生物医学工程/运动科技讲座教授；RISports所长。'},
    {id:'A080',cn:'Annie Yan Wang',en:'Annie Yan Wang',title:'Assistant Professor',univ:'The Hong Kong Polytechnic University',role:'香港理工大学助理教授',field:'肌肉骨骼与运动生物力学、运动损伤与康复工程',source:'The Hong Kong Polytechnic University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.polyu.edu.hk/best/people/academic-and-teaching-staff/prof-annie-yan-wang/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'The Hong Kong Polytechnic University 官方主页',bio:'港理工助理教授；Sports Technology and Management硕士项目负责人。'},
    {id:'A081',cn:'Gary L.K. Shum',en:'Gary L.K. Shum',title:'Professor',univ:'Plymouth Marjon University',role:'Plymouth Marjon University 教授',field:'运动与肌肉骨骼生物力学、步态分析与康复',source:'Plymouth Marjon University 官方教师主页/目录',cred:'C-中文名待核',url:'https://www.marjon.ac.uk/about-marjon/staff-list-and-profiles/shum-professor-gary.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Plymouth Marjon University 官方主页',bio:'Plymouth Marjon University 教授，研究含香港合作者。'},
    {id:'A082',cn:'陈姝姝',en:'Shushu Chen',title:'Faculty',univ:'University of Birmingham',role:'英国任职；Professor',field:'体育政策与管理、重大赛事遗产与影响评估、体育促进发展',source:'University of Birmingham 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.birmingham.ac.uk/staff/profiles/sportex/chen-shushu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Birmingham 官方主页',bio:'首都体院客座教授；Loughborough 博硕。研究方向：体育政策与管理、重大赛事遗产与影响评估、体育促进发展。'},
    {id:'A083',cn:'彭器',en:'Qi Peng',title:'Faculty',univ:'Manchester Metropolitan University',role:'英国任职',field:'体育政策与管理、中国足球改革与治理、电竞治理、女子/青少年足球',source:'Manchester Metropolitan University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://scholar.google.com/citations?user=m1uTryoAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'成都体院本科、北京体院硕士、Loughborough 博士。研究方向：体育政策与管理、中国足球改革与治理、电竞治理、女子/青少年足球。'},
    {id:'A084',cn:'Ziyun Ding',en:'Ziyun Ding',title:'Faculty',univ:'University of Birmingham',role:'英国任职',field:'肌肉骨骼/神经肌肉骨骼生物力学、步态与康复、假肢矫形与可穿戴',source:'University of Birmingham 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.birmingham.ac.uk/staff/profiles/mechanical/ding-ziyun',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Birmingham 官方主页',bio:'南京航空航天大学机械本硕；利物浦大学博士。研究方向：肌肉骨骼/神经肌肉骨骼生物力学、步态与康复、假肢矫形与可穿戴。'},
    {id:'A085',cn:'Xijin Hua',en:'Xijin Hua',title:'Faculty',univ:'University of Exeter',role:'英国任职',field:'计算生物力学、肌肉骨骼与组织力学、医疗器械与矫形器',source:'University of Exeter 官方教师主页/目录',cred:'A-官方主页确认',url:'https://experts.exeter.ac.uk/40829-xijin-hua/about',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Exeter 官方主页',bio:'重庆大学硕士；利兹大学博士；曾任 ETH Zurich / Cambridge MSCA Fellow。研究方向：计算生物力学、肌肉骨骼与组织力学、医疗器械与矫形器。'},
    {id:'A086',cn:'Weijie Wang',en:'Weijie Wang',title:'Faculty',univ:'University of Dundee',role:'英国任职；Lecturer',field:'临床运动生物力学、步态分析、骨科与运动医学运动分析',source:'University of Dundee 官方教师主页/目录',cred:'A-官方主页确认',url:'https://discovery.dundee.ac.uk/en/persons/weijie-wang/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Dundee 官方主页',bio:'东南大学本科、大连理工计算力学、南京师范大学体育生物力学讲师（1988–1995）。研究方向：临床运动生物力学、步态分析、骨科与运动医学运动分析。'},
    {id:'A087',cn:'Jing Guan',en:'Jing Guan',title:'Faculty',univ:'Loughborough University',role:'英国任职；Lecturer',field:'体育管理与健康政策、身体活动与健康、体育保险与设施地理分析',source:'Loughborough University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.lboro.ac.uk/schools/sport-exercise-health-sciences/people/jing-guan/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Loughborough University 官方主页',bio:'贵州大学/对外经贸大学学历；曾任北京工商大学经管学院副院长/高级讲师。研究方向：体育管理与健康政策、身体活动与健康、体育保险与设施地理分析。'},
    {id:'A088',cn:'Xinpu (Peter) Wang',en:'Xinpu (Peter) Wang',title:'Lecturer',univ:'Liverpool John Moores University',role:'英国任职；Lecturer',field:'体育商业与管理、体育分析与体育科技',source:'Liverpool John Moores University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://profiles.ljmu.ac.uk/21034-xinpu-peter-wang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Liverpool John Moores University 官方主页',bio:'曾任职北京师范大学珠海校区体育管理、北师港浸大；2026 起 LJMU Sport Business 讲师。研究方向：体育商业与管理、体育分析与体育科技。'},
    {id:'A089',cn:'Bonnie Pang',en:'Bonnie Pang',title:'Associate Professor',univ:'University of Bath',role:'英国任职；Associate Professor',field:'体育/健康与体育教育社会学、华人离散群体身体活动与包容性',source:'University of Bath 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.bath.ac.uk/profiles/doctoral-coach-bonnie-pang/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Bath 官方主页',bio:'Senior Lecturer/Associate Professor；CUHK 本硕。研究方向：体育/健康与体育教育社会学、华人离散群体身体活动与包容性。'},
    {id:'A090',cn:'樊红',en:'Fan Hong',title:'Professor Emeritus',univ:'Bangor University (Emeritus)',role:'英国任职；荣休教授',field:'中国/亚洲体育史、奥林匹克与民族主义、武术与身体政治',source:'Bangor University (Emeritus) 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.bangor.ac.uk/staff/bbs/hong-fan-106847/en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Bangor University (Emeritus) 官方主页',bio:'Bangor 荣休教授；同期上海体育学院教授/奥林匹克研究；Routledge Handbook of Sport in China 主编。研究方向：中国/亚洲体育史、奥林匹克与民族主义、武术与身体政治。'},
    {id:'A091',cn:'Aiqin Liu',en:'Aiqin Liu',title:'Associate Professor',univ:'University of Leeds',role:'英国任职；Associate Professor',field:'人体生物力学、膝关节康复与辅助技术、运动与康复科学课程负责人',source:'University of Leeds 官方教师主页/目录',cred:'B-官方主页确认',url:'https://scholar.google.com/citations?user=qptdgYcAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'2008 赴英攻读博士；现任 Leeds Associate Professor in Human Biomechanics / MRes Sport Exercise and Rehabilitation 项目主任。研究方向：人体生物力学、膝关节康复与辅助技术、运动与康复科学课程负责人。'},
    {id:'A092',cn:'卢周翔',en:'Zhouxiang Lu',title:'Associate Professor',univ:'Maynooth University',role:'爱尔兰任职；Associate Professor',field:'体育史与民族主义、武术/电子竞技史、中国体育文化与认同',source:'Maynooth University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.maynoothuniversity.ie/chinese/our-people',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Maynooth Chinese dept Our People（含 Zhouxiang Lu）',bio:'Maynooth 中文研究副教授；Asian Journal of Sport History & Culture 学术编辑；与樊红合著多部中国体育史著作。研究方向：体育史与民族主义、武术/电子竞技史、中国体育文化与认同。'},
    {id:'A093',cn:'Shi Zhou',en:'Shi Zhou',title:'Adjunct Professor',univ:'Southern Cross University',role:'澳大利亚任职；兼职/附属教职',field:'运动生理学、神经肌肉对训练适应、运动干预与健康/运动表现',source:'Southern Cross University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://orcid.org/0000-0001-9038-5984',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Southern Cross University 官方主页',bio:'北京体育学院（北京体院）硕士、墨尔本大学博士；SCU 教授（1991–2023）现兼职教授；SCSEPF 相关。研究方向：运动生理学、神经肌肉对训练适应、运动干预与健康/运动表现。'},
    {id:'A094',cn:'Xu (Sean) Yan',en:'Xu (Sean) Yan',title:'Associate Professor',univ:'Victoria University',role:'澳大利亚任职；Associate Professor',field:'运动处方与健康、运动遗传、骨骼肌生理与运动生化机制',source:'Victoria University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://researchers.vu.edu.au/3232-sean-yan/about',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Victoria University 官方主页',bio:'同济大学本科；怀俄明硕博；哈佛 Joslin 博士后；现 Associate Professor。研究方向：运动处方与健康、运动遗传、骨骼肌生理与运动生化机制。'},
    {id:'A095',cn:'Xin Liu',en:'Xin Liu',title:'Adjunct Professor',univ:'The University of Queensland',role:'澳大利亚任职；Adjunct Professor',field:'太极/气功等中国传统运动、代谢健康与抑郁、运动与慢性病',source:'The University of Queensland 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hmns.uq.edu.au/profile/1196/xin-liu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'The University of Queensland 官方主页',bio:'UQ 荣誉副教授；公开著作含国家体育总局《开脉太极》等中文图书与中国武术期刊。研究方向：太极/气功等中国传统运动、代谢健康与抑郁、运动与慢性病。'},
    {id:'A096',cn:'Del P. Wong',en:'Del P. Wong',title:'Adjunct Professor',univ:'Flinders University',role:'澳大利亚任职；兼职/附属教职',field:'运动生理学、力量与体能、热应激与运动表现、老年运动',source:'Flinders University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://loop.frontiersin.org/people/402457/bio',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Flinders University 官方主页',bio:'Flinders Adjunct Professor；CUHK 教育学士/哲学硕士；挪威科技大运动生理博士；曾任教香港及山东体育学院。研究方向：运动生理学、力量与体能、热应激与运动表现、老年运动。'},
    {id:'A097',cn:'张智光',en:'Zhiguang Zhang',title:'Research Fellow',univ:'University of Wollongong',role:'澳大利亚任职；Research Fellow',field:'幼儿身体活动/久坐/睡眠、24小时行为、儿童健康促进',source:'University of Wollongong 官方教师主页/目录',cred:'A-官方主页确认',url:'https://scholars.uow.edu.au/zhiguang-zhang/grants',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Wollongong 官方主页',bio:'UOW Research Fellow；曾任北京师范大学讲师；主持国家社科基金相关项目；2026 ARC DECRA。研究方向：幼儿身体活动/久坐/睡眠、24小时行为、儿童健康促进。'},
    {id:'A098',cn:'Jia Han',en:'Jia Han',title:'Adjunct Professor',univ:'RMIT University (Adjunct)',role:'澳大利亚任职；兼职/附属教职',field:'运动与肌骨物理治疗、本体感觉与运动控制、运动康复',source:'RMIT University (Adjunct) 官方教师主页/目录',cred:'B-官方主页确认',url:'https://scholar.google.com/citations?user=3IpwhyUAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'RMIT Adjunct Professor；主职上海健康医学院/上海体院相关物理治疗教授；澳洲注册物理治疗师。研究方向：运动与肌骨物理治疗、本体感觉与运动控制、运动康复。'},
    {id:'A099',cn:'Stephen Sau-Shing Cheung',en:'Stephen Sau-Shing Cheung',title:'Distinguished Professor',univ:'Brock University',role:'加拿大任职；Distinguished Professor',field:'环境运动生理学、热/冷/海拔与运动表现、职业与精英运动员热适应',source:'Brock University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://scholar.google.com/citations?user=5rhyQkkAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'环境工效学 Distinguished Professor。研究方向：环境运动生理学、热/冷/海拔与运动表现、职业与精英运动员热适应。'},
    {id:'A100',cn:'Jing Xian Li',en:'Jing Xian Li',title:'Professor',univ:'University of Ottawa',role:'加拿大任职；Professor',field:'运动生物力学、太极与姿势控制、下肢本体感觉与老年运动',source:'University of Ottawa 官方教师主页/目录',cred:'B-官方主页确认',url:'https://www.uottawa.ca/faculty-health-sciences/human-kinetics/knowledge-domains',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Ottawa 官方主页',bio:'uOttawa Human Kinetics 教授；CIHR/SSHRC 资助。研究方向：运动生物力学、太极与姿势控制、下肢本体感觉与老年运动。'},
    {id:'A101',cn:'Tao Liu',en:'Tao Liu',title:'Assistant Professor',univ:'Ontario Tech University',role:'加拿大任职；Assistant Professor',field:'计算生物力学、跑鞋与可穿戴、辅助器械与临床生物力学',source:'Ontario Tech University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://engineering.ontariotechu.ca/people/mme/dr-tao-liu.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Ontario Tech University 官方主页',bio:'东北大学（沈阳）机械本硕、阿尔伯塔大学生物力学博士；现 Assistant Professor。研究方向：计算生物力学、跑鞋与可穿戴、辅助器械与临床生物力学。'},
    {id:'A102',cn:'Qingguo Li',en:'Qingguo Li',title:'Professor',univ:'Queen\'s University',role:'加拿大任职；Professor',field:'步态与下肢生物力学、可穿戴传感、生物力学能量收集与康复机器人',source:'Queen\'s University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://smithengineering.queensu.ca/directory/faculty/qingguo-li.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Queen\'s University 官方主页',bio:'Queen\'s 教授；曾访学浙江大学；步态与运动相关生物力学。研究方向：步态与下肢生物力学、可穿戴传感、生物力学能量收集与康复机器人。'},
    {id:'A103',cn:'Danlin Wu',en:'Danlin Wu',title:'Researcher',univ:'German Sport University Cologne',role:'德国任职；Lecturer',field:'中欧体育政策、中国体育治理、体育发展与休闲研究',source:'German Sport University Cologne 官方教师主页/目录',cred:'C-待核观察',url:'https://fis.dshs-koeln.de/en/persons/danlin-wu/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'German Sport University Cologne 官方主页',bio:'科隆体院研究所研究人员/博士生；中国—欧洲体育政策研究中心协调人；夏季学校讲师；非正教授职。研究方向：中欧体育政策、中国体育治理、体育发展与休闲研究。'},
    {id:'A104',cn:'Nana Wu',en:'Nana Wu',title:'Assistant Professor',univ:'McMaster University',role:'加拿大任职；兼职/附属教职',field:'身体活动与健康行为、肥胖与1型糖尿病、证据综合与政策转化',source:'McMaster University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.mcmasterforum.org/about-us/people/bio/nana-wu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'McMaster University 官方主页',bio:'McMaster 兼职助理教授；上海体育大学运动与健康科学硕士、UBC 运动机能学博士；Chinese Outreach 科学负责人。研究方向：身体活动与健康行为、肥胖与1型糖尿病、证据综合与政策转化。'},
    {id:'A105',cn:'Yuwen Zheng',en:'Yuwen Zheng',title:'Assistant Lecturer',univ:'University of Alberta',role:'加拿大任职；Assistant Lecturer',field:'个人健康与福祉、教练学、老年人身体活动',source:'University of Alberta 官方教师主页/目录',cred:'B-官方主页确认',url:'https://apps.ualberta.ca/directory/person/yuwen16',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Alberta 官方主页',bio:'UAlberta KSR ATS Assistant Lecturer；教授 KIN/HE ED 课程。研究方向：个人健康与福祉、教练学、老年人身体活动。'},
    {id:'A106',cn:'陈志佳',en:'Chih-Chia (JJ) Chen',title:'Assistant Professor',univ:'University of Iowa',role:'美国任职；Iowa HSHP 助理教授',field:'适应体育、智力障碍/唐氏综合征运动学习与执行功能、包容性身体活动',source:'University of Iowa 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hshp.uiowa.edu/people/chih-chia-jj-chen',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Iowa 官方主页',bio:'Iowa HSHP 助理教授；台湾台南师院教育学士、台湾师范大学适应体育硕士、ASU 博士；2024 起转任 Iowa（此前密西西比州立副教授）。研究方向：适应体育；智力障碍/唐氏综合征运动学习与执行功能；包容性身体活动。'},
    {id:'A107',cn:'Zheng Wang',en:'Zheng Wang',title:'Associate Professor',univ:'University of Florida',role:'美国任职；UF Applied Physiology & Kinesiology 副教授',field:'运动神经科学、神经发育障碍（自闭症等）感觉运动与脑成像、老年神经退行风险',source:'University of Florida 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hhp.ufl.edu/directory/zheng-wang/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Florida 官方主页',bio:'首都医科大学医学学士、首都体育学院心理学硕士、Penn State 运动学博士；UF Applied Physiology & Kinesiology 副教授。研究方向：运动神经科学；神经发育障碍（自闭症等）感觉运动与脑成像；老年神经退行风险。'},
    {id:'A108',cn:'He Wang',en:'He Wang',title:'Professor',univ:'Ball State University',role:'美国任职；Ball State 运动科学教授；ICSPAH 会员',field:'运动生物力学、步态与落地力学、负荷携带与胫骨应力、临床生物力学',source:'Ball State University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.bsu.edu/academics/collegesanddepartments/kinesiology/about/faculty-and-staff/exercise-science/wanghenry',url_status:'ok',url_checked_at:'2026-10-15',urlNote:'Ball State University 官方主页',bio:'成都体院运动医学本科、国家体育总局体育科学研究所生物力学硕士、UGA 运动科学博士；Ball State 运动科学教授；ICSPAH 会员。研究方向：运动生物力学；步态与落地力学；负荷携带与胫骨应力；临床生物力学。'},
    {id:'A109',cn:'Zhan (John) Liu',en:'Zhan (John) Liu',title:'Professor',univ:'Springfield College',role:'美国任职；曾任 ICSPAH 会长；中国奥委会 Team China 顾问',field:'运动学习与控制、儿童基本运动技能与脑功能、运动损伤预防与康复',source:'Springfield College 官方教师主页/目录',cred:'A-官方主页确认',url:'https://springfield.edu/directory/zhan-john-liu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Springfield College 官方主页',bio:'武汉体育学院体育教育学士；曾任 ICSPAH 会长；中国奥委会 Team China 顾问；中国体育科学期刊编委。研究方向：运动学习与控制；儿童基本运动技能与脑功能；运动损伤预防与康复。'},
    {id:'A110',cn:'Li-Shan Chou',en:'Li-Shan Chou',title:'Professor',univ:'Purdue University',role:'美国任职；Purdue Health & Kinesiology 系主任/教授',field:'步态与平衡生物力学、双任务步态、轻度脑外伤功能恢复、老龄化移动能力',source:'Purdue University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hhs.purdue.edu/directory/li-shan-chou/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Purdue University 官方主页',bio:'Purdue Health & Kinesiology 系主任/教授（2025.7 起）；台湾大同工学院机械本科；Gait & Posture 主编。研究方向：步态与平衡生物力学；双任务步态；轻度脑外伤功能恢复；老龄化移动能力。'},
    {id:'A111',cn:'Xiaogang Hu',en:'Xiaogang Hu',title:'Professor',univ:'Penn State University',role:'美国任职；Kinesiology 与机械工程双聘教授/Huck Chair',field:'神经康复、生物/仿生手神经控制、神经-机器接口与刺激、居家运动监测',source:'Penn State University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hhd.psu.edu/contact/xiaogang-hu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Penn State University 官方主页',bio:'清华大学机械工程学士、Penn State 运动学博士；Kinesiology 与机械工程双聘教授/Huck Chair。研究方向：神经康复；生物/仿生手神经控制；神经-机器接口与刺激；居家运动监测。'},
    {id:'A112',cn:'Tianou Zhang',en:'Tianou Zhang',title:'Assistant Professor',univ:'University of the Pacific',role:'美国任职；Pacific Health & Exercise Sciences 助理教授',field:'运动营养与炎症、植物化学物与离心运动损伤、肌少症与老年肌肉健康',source:'University of the Pacific 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.pacific.edu/campus-directory/tianou-zhang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of the Pacific 官方主页',bio:'Pacific Health & Exercise Sciences 助理教授（2026 Eberhardt Fellow）；中山大学预防医学学士、北京大学运动医学（运动营养）硕士、UMN 运动生理学博士；此前 UTSA。研究方向：运动营养与炎症；植物化学物与离心运动损伤；肌少症与老年肌肉健康。'},
    {id:'A113',cn:'Yi Sun',en:'Yi Sun',title:'Assistant Professor',univ:'Gordon College',role:'美国任职；Gordon 运动学助理教授',field:'运动生理学、老龄化身体/认知功能、肠道菌群与运动干预、转化老年研究',source:'Gordon College 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.gordon.edu/people/yi-sun',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Gordon College 官方主页',bio:'北京体育大学学士、UIUC 博士、UAB 博士后；Gordon 运动学助理教授；来自哈尔滨。研究方向：运动生理学；老龄化身体/认知功能；肠道菌群与运动干预；转化老年研究。'},
    {id:'A114',cn:'YuChun (Jean) Chen',en:'YuChun (Jean) Chen',title:'Associate Professor',univ:'Western Kentucky University',role:'美国任职；WKU 体育教育副教授',field:'体育教师教育、体育教学与活动量促进、户外/在家教育体育课程',source:'Western Kentucky University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.wku.edu/pe/staff/yuchun_chen',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Western Kentucky University 官方主页',bio:'台湾师范大学体育教育学士、CSULB 硕士、Alabama 体育教育学博士；WKU 体育教育副教授。研究方向：体育教师教育；体育教学与活动量促进；户外/在家教育体育课程。'},
    {id:'A115',cn:'Kelvin Wu (Chien-Ting Wu)',en:'Kelvin Wu (Chien-Ting Wu)',title:'Associate Professor',univ:'St. Mary\'s University',role:'美国任职；Exercise and Sport Science 系主任/副教授',field:'神经认知运动学、身体活动/体适能与认知、高强度功能性训练与脑健康',source:'St. Mary\'s University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.stmarytx.edu/academics/faculty/kelvin-wu/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'St. Mary\'s University 官方主页',bio:'生于台北；台北市立大学本硕；UIUC 神经认知运动学博士；现 Exercise and Sport Science 系主任/副教授。研究方向：神经认知运动学；身体活动/体适能与认知；高强度功能性训练与脑健康。'},
    {id:'A116',cn:'Kaigang Li',en:'Kaigang Li',title:'Associate Professor',univ:'Colorado State University',role:'美国任职；CSU Health & Exercise Science 副教授/APPAH 实验室主任',field:'身体活动行为与健康、青少年风险行为、可穿戴与体力活动评估、自然暴露与健康',source:'Colorado State University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.chhs.colostate.edu/hes-hpcrl/research/lab-for-the-assessment-and-promotion-of-physical-activity-and-health/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Colorado State University 官方主页',bio:'CSU Health & Exercise Science 副教授/APPAH 实验室主任；赴美前任职中国体育科学研究所运动生理学副教授（AAHB 获奖简介）。研究方向：身体活动行为与健康；青少年风险行为；可穿戴与体力活动评估；自然暴露与健康。'},
    {id:'A117',cn:'Pei-Chun Kao',en:'Pei-Chun Kao',title:'Associate Professor',univ:'University of Massachusetts Lowell',role:'美国任职；UMass Lowell Physical Therapy and Kinesiology 副教授',field:'步态生物力学与神经肌肉控制、外骨骼适应、疲劳与认知-行走干扰、防跌倒',source:'University of Massachusetts Lowell 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.uml.edu/health-sciences/pt/faculty/kao-pei-chun.aspx',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Massachusetts Lowell 官方主页',bio:'台湾大学物理治疗学士、Michigan 运动科学硕博；UMass Lowell Physical Therapy and Kinesiology 副教授。研究方向：步态生物力学与神经肌肉控制；外骨骼适应；疲劳与认知-行走干扰；防跌倒。'},
    {id:'A118',cn:'Hui-Ying Luk',en:'Hui-Ying Luk',title:'Associate Professor',univ:'Texas Tech University',role:'美国任职；Texas Tech Kinesiology & Sport Management 副教授',field:'运动生理学、骨骼肌与代谢、力量与体能、运动适应',source:'Texas Tech University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.depts.ttu.edu/ksm/about_ksm/faculty_and_staff/hui_ying_luk.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Texas Tech University 官方主页',bio:'Texas Tech Kinesiology & Sport Management 副教授；香港浸会大学体育与康乐管理学士、Springfield 力量与体能硕士、UConn/UNT 运动生理学相关硕博。研究方向：运动生理学；骨骼肌与代谢；力量与体能；运动适应。'},
    {id:'A119',cn:'Zheng Wang',en:'Zheng Wang',title:'Assistant Professor',univ:'University of Wisconsin–La Crosse',role:'美国任职；UWL Exercise & Sport Science 助理教授',field:'运动学习、高吸入氧分数与运动技能学习、康复与运动科学教学',source:'University of Wisconsin–La Crosse 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.uwlax.edu/profile/zwang/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Wisconsin–La Crosse 官方主页',bio:'UWL Exercise & Sport Science 助理教授；南京中医药大学康复科学学士、LSU 运动学/运动科学博士；与 UF 的 Zheng Wang 为不同人。研究方向：运动学习；高吸入氧分数与运动技能学习；康复与运动科学教学。'},
    {id:'A120',cn:'Zidong Li',en:'Zidong Li',title:'Assistant Professor',univ:'Christopher Newport University',role:'美国任职；CNU 助理教授',field:'运动生理学、热环境与低氧运动、运动性肌肉损伤与恢复、特种人群表现',source:'Christopher Newport University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://cnu.edu/faculty/zidongli.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Christopher Newport University 官方主页',bio:'北京体育大学运动科学学士、SIU Carbondale 硕士、UNM 运动生理学博士；CNU 助理教授（教授运动生理/测试处方/运动营养）。研究方向：运动生理学；热环境与低氧运动；运动性肌肉损伤与恢复；特种人群表现。'},
    {id:'A121',cn:'Ting Liu',en:'Ting Liu',title:'Dean',univ:'Texas A&M University–San Antonio',role:'美国任职；TAMUSA 研究生院院长；曾任 Texas State HHP 教授',field:'儿童运动发展、自闭症谱系儿童运动干预与服务学习、动作发展教学',source:'Texas A&M University–San Antonio 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.tamusa.edu/academics/college-of-graduate-studies/deans-message.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Texas A&M University–San Antonio 官方主页',bio:'现任 TAMUSA 研究生院院长；此前 Texas State HHP 教授 15 年；北京体育大学体育教育学士、Boise State 硕士、UT Austin 运动学博士。研究方向：儿童运动发展；自闭症谱系儿童运动干预与服务学习；动作发展教学。'},
    {id:'A122',cn:'王瑞',en:'Rui Wang',title:'Senior Lecturer',univ:'Swedish School of Sport and Health Sciences (GIH)',role:'瑞典任职；GIH 高级讲师/Docent',field:'身体活动与脑健康、老龄化与痴呆流行病学、心-脑通路、可穿戴早期识别',source:'Swedish School of Sport and Health Sciences (GIH) 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.gih.se/english/about-gih/personnel/rui-wang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Swedish School of Sport and Health Sciences (GIH) 官方主页',bio:'GIH 高级讲师/Docent；山东大学预防医学本科/卫生统计硕士、Karolinska 博士；与山东大学合作。研究方向：身体活动与脑健康；老龄化与痴呆流行病学；心-脑通路；可穿戴早期识别。'},
    {id:'A123',cn:'Qiang Zhang',en:'Qiang Zhang',title:'Senior Scientist',univ:'ETH Zurich',role:'瑞士任职；ETH Laboratory for Movement Biomechanics Senior Scientist',field:'运动生物力学、关节接触生物力学、骨关节炎相关力学、步态与关节负荷',source:'ETH Zurich 官方教师主页/目录',cred:'C-需进一步核实',url:'https://movement.ethz.ch/the-group/people.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'ETH Zurich 官方主页',bio:'ETH Laboratory for Movement Biomechanics Senior Scientist。研究方向：运动生物力学；关节接触生物力学；骨关节炎相关力学；步态与关节负荷。'},
    {id:'A124',cn:'Yun Chang',en:'Yun Chang',title:'Associate Professor',univ:'Illinois State University',role:'美国任职；ISU School of Kinesiology and Recreation 副教授',field:'户外冒险教育、青少年积极发展、休闲/户外与压力生物标志物、康乐管理',source:'Illinois State University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://kinrec.illinoisstate.edu/faculty-staff/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Illinois State University 官方主页',bio:'ISU School of Kinesiology and Recreation 副教授；国立台湾体育大学康乐管理本硕、Indiana 博士；偏康乐/户外，归属 KNR 学院。研究方向：户外冒险教育；青少年积极发展；休闲/户外与压力生物标志物；康乐管理。'},
    {id:'A125',cn:'Nicky Wu',en:'Nicky Wu',title:'Faculty',univ:'Illinois State University',role:'美国任职；ISU KNR 教职员（康乐方向）',field:'休闲行为与自然资源管理、GIS/VR 与游憩决策、体育休闲管理',source:'Illinois State University 官方教师主页/目录',cred:'C-需进一步核实',url:'https://news.illinoisstate.edu/2020/11/cast-new-faculty-profile-series-dr-nicky-wu-kinesiology-and-recreation/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Illinois State University 官方主页',bio:'成长于台湾；台湾师范大学运动休闲管理硕士、Michigan State 博士；ISU KNR 教职员（康乐方向）。研究方向：休闲行为与自然资源管理；GIS/VR 与游憩决策；体育休闲管理。'},
    {id:'A126',cn:'Zhong Liu',en:'Zhong Liu',title:'Teaching Assistant Professor',univ:'Appalachian State University',role:'美国任职；App State Kinesiology Teaching Assistant Professor',field:'人体解剖学教学、运动解剖学实验、预防医学背景的运动科学教学',source:'Appalachian State University 官方教师主页/目录',cred:'C-需进一步核实',url:'https://phes.appstate.edu/faculty-staff/zhong-liu-md',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Appalachian State University 官方主页',bio:'App State Kinesiology Teaching Assistant Professor；东南大学预防医学学士/人体解剖学硕士；偏教学岗，非研究教授。研究方向：人体解剖学教学；运动解剖学实验；预防医学背景的运动科学教学。'},
    {id:'A127',cn:'Shenghui Wu',en:'Shenghui Wu',title:'Professor',univ:'Appalachian State University',role:'美国任职；App State 公共卫生教授（体力活动相关研究）',field:'身体活动与慢性病流行病学、生活方式与癌症/代谢风险、体力活动指南依从',source:'Appalachian State University 官方教师主页/目录',cred:'C-需进一步核实',url:'https://phes.appstate.edu/faculty-staff/shenghui-wu-md-phd',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Appalachian State University 官方主页',bio:'App State 公共卫生教授；东南大学本硕、港中文流行病学博士；研究含体力活动，主职 Public Health（与 Kinesiology 同学院）。研究方向：身体活动与慢性病流行病学；生活方式与癌症/代谢风险；体力活动指南依从。'},
    {id:'A128',cn:'Fuzhong Li',en:'Fuzhong Li',title:'Senior Scientist',univ:'Oregon Research Institute',role:'美国任职；ORI Senior Scientist；太极与防跌倒研究',field:'太极/运动干预与防跌倒、老龄化身体功能、身体活动流行病学与转化',source:'Oregon Research Institute 官方教师主页/目录',cred:'C-需进一步核实',url:'https://www.ori.org/project/li-fuzhong/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Oregon Research Institute 官方主页',bio:'ORI Senior Scientist；长期 NIH/CDC 太极与防跌倒项目；与上海体育大学等有中外合作发表。研究方向：太极/运动干预与防跌倒；老龄化身体功能；身体活动流行病学与转化。'},
    {id:'A129',cn:'Zhujun Pan',en:'Zhujun Pan',title:'Associate Professor',univ:'Mississippi State University',role:'美国任职；Associate Professor',field:'神经运动控制、老年与帕金森运动功能、双手协调与学习迁移、特殊人群运动干预',source:'Mississippi State University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.kinesiology.msstate.edu/directory/zp147',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Mississippi State University 官方主页',bio:'副教授。研究方向：神经运动控制；老年与帕金森运动功能；双手协调与学习迁移；特殊人群运动干预。'},
    {id:'A130',cn:'Xi Jin',en:'Xi Jin',title:'Assistant Professor',univ:'Louisiana State University Shreveport',role:'美国任职；Assistant Professor',field:'身体活动、肥胖、营养、运动能量消耗预测与流行病学',source:'Louisiana State University Shreveport 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.lsus.edu/xi-jin-phd',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Louisiana State University Shreveport 官方主页',bio:'助理教授（Kinesiology & Health Science / Public Health & Human Performance）。研究方向：身体活动；肥胖；营养；运动能量消耗预测与流行病学。'},
    {id:'A131',cn:'Yiyang Chen',en:'Yiyang Chen',title:'Assistant Professor',univ:'University of Memphis',role:'美国任职；Assistant Professor',field:'运动生物力学、性别差异与疲劳、可穿戴技术、全身重复性动作协同与损伤预防',source:'University of Memphis 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.memphis.edu/healthsciences/overview/faculty/yiyangchen.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Memphis 官方主页',bio:'助理教授（Exercise, Sport & Movement Sciences）。研究方向：运动生物力学；性别差异与疲劳；可穿戴技术；全身重复性动作协同与损伤预防。'},
    {id:'A132',cn:'Sisi Chen',en:'Sisi Chen',title:'Assistant Professor',univ:'Brenau University',role:'美国任职；Assistant Professor',field:'身体活动与公共卫生、运动发展与学习、特殊人群运动、测试评价与体适能',source:'Brenau University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.brenau.edu/people/sisi-chen-ph-d/',url_status:'ok',url_checked_at:'2026-10-15',urlNote:'Brenau University 官方主页',bio:'助理教授（Exercise Science）。研究方向：身体活动与公共卫生；运动发展与学习；特殊人群运动；测试评价与体适能。'},
    {id:'A133',cn:'Guorun (Dante) Xing',en:'Guorun (Dante) Xing',title:'Assistant Professor',univ:'University of Wisconsin–La Crosse',role:'美国任职；Assistant Professor',field:'运动营养、营养与认知功能、表现提升、体重管理、战术运动员训练、力量与体能',source:'University of Wisconsin–La Crosse 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.uwlax.edu/profile/gxing/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Wisconsin–La Crosse 官方主页',bio:'助理教授（Exercise & Sport Science）。研究方向：运动营养；营养与认知功能；表现提升；体重管理；战术运动员训练；力量与体能。'},
    {id:'A134',cn:'Peixing Jiang',en:'Peixing Jiang',title:'Clinical Associate Professor',univ:'Valparaiso University',role:'美国任职；Clinical Associate Professor',field:'人体运动生物力学（步态与运动技能）、力量训练体系与周期化、运动表现',source:'Valparaiso University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.valpo.edu/profiles/peixing-jiang-ed-d/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Valparaiso University 官方主页',bio:'临床副教授（Exercise Science）。研究方向：人体运动生物力学（步态与运动技能）；力量训练体系与周期化；运动表现。'},
    {id:'A135',cn:'Jiabei Zhang',en:'Jiabei Zhang',title:'Professor',univ:'Western Michigan University',role:'美国任职；Professor',field:'适应体育、特殊体育教育研究生项目协调、残疾儿童身体活动',source:'Western Michigan University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://wmich.edu/humanperformance/directory/zhang',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Western Michigan University 官方主页',bio:'教授（Adapted Physical Education）。研究方向：适应体育；特殊体育教育研究生项目协调；残疾儿童身体活动。'},
    {id:'A136',cn:'Junhai Xu',en:'Junhai Xu',title:'Assistant Professor',univ:'Louisiana Tech University',role:'美国任职；Assistant Professor',field:'运动生理学、抗阻训练与心肌耗氧、运动处方与表现',source:'Louisiana Tech University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.latech.edu/directory/junhai-xu.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Louisiana Tech University 官方主页',bio:'助理教授（Kinesiology）。研究方向：运动生理学；抗阻训练与心肌耗氧；运动处方与表现。'},
    {id:'A137',cn:'Zhijing Chen',en:'Zhijing Chen',title:'Assistant Professor',univ:'Southern Illinois University Carbondale',role:'美国任职；Assistant Professor',field:'体育管理、体育营销与消费者行为、运动员行动主义、体育博彩与决策',source:'Southern Illinois University Carbondale 官方教师主页/目录',cred:'A-官方主页确认',url:'https://provost.siu.edu/about/new-faculty/tenure-faculty-2024.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Southern Illinois University Carbondale 官方主页',bio:'SIU 2024 新晋 tenure-track 体育管理助理教授（College of Health and Human Sciences）。研究方向：体育管理；体育营销与消费者行为；运动员行动主义；体育博彩与决策。'},
    {id:'A138',cn:'Fan Gao',en:'Fan Gao',title:'Associate Professor',univ:'University of Kentucky',role:'美国任职；Associate Professor',field:'临床生物力学、卒中/脑瘫/截肢/糖尿病与老龄化运动障碍评估与干预、步态与矫形',source:'University of Kentucky 官方教师主页/目录',cred:'A-官方主页确认',url:'https://education.uky.edu/people/fan-gao',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Kentucky 官方主页',bio:'副教授（Kinesiology and Health Promotion，兼 Biomedical Engineering）。研究方向：临床生物力学；卒中/脑瘫/截肢/糖尿病与老龄化运动障碍评估与干预；步态与矫形。'},
    {id:'A139',cn:'Ye Liu',en:'Ye Liu',title:'Associate Professor',univ:'University of Cincinnati',role:'美国任职；Associate Professor',field:'临床解剖与生物力学、运动科学/解剖教学、神经解剖与运动系统康复教育',source:'University of Cincinnati 官方教师主页/目录',cred:'A-官方主页确认',url:'https://researchdirectory.uc.edu/p/liu6y4',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Cincinnati 官方主页',bio:'副教授（Rehabilitation, Exercise and Nutrition Sciences）。研究方向：临床解剖与生物力学；运动科学/解剖教学；神经解剖与运动系统康复教育。'},
    {id:'A140',cn:'Qing-Hui Chen',en:'Qing-Hui Chen',title:'Professor',univ:'Michigan Technological University',role:'美国任职；Professor',field:'心血管/神经生理与运动科学、运动训练对自主神经与心血管功能调节、心衰与代谢紊乱神经机制',source:'Michigan Technological University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.mtu.edu/kip/area/faculty-staff/faculty/chen/index.html',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Michigan Technological University 官方主页',bio:'教授（Kinesiology and Integrative Physiology）。研究方向：心血管/神经生理与运动科学；运动训练对自主神经与心血管功能调节；心衰与代谢紊乱神经机制。'},
    {id:'A141',cn:'Zhiying (Jenny) Shan',en:'Zhiying (Jenny) Shan',title:'Professor',univ:'Michigan Technological University',role:'美国任职；Professor',field:'盐敏感性高血压中枢机制、脑肾素原受体与 orexin、应激/神经炎症与代谢综合征、分子运动生理学相关教学',source:'Michigan Technological University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.mtu.edu/kip/area/faculty-staff/faculty/shan/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Michigan Technological University 官方主页',bio:'教授（KIP）。研究方向：盐敏感性高血压中枢机制；脑肾素原受体与 orexin；应激/神经炎症与代谢综合征；分子运动生理学相关教学。'},
    {id:'A142',cn:'Yu-Ping Chen',en:'Yu-Ping Chen',title:'Professor',univ:'Georgia State University',role:'美国任职；Professor',field:'儿童脑瘫上肢功能康复、虚拟现实与机器人干预、婴儿抓伸运动约束因素、应用运动学',source:'Georgia State University 官方教师主页/目录；Google Scholar 备用',cred:'A-官方主页确认',url:'https://scholar.google.com/citations?user=7PHKATUAAAAJ&hl=en',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Google Scholar',bio:'教授（Physical Therapy）兼 Health Sciences 博士项目主任；台湾大学物理治疗学士、Boston University 应用运动学 ScD。研究方向：儿童脑瘫上肢功能康复；虚拟现实与机器人干预；婴儿抓伸运动约束因素；应用运动学。'},
    {id:'A143',cn:'Jiaying Wang',en:'Jiaying Wang',title:'Assistant Professor',univ:'Missouri Southern State University',role:'美国任职；Assistant Professor',field:'体育消费者行为、体育传播、体育全球化、体育营销与场馆/风险管理',source:'Missouri Southern State University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://www.mssu.edu/academics/education/kinesiology/kinesiology-faculty.php',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Missouri Southern State University 官方主页',bio:'助理教授兼 Sport & Recreation Management 研究生协调人。研究方向：体育消费者行为；体育传播；体育全球化；体育营销与场馆/风险管理。'},
    {id:'A144',cn:'Weiqing Ge',en:'Weiqing Ge',title:'Chair',univ:'Central Michigan University',role:'美国任职；Chair',field:'物理治疗教育与文化谦逊、肌骨超声、生物医学工程交叉、肩/胸骨皮肤应变与肩部运动生物力学',source:'Central Michigan University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.cmich.edu/people/WEIQING-GE',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Central Michigan University 官方主页',bio:'CMU Physical Therapy Program Chairperson。研究方向：物理治疗教育与文化谦逊；肌骨超声；生物医学工程交叉；肩/胸骨皮肤应变与肩部运动生物力学。'},
    {id:'A145',cn:'Shih-Chun (Alvin) Kao',en:'Shih-Chun (Alvin) Kao',title:'Associate Professor',univ:'Purdue University',role:'美国任职；Associate Professor',field:'身体活动与认知、运动心理生理学、执行功能与记忆、学校/职场多模态运动+正念干预',source:'Purdue University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hhs.purdue.edu/directory/alvin-kao/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Purdue University 官方主页',bio:'副教授（Health and Kinesiology）。研究方向：身体活动与认知；运动心理生理学；执行功能与记忆；学校/职场多模态运动+正念干预。'},
    {id:'A146',cn:'Bo Li',en:'Bo Li',title:'Associate Professor',univ:'Southern Methodist University',role:'美国任职；Associate Professor',field:'数字媒体与体育品牌、体育消费者行为、奥运/赛事媒介呈现、全球体育治理与管理',source:'Southern Methodist University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.smu.edu/simmons/about-us/directory/applied-physiology-and-sport-management/li',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'Southern Methodist University 官方主页',bio:'副教授兼体育管理硕士项目主任。研究方向：数字媒体与体育品牌；体育消费者行为；奥运/赛事媒介呈现；全球体育治理与管理。'},
    {id:'A147',cn:'Hanhan Xue',en:'Hanhan Xue',title:'Associate Professor',univ:'University of Kansas',role:'美国任职；Associate Professor',field:'体育组织战略管理、国际体育商业、电竞管理与产业经济文化、质性研究方法',source:'University of Kansas 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hses.ku.edu/people/hanhan-xue',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Kansas 官方主页',bio:'副教授（2026 自 FSU 转任 KU）。研究方向：体育组织战略管理；国际体育商业；电竞管理与产业经济文化；质性研究方法。'},
    {id:'A148',cn:'Bo Yu',en:'Bo Yu',title:'Assistant Professor',univ:'University of Minnesota Twin Cities',role:'美国任职；Assistant Professor',field:'运动员品牌与创新技术、电竞营销、直播/VR/AI 与粉丝参与、运动员福祉与 NIL 教育',source:'University of Minnesota Twin Cities 官方教师主页/目录',cred:'A-官方主页确认',url:'https://kin.umn.edu/bo-yu',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Minnesota Twin Cities 官方主页',bio:'助理教授（Sport Management）。研究方向：运动员品牌与创新技术；电竞营销；直播/VR/AI 与粉丝参与；运动员福祉与 NIL 教育。'},
    {id:'A149',cn:'Chang Liu',en:'Chang Liu',title:'Assistant Professor',univ:'University of Illinois Chicago',role:'美国任职；Assistant Professor',field:'老龄化与神经疾病移动能力、跌倒风险、步态扰动平衡、运动捕捉/可穿戴传感与移动脑成像 EEG',source:'University of Illinois Chicago 官方教师主页/目录',cred:'B-官方主页确认',url:'https://ahs.uic.edu/profiles/liu-chang/',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'University of Illinois Chicago 官方主页',bio:'助理教授（Kinesiology and Nutrition）。研究方向：老龄化与神经疾病移动能力；跌倒风险；步态扰动平衡；运动捕捉/可穿戴传感与移动脑成像 EEG。'},
    {id:'A150',cn:'Zhaojing Chen',en:'Zhaojing Chen',title:'Associate Professor',univ:'California State University, San Bernardino',role:'美国任职；Associate Professor',field:'运动与骨肌代谢、骨质疏松/肌少症、老年骨折风险与预防、运动生理学',source:'California State University, San Bernardino 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.csusb.edu/profile/zhaojing.chen',url_status:'ok',url_checked_at:'2026-10-13',urlNote:'California State University, San Bernardino 官方主页',bio:'副教授（Kinesiology）。研究方向：运动与骨肌代谢；骨质疏松/肌少症；老年骨折风险与预防；运动生理学。'},
    {id:'A151',cn:'Zhen Yan',en:'Zhen Yan',title:'Professor',univ:'Virginia Tech',role:'美国任职；Professor',field:'运动医学、运动生理学、运动防治心血管/代谢/神经退行性疾病与癌症机制',source:'Virginia Tech 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hnfe.vt.edu/people/faculty/zhen-yan.html',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Virginia Tech 官方主页',bio:'Department of Human Nutrition, Foods, and Exercise 教授、Fralin Biomedical Research Institute 运动医学研究中心主任；天津体育学院客座教授；Google Scholar：https://scholar.google.com/citations?user=kaxv7NUAAAAJ&hl=en。研究方向：运动医学；运动生理学；运动防治心血管/代谢/神经退行性疾病与癌症机制。'},
    {id:'A152',cn:'Cheng Tu Hsieh',en:'Cheng Tu Hsieh',title:'Professor',univ:'California State University, Chico',role:'美国任职；Professor',field:'运动生物力学、生物力学分析与运动表现提升、生物力学教学',source:'California State University, Chico 官方教师主页/目录',cred:'A-官方主页确认',url:'https://apps.csuchico.edu/directory/Employee/cthsieh',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'California State University, Chico 官方主页',bio:'Department of Kinesiology 教授、ISBS 理事/官员；国立体育大学（National Taiwan Sport University）体育学学士、台北市立大学副学士。研究方向：运动生物力学；生物力学分析与运动表现提升；生物力学教学。'},
    {id:'A153',cn:'Yizhou (Tyreal) Qian',en:'Yizhou (Tyreal) Qian',title:'Associate Professor',univ:'Louisiana State University',role:'美国任职；Associate Professor',field:'体育管理、电竞与体育产业服务营销、数字传播与应用人工智能',source:'Louisiana State University 官方教师主页/目录',cred:'A-官方主页确认',url:'https://www.lsu.edu/chse/kinesiology/about/faculty-and-staff/qian-yizhou.php',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Louisiana State University 官方主页',bio:'School of Kinesiology 副教授；上海体育大学体育赛事管理硕士、厦门理工学院本科、佐治亚大学体育管理博士。研究方向：体育管理；电竞与体育产业服务营销；数字传播与应用人工智能。'},
    {id:'A154',cn:'Chenxiang "Charlie" Song',en:'Chenxiang "Charlie" Song',title:'Associate Professor',univ:'University of West Florida',role:'美国任职；Associate Professor',field:'体育管理、大型体育赛事遗产、体育市场与场馆赛后运营政策',source:'University of West Florida 官方教师主页/目录',cred:'A-官方主页确认',url:'https://uwf.edu/lbjcob/departments/commerce/faculty/dr-chenxiang-charlie-song.html',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of West Florida 官方主页',bio:'Sports Management 副教授兼项目协调人；曾任 2008 年北京奥运会北京市政府高级顾问并研究北京体育市场与奥运场馆运营。研究方向：体育管理；大型体育赛事遗产；体育市场与场馆赛后运营政策。'},
    {id:'A155',cn:'Lan Wei-LaPierre',en:'Lan Wei-LaPierre',title:'Assistant Professor',univ:'University of Florida',role:'美国任职；Assistant Professor',field:'应用生理学与运动学、骨骼肌生理与分子生物科学',source:'University of Florida 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hhp.ufl.edu/directory/lan-wei-lapierre/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Florida 官方主页',bio:'Department of Applied Physiology and Kinesiology 助理教授；辽宁中医药大学临床医学（骨伤）学士与硕士、澳大利亚国立大学博士。研究方向：应用生理学与运动学；骨骼肌生理与分子生物科学。'},
    {id:'A156',cn:'Shuqi Zhang',en:'Shuqi Zhang',title:'Associate Professor',univ:'Boise State University',role:'美国任职；Associate Professor',field:'运动生物力学、步态与姿势控制、神经损伤人群动作生物力学',source:'Boise State University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://www.boisestate.edu/kinesiology/shuqi-zhang/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Boise State University 官方主页',bio:'School of Kinesiology 副教授、ISBS 活跃学者；路易斯安那州立大学运动学生物力学博士。研究方向：运动生物力学；步态与姿势控制；神经损伤人群动作生物力学。'},
    {id:'A157',cn:'Xuewen Wang',en:'Xuewen Wang',title:'Associate Professor',univ:'University of South Carolina',role:'美国任职；Associate Professor',field:'运动生理学、人类代谢与内分泌、女性全生命周期健康与老龄化身体活动',source:'University of South Carolina 官方教师主页/目录',cred:'B-官方主页确认',url:'https://sc.edu/study/colleges_schools/public_health/faculty-staff/wang_xuewen.php',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of South Carolina 官方主页',bio:'Department of Exercise Science 副教授、FAHA，Human Metabolism Laboratory 负责人；Google Scholar：https://scholar.google.com/citations?user=4oddTKgAAAAJ&hl=en。研究方向：运动生理学；人类代谢与内分泌；女性全生命周期健康与老龄化身体活动。'},
    {id:'A158',cn:'Chih-Hsiang "Jason" Yang',en:'Chih-Hsiang "Jason" Yang',title:'Associate Professor',univ:'University of South Carolina',role:'美国任职；Associate Professor',field:'身体活动心理学、实时健康行为监测与全生命周期身体活动促进',source:'University of South Carolina 官方教师主页/目录',cred:'B-官方主页确认',url:'https://sc.edu/study/colleges_schools/public_health/faculty-staff/yang_jason.php',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of South Carolina 官方主页',bio:'Department of Exercise Science 副教授、ECHO Lab 负责人；宾州州立大学运动学博士；Google Scholar：https://scholar.google.com/citations?user=IcCWGMAAAAAJ&hl=en。研究方向：身体活动心理学；实时健康行为监测与全生命周期身体活动促进。'},
    {id:'A159',cn:'Chen Chen',en:'Chen Chen',title:'Assistant Professor',univ:'University of Connecticut',role:'美国任职；Assistant Professor',field:'体育管理、体育批判社会研究、亚裔体育社群、体育全球化与政治经济',source:'University of Connecticut 官方教师主页/目录',cred:'B-官方主页确认',url:'https://education.uconn.edu/person/cchen21/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Connecticut 官方主页',bio:'Neag School of Education 体育管理助理教授；阿尔伯塔大学运动学、体育与休闲学院博士。研究方向：体育管理；体育批判社会研究；亚裔体育社群；体育全球化与政治经济。'},
    {id:'A160',cn:'Mark Zhi Lu',en:'Mark Zhi Lu',title:'Associate Professor',univ:'Texas A&M University',role:'美国任职；Associate Professor',field:'运动学与体育管理',source:'Texas A&M University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://directory.education.tamu.edu/view/mzlu',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Texas A&M University 官方主页',bio:'Department of Kinesiology and Sport Management 副教授。研究方向：运动学与体育管理。'},
    {id:'A161',cn:'Yue Du',en:'Yue Du',title:'Assistant Professor',univ:'Texas A&M University',role:'美国任职；Assistant Professor',field:'运动学与体育管理',source:'Texas A&M University 官方教师主页/目录',cred:'B-官方主页确认',url:'https://directory.education.tamu.edu/view/yuedu',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Texas A&M University 官方主页',bio:'Department of Kinesiology and Sport Management 助理教授；Google Scholar：https://scholar.google.com/citations?user=ZvJKD8oAAAAJ&hl=en。研究方向：运动学与体育管理。'},
    {id:'A162',cn:'Janet Zhang-Lea',en:'Janet Zhang-Lea',title:'Assistant Professor',univ:'University of Oregon',role:'美国任职；Assistant Professor',field:'动作分析与运动生物力学、动作学习与控制、可穿戴传感器开发',source:'University of Oregon 官方教师主页/目录',cred:'B-官方主页确认',url:'https://cas.uoregon.edu/directory/cas-natural-sciences-faculty/all/janz',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Oregon 官方主页',bio:'Department of Human Physiology 助理教授。研究方向：动作分析与运动生物力学；动作学习与控制；可穿戴传感器开发。'},
    {id:'A163',cn:'Yiran Su',en:'Yiran Su',title:'Assistant Professor',univ:'University of Massachusetts Amherst',role:'美国任职；Assistant Professor',field:'体育管理、体育品牌营销、新媒体与新兴技术对体育消费的影响',source:'University of Massachusetts Amherst 官方教师主页/目录',cred:'B-官方主页确认',url:'https://www.isenberg.umass.edu/people/yiran-su',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Massachusetts Amherst 官方主页',bio:'Isenberg School of Management（McCormack 体育管理系）助理教授；Google Scholar：https://scholar.google.com/citations?user=kxcmStcAAAAJ&hl=en。研究方向：体育管理；体育品牌营销；新媒体与新兴技术对体育消费的影响。'},
    {id:'A164',cn:'Fangyu Liu',en:'Fangyu Liu',title:'Assistant Professor',univ:'Rutgers University–New Brunswick',role:'美国任职；Assistant Professor',field:'运动学与健康、老龄化生理衰退机制、身体活动干预与因果推断方法',source:'Rutgers University–New Brunswick 官方教师主页/目录',cred:'B-官方主页确认',url:'https://kines.rutgers.edu/faculty/faculty/faculty-profile/317-full-time-faculty/1446-liu-fangyu',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Rutgers University–New Brunswick 官方主页',bio:'Department of Kinesiology and Health 助理教授。研究方向：运动学与健康；老龄化生理衰退机制；身体活动干预与因果推断方法。'},
    {id:'A165',cn:'Kee Ying Hwa',en:'Kee Ying Hwa',title:'Associate Professor',univ:'Nanyang Technological University (NIE)',role:'新加坡任职；Associate Professor',field:'运动与锻炼心理学、学习科学、正念与体育表现',source:'Nanyang Technological University (NIE) 官方教师主页/目录',cred:'A-官方主页确认',url:'https://dr.ntu.edu.sg/entities/person/Kee-Ying-Hwa',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Nanyang Technological University (NIE) 官方主页',bio:'NIE 体育与运动科学部（PESS）主任、副教授；台湾师范大学博士、南洋理工大学运动研究硕士；Google Scholar：https://scholar.google.com/citations?user=_4flSMUAAAAJ&hl=en。研究方向：运动与锻炼心理学；学习科学；正念与体育表现。'},
    {id:'A166',cn:'张伟鹏',en:'Teo Wei Peng',title:'Associate Professor',univ:'Nanyang Technological University (NIE)',role:'新加坡任职；Associate Professor',field:'动作控制与学习、运动神经科学、神经康复',source:'Nanyang Technological University (NIE) 官方教师主页/目录',cred:'A-官方主页确认',url:'https://dr.ntu.edu.sg/entities/person/Teo-Wei-Peng',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Nanyang Technological University (NIE) 官方主页',bio:'NIE 体育与运动科学部（PESS）副教授、教育学习科学中心副主任；西澳大学博士，曾任教 Deakin 等澳校；Google Scholar：https://scholar.google.com/citations?user=DPN-tT0AAAAJ&hl=en。研究方向：动作控制与学习；运动神经科学；神经康复。'},
    {id:'A167',cn:'Wang Chee Keng, John',en:'Wang Chee Keng, John',title:'Professor',univ:'Nanyang Technological University (NIE)',role:'新加坡任职；Professor',field:'运动与锻炼心理学、体育教育动机理论、青少年体育参与',source:'Nanyang Technological University (NIE) 官方教师主页/目录',cred:'B-官方主页确认',url:'https://dr.ntu.edu.sg/entities/person/Wang-Chee-Keng-John',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Nanyang Technological University (NIE) 官方主页',bio:'NIE 体育与运动科学部（PESS）首任 E. W. Barker 讲席教授；拉夫堡大学运动与锻炼心理学博士。研究方向：运动与锻炼心理学；体育教育动机理论；青少年体育参与。'},
    {id:'A168',cn:'Michael Chia',en:'Michael Chia',title:'Professor',univ:'Nanyang Technological University (NIE)',role:'新加坡任职；Professor',field:'儿童与青少年运动生理学、儿科运动科学、青少年身体活动与屏幕时间',source:'Nanyang Technological University (NIE) 官方教师主页/目录',cred:'B-官方主页确认',url:'https://dr.ntu.edu.sg/entities/person/Michael-Chia',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Nanyang Technological University (NIE) 官方主页',bio:'NIE 体育与运动科学部（PESS）儿科运动科学终身正教授，曾任 NIE 教务院长；Google Scholar：https://scholar.google.com/citations?user=h-OvQ_gAAAAJ&hl=en。研究方向：儿童与青少年运动生理学；儿科运动科学；青少年身体活动与屏幕时间。'},
    {id:'A169',cn:'Tan Kwang San, Steven',en:'Tan Kwang San, Steven',title:'Associate Professor',univ:'Nanyang Technological University (NIE)',role:'新加坡任职；Associate Professor',field:'体育教育教学法、球类概念教学法、基础动作技能与中小学体育课程',source:'Nanyang Technological University (NIE) 官方教师主页/目录',cred:'B-官方主页确认',url:'https://dr.ntu.edu.sg/entities/person/Tan-Kwang-San-Steven',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Nanyang Technological University (NIE) 官方主页',bio:'NIE 体育与运动科学部（PESS）副教授、新加坡教育部体育课程顾问。研究方向：体育教育教学法；球类概念教学法；基础动作技能与中小学体育课程。'},
    {id:'A170',cn:'郑晨',en:'Chen Zheng',title:'Assistant Professor',univ:'The Education University of Hong Kong',role:'中国香港任职；Assistant Professor',field:'运动生理学、身体活动与久坐行为、肥胖/老龄化与心血管代谢健康',source:'The Education University of Hong Kong 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hpe.eduhk.hk/about-us/staff/dr-zheng-chen/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'The Education University of Hong Kong 官方主页',bio:'健康与体育学系（HPE）助理教授；北京体育大学运动科学学士、香港中文大学硕士与博士；Google Scholar：https://scholar.google.com/citations?user=IHdJcDwAAAAJ&hl=en。研究方向：运动生理学；身体活动与久坐行为；肥胖/老龄化与心血管代谢健康。'},
    {id:'A171',cn:'郭家骅',en:'Chia-Hua Kuo',title:'Professor',univ:'The Education University of Hong Kong',role:'中国香港任职；Professor',field:'肌肉生理学、运动营养学、人类能量代谢与抗衰老运动干预',source:'The Education University of Hong Kong 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hpe.eduhk.hk/about-us/staff/prof-kuo-chia-hua/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'The Education University of Hong Kong 官方主页',bio:'健康与体育学系（HPE）教授；台湾辅仁大学本科、德州大学奥斯汀分校硕博；Google Scholar：https://scholar.google.com/citations?user=C7sMQOEAAAAJ&hl=en。研究方向：肌肉生理学；运动营养学；人类能量代谢与抗衰老运动干预。'},
    {id:'A172',cn:'孙风华',en:'Fenghua Sun',title:'Associate Professor',univ:'The Education University of Hong Kong',role:'中国香港任职；Associate Professor',field:'运动营养与代谢、运动/营养与体重控制、青少年身体活动与健康促进',source:'The Education University of Hong Kong 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hpe.eduhk.hk/about-us/staff/dr-sun-fenghua-bob/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'The Education University of Hong Kong 官方主页',bio:'健康与体育学系（HPE）副教授（英文常用名 Bob Sun）；Google Scholar：https://scholar.google.com/citations?user=BkHfsFQAAAAJ&hl=en。研究方向：运动营养与代谢；运动/营养与体重控制；青少年身体活动与健康促进。'},
    {id:'A173',cn:'梁霄',en:'Xiao Liang',title:'Assistant Professor',univ:'The Education University of Hong Kong',role:'中国香港任职；Assistant Professor',field:'适应体育活动、身体活动与睡眠、ADHD/ASD 儿童执行功能干预',source:'The Education University of Hong Kong 官方教师主页/目录',cred:'A-官方主页确认',url:'https://hpe.eduhk.hk/about-us/staff/dr-liang-xiao-shawn/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'The Education University of Hong Kong 官方主页',bio:'健康与体育学系（HPE）助理教授（英文常用名 Shawn Liang）；香港教育大学硕士、香港中文大学博士。研究方向：适应体育活动；身体活动与睡眠；ADHD/ASD 儿童执行功能干预。'},
    {id:'A174',cn:'马阳',en:'Yang Ma',title:'Senior Lecturer',univ:'Technological and Higher Education Institute of Hong Kong (THEi)',role:'中国香港任职；Senior Lecturer',field:'体育管理、大型体育赛事管理、体育场馆运营与体育战略规划',source:'Technological and Higher Education Institute of Hong Kong (THEi) 官方教师主页/目录',cred:'A-官方主页确认',url:'https://thei.edu.hk/tc/academic-staff-department-of-sport-and-recreation/dr-ma-yang/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'Technological and Higher Education Institute of Hong Kong (THEi) 官方主页',bio:'运动及康乐学系高级讲师；上海体育大学体育人文社会学硕士、德国拜罗伊特大学体育管理博士。研究方向：体育管理；大型体育赛事管理；体育场馆运营与体育战略规划。'},
    {id:'A175',cn:'张善婷',en:'Juanita Sin-ting Cheung',title:'Senior Lecturer',univ:'The Chinese University of Hong Kong',role:'中国香港任职；Senior Lecturer',field:'体育教育、学校身体活动促进与体育行政管理',source:'The Chinese University of Hong Kong 官方教师主页/目录',cred:'A-官方主页确认',url:'https://spe.cuhk.edu.hk/staff/dr-juanita-sin-ting-cheung-%e5%bc%b5%e5%96%84%e5%a9%b7/',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'The Chinese University of Hong Kong 官方主页',bio:'体育运动科学系（SSPE）高级讲师；港教大学士、港中大硕士与博士。研究方向：体育教育；学校身体活动促进与体育行政管理。'},
    {id:'A176',cn:'Joyce Chen',en:'Joyce Chen',title:'Associate Professor',univ:'University of Toronto',role:'加拿大任职；Associate Professor',field:'动作学习与神经康复、脑卒中后运动功能恢复',source:'University of Toronto 官方教师主页/目录',cred:'B-官方主页确认',url:'https://www.kpe.utoronto.ca/faculty/chen-joyce',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Toronto 官方主页',bio:'Faculty of Kinesiology & Physical Education 副教授；麦吉尔大学神经科学博士，曾任哈佛医学院与牛津大学博士后。研究方向：动作学习与神经康复；脑卒中后运动功能恢复。'},
    {id:'A177',cn:'Zihang Lu',en:'Zihang Lu',title:'Associate Professor',univ:'University of Toronto',role:'加拿大任职；Associate Professor',field:'运动与健康生物统计学、贝叶斯与潜变量建模、运动健康数据科学',source:'University of Toronto 官方教师主页/目录',cred:'B-官方主页确认',url:'https://www.kpe.utoronto.ca/faculty/lu-zihang',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Toronto 官方主页',bio:'Faculty of Kinesiology & Physical Education 副教授；多伦多大学生物统计学博士。研究方向：运动与健康生物统计学；贝叶斯与潜变量建模；运动健康数据科学。'},
    {id:'A178',cn:'Yanxin Zhang',en:'Yanxin Zhang',title:'Associate Professor',univ:'University of Auckland',role:'新西兰任职；Associate Professor',field:'运动生物力学、人体运动分析、步态与肌肉骨骼康复工程',source:'University of Auckland 官方教师主页/目录',cred:'A-官方主页确认',url:'https://profiles.auckland.ac.nz/yanxin-zhang',url_status:'ok',url_checked_at:'2026-12-25',urlNote:'University of Auckland 官方主页',bio:'School of Exercise, Sport and Rehabilitation Sciences 副教授；上海交通大学学士、德州理工大学博士，曾在 ASU 运动学系与西澳大学运动科学学院从事研究；Google Scholar：https://scholar.google.com/citations?user=v70Hy_gAAAAJ&hl=en。研究方向：运动生物力学；人体运动分析；步态与肌肉骨骼康复工程。'},
    {id:'A179', cn:'Jingjing Gui（中文名待核）', en:'Jingjing Gui', title:'Assistant Teaching Professor', univ:'University of Alberta', role:'加拿大任职；Assistant Teaching Professor（Faculty of Kinesiology, Sport, and Recreation，2023-03 至今）', field:'休闲研究、休闲与文化、身体活动与健康促进', source:'University of Alberta 官方目录；ORCID；Leisure Studies 作者简介', cred:'A-官方主页确认', url:'https://apps.ualberta.ca/directory/person/jgui', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'University of Alberta 官方目录', bio:'阿尔伯塔大学运动机能学、体育与休闲学院助理教学教授（2023 年 3 月至今）。获阿尔伯塔大学运动机能学、体育与休闲学院博士学位。研究聚焦休闲社会心理学，关注休闲意义、跨文化情感体验与幸福感，以及休闲在国际学生和移民文化适应中的作用。'},
    {id:'A180', cn:'Chunlei Lu（中文名待核）', en:'Chunlei Lu', title:'Professor', univ:'Brock University', role:'加拿大任职；Professor（Department of Educational Studies, Faculty of Education）', field:'体育教育与健康、课程与教学、教育文化、健康促进', source:'Brock University 官方教师主页', cred:'A-官方主页确认', url:'https://brocku.ca/education/faculty-and-staff/dr-chunlei-lu/', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'Brock University 官方教师主页', bio:'布鲁克大学教育学院教育研究系教授。获中国教育学学士与硕士、美国理学硕士、加拿大博士学位，持加拿大安大略省与中国教师资格证，曾在中、美、加七所高校任教。研究聚焦教育、文化与健康的交叉领域，涵盖课程与教学、认知与学习、教育领导与政策、社会文化语境中的教育；出版专著 3 部、书章 8 篇及同行评议论文 70 余篇。'},
    {id:'A181', cn:'Sam Liu（中文名待核）', en:'Sam Liu', title:'Associate Professor', univ:'University of Victoria', role:'加拿大任职；Associate Professor（School of Exercise Science, Physical and Health Education）；Director, Digital Health Lab', field:'身体活动与健康促进、数字健康（eHealth/mHealth）、大数据与健康监测、慢性病预防', source:'University of Victoria 官方教师主页；Digital Health Lab', cred:'A-官方主页确认', url:'https://www.uvic.ca/health/exercise/about/contact/faculty/liu-sam.php', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'University of Victoria 官方教师主页', bio:'维多利亚大学运动科学、体育与健康教育学院副教授，Digital Health Lab 主任。获多伦多大学体育与健康教育学士、运动机能学与体育教育硕士、医学系博士（PhD），并在加州大学洛杉矶分校完成博士后研究；2017 年加入维多利亚大学。研究聚焦利用数字传播技术（互联网、移动健康、社交媒体）促进身体活动与慢性病预防，以及利用大数据监测和预测健康行为与结局。'},
    {id:'A182', cn:'Ran Zheng（中文名待核）', en:'Ran Zheng', title:'Lecturer in Sport Psychology', univ:'University of Waikato', role:'新西兰任职；Lecturer in Sport Psychology（School of Sport and Human Movement）', field:'运动与锻炼心理学、知觉动作与控制、运动学习、神经多样性人群', source:'University of Waikato 官方教师主页', cred:'A-官方主页确认', url:'https://profiles.waikato.ac.nz/ran.zheng', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'University of Waikato 官方教师主页', bio:'怀卡托大学运动与人体运动学院运动心理学讲师。原籍中国，在加拿大获得硕士学位，在荷兰阿姆斯特丹自由大学（Vrije Universiteit Amsterdam）获得博士学位；研究聚焦典型发展与神经多样性人群在运动及日常活动中的知觉、动作与学习，并将基础研究应用于安全情境以及运动中的预判与决策；担任 Perceptual and Motor Skills 编委。'},
    {id:'A183', cn:'Chao Bian（中文名待核）', en:'Chao Bian', title:'Researcher (PhD Researcher)', univ:'Vrije Universiteit Brussel', role:'比利时任职；Researcher, Human Physiology and Sports Physiotherapy (MFYS) research group', field:'运动人体科学、心理疲劳与运动表现、运动生理学、击剑项目应用研究', source:'VUB 官方新闻；MFYS 研究组主页', cred:'A-官方主页确认', url:'https://mfys.research.vub.be/en/chao-bian', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'VUB MFYS 官方研究组主页', bio:'布鲁塞尔自由大学（Vrije Universiteit Brussel）人体生理学与运动物理治疗研究组（MFYS）博士研究员，获中国国家留学基金委（CSC）2022–2026 年四年期奖学金。硕士毕业于上海体育大学体育教育与训练专业，曾为足球运动员及光伏工艺工程师；研究聚焦运动心理疲劳的方法学，关注实验室发现向真实运动场景转化，目前以高水平击剑为模型研究心理疲劳对运动员表现的影响。'},
    {id:'A184', cn:'Jiani Ma（中文名待核）', en:'Jiani Ma', title:'Research Fellow Grade 2', univ:'Deakin University', role:'澳大利亚任职；Research Fellow Grade 2（Faculty of Health；Institute for Physical Activity and Nutrition, IPAN）', field:'身体活动与健康促进、实施科学、系统科学、慢性病预防', source:'Deakin University 官方专家主页', cred:'A-官方主页确认', url:'https://experts.deakin.edu.au/60112-jiani-ma/about', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'Deakin University 官方专家主页', bio:'迪肯大学健康学院、身体活动与营养研究所（IPAN）二级研究员（Research Fellow Grade 2）、实施科学家。研究聚焦身体活动、营养与慢性病预防，开发并应用实施科学与系统科学方法，推动有效政策与干预在真实世界系统中落地、持续，并整合人工智能改进实施策略设计、测试与适配；共同主持亚太身体活动学会（ASPA）“身体活动规模化”特别兴趣小组及全球慢性病联盟实施研究公平性组。'},
    {id:'A185', cn:'Donna Lu（中文名待核）', en:'Donna Lu', title:'Lecturer', univ:'University of New South Wales (UNSW Sydney)', role:'澳大利亚任职；Lecturer in Exercise Science（School of Health Sciences, Faculty of Medicine and Health）', field:'运动损伤流行病学、运动医学、精英运动员健康、职业健康', source:'UNSW Sydney 官方教师主页', cred:'A-官方主页确认', url:'https://www.unsw.edu.au/staff/donna-lu', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'UNSW Sydney 官方教师主页', bio:'新南威尔士大学（UNSW Sydney）医学与健康学院健康科学学院运动科学讲师。获悉尼科技大学人体运动学士（2015）、运动与运动科学荣誉学士（2016，一等荣誉）及运动科学博士（2020）。研究聚焦运动损伤流行病学、纵向损伤监测与高水平运动环境中的运动员健康，尤其关注职业足球的损伤与疾病模式；研究亦延伸至急救人员等职业人群的疲劳、热应激与恢复；为 ESSA 认证运动科学家及一级认证运动科学家。'},
    {id:'A186', cn:'段艳平', en:'Yanping Duan', title:'Associate Professor', univ:'Hong Kong Baptist University', role:'香港任职；Associate Professor and Sport & Leisure Management Programme Director (Postgraduate)（Department of Sports and Health Sciences）', field:'锻炼心理学、健康行为促进、身体活动与饮食干预、老年人心理健康', source:'香港浸会大学运动及健康科学系官方教师主页', cred:'A-官方主页确认', url:'https://speh.hkbu.edu.hk/en/people/academic_and_teaching_staff_detail/145/', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'香港浸会大学运动及健康科学系官方教师主页', bio:'香港浸会大学运动及健康科学系副教授、运动与休闲管理社会科学硕士课程主任、博士生导师。获德国拜罗伊特大学锻炼心理学博士学位（优等）、武汉体育学院应用心理学硕士及运动心理学学士（优等）。研究聚焦健康行为（身体活动、饮食）的理论与证据基础干预、健康行为的社会心理/社会文化/环境决定因素，以及促进老年人心理健康的运动干预及其心理、生理和生物学机制；主持香港 GRF、医疗卫生研究基金及德国/香港联合研究计划等项目，发表同行评议论文 80 余篇；任 ASPA 创始执委及亚洲委员会主席；任 Applied Psychology: Health and Well-Being 等期刊副主编。'},
    {id:'A187', cn:'高杨', en:'Yang (Gemma) Gao', title:'Associate Professor', univ:'Hong Kong Baptist University', role:'香港任职；Associate Professor（Department of Sports and Health Sciences）', field:'身体活动与健康促进、伤害预防、肥胖与非传染性疾病、健康决定因素', source:'香港浸会大学运动及健康科学系官方教师主页', cred:'A-官方主页确认', url:'https://speh.hkbu.edu.hk/en/people/academic_and_teaching_staff_detail/136/', url_status:'ok', url_checked_at:'2026-12-28', urlNote:'香港浸会大学运动及健康科学系官方教师主页', bio:'香港浸会大学运动及健康科学系副教授、博士生导师。获香港中文大学医学科学博士、中山大学公共卫生硕士、山东大学预防医学医学士，为中国认证公共卫生医师。研究聚焦肥胖与伤害等常见非传染性疾病，以及身体活动等健康决定因素，涵盖流行病学、队列研究、干预、系统综述与荟萃分析等设计；发表国际同行评议论文 50 余篇，主持香港 GRF 与 HMRF 项目；任中华预防医学会伤害预防与控制分会、儿童伤害工作组等常委。'}

  ];
  var UPDATES={
    A013:{bio:'犹他大学健康与运动机能学系副教授（2024 年 7 月起），ICSPAH 2022–2025 业务主管。获爱荷华州立大学身体活动评估与健康促进硕士、博士学位，上海体育大学运动机能学学士学位。研究聚焦身体活动测量与评价、公共健康与流行病学、儿童青少年健康行为及运动干预，涉及运动科学、临床科学与健康服务等交叉领域。',source:'University of Utah Faculty Profile；2025/2023 Newsletter'},
    A036:{cn:'黄超群',en:'Chaoqun / Charles Huang',title:'Professor of Exercise & Sport Science',univ:'Wayland Baptist University',role:'Wayland Baptist University 运动与运动科学教授（Don A. Williams 教育学院）',field:'身体活动与健康促进、运动心理学、体适能训练',source:'Wayland Baptist University 官方教师页',cred:'B-官方主页确认',url:'https://www.wbu.edu/about/directories/huang-charles.htm',urlNote:'Wayland Baptist University Charles Huang 官方教师页',url_status:'ok',url_checked_at:'2026-12-28',bio:'韦兰浸会大学（Wayland Baptist University）运动与运动科学教授。2012 年获犹他大学运动与运动科学博士学位，1992 年获华东师范大学与上海体育大学联合培养硕士学位，1985 年获华东师范大学学士学位。研究聚焦通过身体活动促进健康，并涉及运动心理学与体适能训练；讲授运动心理学、体育管理领导力、运动处方、力量与体能训练原理及体育课程开发等本硕课程。'},
  };
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function fieldBucket(v){
    v=String(v||'');
    if(/管理|公共卫生|流行病/.test(v))return '管理与公共健康';
    if(/生物力学|医学|康复|测量|评价|动作|行为|人体科学/.test(v))return '运动人体科学';
    if(/教学|课程|PETE|体育教育|教师教育|素养|K-12|动机/.test(v))return '体育教育与教学';
    if(/身体活动|健康|干预|肥胖|促进/.test(v))return '身体活动与健康促进';
    return '其他方向';
  }
  function unique(arr){return Array.from(new Set(arr.filter(Boolean))).sort(function(a,b){return String(a).localeCompare(String(b),'zh-Hans-CN');});}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function norm(s){return String(s||'').toLowerCase();}
  function credClass(v){return /^C/.test(v)?'c':(/^B/.test(v)?'b':'');}
  var URL_STATUS={A001:'ok',A002:'ok',A003:'ok',A004:'ok',A005:'ok',A006:'ok',A007:'ok',A008:'ok',A009:'ok',A010:'ok',A011:'ok',A012:'ok',A013:'ok',A018:'ok',A019:'ok',A020:'ok',A021:'ok',A022:'ok',A024:'ok',A025:'ok',A027:'ok',A033:'ok',A034:'ok',A035:'ok',A036:'ok',A037:'ok',A038:'ok',A039:'ok',A040:'ok',A041:'ok',A042:'ok',A043:'ok',A044:'ok',A045:'ok',A046:'ok',A047:'ok',A048:'ok',A049:'ok',A050:'ok',A051:'ok',A052:'ok',A053:'ok',A054:'ok',A055:'ok',A056:'ok',A057:'ok',A058:'ok',A059:'ok',A060:'ok',A061:'ok',A062:'ok',A063:'ok',A064:'ok',A065:'ok',A066:'ok',A067:'ok',A068:'ok',A069:'ok',A070:'ok',A071:'ok',A072:'ok',A073:'ok',A074:'ok',A075:'ok',A076:'ok',A077:'ok',A078:'ok',A079:'ok',A080:'ok',A081:'ok',A082:'ok',A083:'ok',A084:'ok',A085:'ok',A086:'ok',A087:'ok',A088:'ok',A089:'ok',A090:'ok',A091:'ok',A092:'ok',A093:'ok',A094:'ok',A095:'ok',A096:'ok',A097:'ok',A098:'ok',A099:'ok',A100:'ok',A101:'ok',A102:'ok',A103:'ok',A104:'ok',A105:'ok',A106:'ok',A107:'ok',A108:'ok',A109:'ok',A110:'ok',A111:'ok',A112:'ok',A113:'ok',A114:'ok',A115:'ok',A116:'ok',A117:'ok',A118:'ok',A119:'ok',A120:'ok',A121:'ok',A122:'ok',A123:'ok',A124:'ok',A125:'ok',A126:'ok',A127:'ok',A128:'ok',A129:'ok',A130:'ok',A131:'ok',A132:'ok',A133:'ok',A134:'ok',A135:'ok',A136:'ok',A137:'ok',A138:'ok',A139:'ok',A140:'ok',A141:'ok',A142:'ok',A143:'ok',A144:'ok',A145:'ok',A146:'ok',A147:'ok',A148:'ok',A149:'ok',A150:'ok',A151:'ok',A152:'ok',A153:'ok',A154:'ok',A155:'ok',A156:'ok',A157:'ok',A158:'ok',A159:'ok',A160:'ok',A161:'ok',A162:'ok',A163:'ok',A164:'ok',A165:'ok',A166:'ok',A167:'ok',A168:'ok',A169:'ok',A170:'ok',A171:'ok',A172:'ok',A173:'ok',A174:'ok',A175:'ok',A176:'ok',A177:'ok',A178:'ok',A179:'ok',A180:'ok',A181:'ok',A182:'ok',A183:'ok',A184:'ok',A185:'ok',A186:'ok',A187:'ok'};
  var URL_CHECKED_AT='2026-10-15';
  function patchData(){
    var data=window.CSSD_OVERSEAS_SCHOLARS;if(!Array.isArray(data))return [];
    Object.keys(UPDATES).forEach(function(id){
      var row=data.find(function(d){return d.id===id;});
      if(row)Object.assign(row,UPDATES[id]);
    });
    EXTRA.forEach(function(r){
      var row=data.find(function(d){return d.id===r.id;});
      if(row)Object.assign(row,r);
      else data.push(r);
    });
    data.forEach(function(d){
      /* v4.6-97: URL_STATUS is fallback only — do not clobber ENRICH/EXTRA/UPDATES */
      if(!d.url_status && URL_STATUS[d.id]){d.url_status=URL_STATUS[d.id];d.url_checked_at=URL_CHECKED_AT;}
      else if(d.url_status && !d.url_checked_at){d.url_checked_at=URL_CHECKED_AT;}
    });
    return data;
  }
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-49');
    if(document.body)document.body.classList.add('cssd-v46-49');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-94');
    if(!document.body)return;
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode&&n.parentNode.nodeName;
      if(p==='SCRIPT'||p==='STYLE')return NodeFilter.FILTER_REJECT;
      return /[vV]4\.6-\d+/.test(n.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
    }});
    var nodes=[],node;
    while((node=walker.nextNode()))nodes.push(node);
    nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-94');});
  }
  function patchStats(data){
    var nums=document.querySelectorAll('.ov-stat b');
    if(nums.length>=4){
      nums[0].textContent=String(data.length);
      nums[1].textContent=String(unique(data.map(function(d){return d.univ;})).length);
      nums[2].textContent=String(data.filter(function(d){return /^A/.test(d.cred);}).length);
      nums[3].textContent=String(unique(data.map(function(d){return fieldBucket(d.field);})).length);
    }
  }
  /* 检索规则与学者库一致（cssdSearchPool，见 sports-univ-catalog.js）；主脚本未就绪时退回包含匹配 */
  var pool=null;
  function searchAll(raw){
    if(!raw||typeof window.cssdSearchPool!=='function')return null;
    if(!pool)pool=window.cssdSearchPool(function(){return window.CSSD_OVERSEAS_SCHOLARS;},function(d){
      return {n:d.cn,e:d.en,institution:d.univ,r:d.field,title:d.title,tags:[d.id,d.role,d.source,d.cred,d.bio,d.urlNote]};
    });
    return pool(raw);
  }
  function render(){
    var DATA=patchData();if(!DATA.length)return;
    patchStats(DATA);
    var list=document.getElementById('ovList');if(!list)return;
    var raw=String((document.getElementById('ovQ')||{}).value||'').trim(),q=norm(raw),hits=searchAll(raw);
    var univ=document.getElementById('ovUniv')&&document.getElementById('ovUniv').value;
    var field=document.getElementById('ovField')&&document.getElementById('ovField').value;
    var cred=document.getElementById('ovCred')&&document.getElementById('ovCred').value;
    var rows=(hits?hits.list:DATA).filter(function(d){
      var blob=norm([d.id,d.cn,d.en,d.title,d.univ,d.role,d.field,d.source,d.cred,d.bio,d.urlNote].join(' '));
      return (!q||hits||blob.indexOf(q)>-1)&&(!univ||d.univ===univ)&&(!field||fieldBucket(d.field)===field)&&(!cred||String(d.cred).charAt(0)===cred);
    });
    var info=document.getElementById('ovInfo');
    var withPh=rows.filter(function(d){return !!(d.ph||(window.CSSD_OV_PH||{})[d.id]);}).length;
    if(info)info.innerHTML='当前显示 <b>'+rows.length+'</b> / '+DATA.length+' 位海外华人学者 · 其中 <b>'+withPh+'</b> 位配官网页人像 · 可用上方搜索/高校/方向/可信度筛选'+(rows.length&&hits&&hits.loose?'<br>'+esc(window.cssdLooseText(hits.loose,'本名录')):'');
    if(!rows.length){list.innerHTML='<div class="ov-empty">没有匹配的学者，请调整关键词或筛选条件。</div>';return;}
    list.innerHTML=rows.map(function(d){
      var ph=d.ph||(window.CSSD_OV_PH||{})[d.id]||'';
      var cc=credClass(d.cred),bucket=fieldBucket(d.field),st=String(d.url_status||'').toLowerCase(),hasUrl=!!d.url;
      var linkable=hasUrl&&st!=='dead';
      var pending=st==='blocked'||st==='unknown';
      var name=linkable?'<a href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+esc(d.cn)+'</a>':esc(d.cn);
      var btn,note;
      if(st==='dead'&&hasUrl){
        btn='<span class="ov-profile-btn dead" aria-disabled="true">链失效</span>';
        note='<div class="ov-link-note dead">'+esc((d.urlNote?d.urlNote+' · ':'')+'链失效（保留原址备查）')+'</div>';
      }else if(linkable&&pending){
        btn='<a class="ov-profile-btn" href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+profileBtnLabel(d.url)+'</a>';
        note='<div class="ov-link-note warn">'+esc((d.urlNote?d.urlNote+' · ':'')+'待核链')+'</div>';
      }else if(linkable){
        btn='<a class="ov-profile-btn" href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+profileBtnLabel(d.url)+'</a>';
        note='<div class="ov-link-note">'+esc(d.urlNote||'官方主页')+'</div>';
      }else{
        btn='<span class="ov-profile-btn muted">主页待补</span>';
        note='<div class="ov-link-note">'+esc(d.urlNote||'官方主页待补')+'</div>';
      }
      return '<article class="ov-card '+(linkable?'has-profile':'')+'"><div>'+(ph?'<figure class="ov-face"><img src="'+esc(ph)+'" alt="'+esc(d.cn)+' 官网人像" loading="lazy"><figcaption>官网人像 · 4:5</figcaption></figure>':'')+'<div class="ov-name">'+name+'<small>'+esc(d.en)+' · '+esc(d.id)+'</small></div><div class="ov-role">'+esc(d.title)+'</div></div>'+
        '<div class="ov-main"><div class="ov-univ">'+esc(d.univ)+'</div><div class="ov-text">'+esc(d.role)+'</div><div class="ov-bio"><b>简介：</b>'+esc(d.bio||'暂未补充简介，后续需结合官方主页继续核验。')+'</div><div class="ov-tags"><span class="ov-tag">'+esc(bucket)+'</span><span class="ov-tag">'+esc(d.field)+'</span></div></div>'+
        '<div class="ov-source"><div class="ov-cred-row"><span class="ov-cred '+cc+'">'+esc(String(d.cred).charAt(0))+'</span><span class="ov-cred-label">'+esc(d.cred)+'</span></div><div class="ov-src-line">信源：'+esc(d.source)+'</div><div class="ov-actions">'+btn+'</div>'+note+(d.nameSrc?'<div class="ov-link-note">中文姓名依据：'+d.nameSrc.map(function(s){return '<a href="'+esc(s[1])+'" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline">'+esc(s[0])+'</a>';}).join('、')+'</div>':'')+'</div></article>';
    }).join('');
  }
  var ovRendered=false;
  function ovEnsureRender(){
    if(ovRendered)return;
    ovRendered=true;
    render();
  }
  window.__cssdOvEnsureRender=ovEnsureRender;
  function ovPatchGo(){
    if(window.__cssdOvGoPatched||typeof window.go!=='function')return;
    var old=window.go;
    window.go=function(name,opts){
      var ret=old.apply(this,arguments);
      if(name==='overseas')ovEnsureRender();
      return ret;
    };
    window.__cssdOvGoPatched=true;
  }
  function install(){
    patchVersion();
    patchData();
    try{
      if(window.cssdFillOverseasKpis) window.cssdFillOverseasKpis();
      else if(window.cssdFillSiteKpis) window.cssdFillSiteKpis();
    }catch(e){}
    ['ovQ','ovUniv','ovField','ovCred'].forEach(function(id){
      var el=document.getElementById(id);
      if(el&&!el.__cssdV49Bound){el.addEventListener(id==='ovQ'?'input':'change',function(){setTimeout(render,0);});el.__cssdV49Bound=true;}
    });
    var reset=document.getElementById('ovReset');
    if(reset&&!reset.__cssdV49Bound){reset.addEventListener('click',function(){setTimeout(render,0);});reset.__cssdV49Bound=true;}
    /* 惰性挂载：#ovList 的卡片不在加载时构建。
       #vw-overseas 未激活时是 display:none，IntersectionObserver 不会触发；切到海外分栏、
       面板进入视口的那一帧才建 DOM，首屏（首页/学者库）不再为一份看不见的名录付出约
       3,200 个节点的解析与样式计算。go('overseas') 再兜一层同步渲染，避免首帧空白。
       patchData() 在加载时就地扩充数据，保证学者库右上角「海外华人」计数与分栏数与改前一致。 */
    var ovListEl=document.getElementById('ovList');
    if(ovListEl&&'IntersectionObserver' in window){
      var ovPanel=document.querySelector('#vw-overseas .ov-panel')||ovListEl;
      var ovIo=new IntersectionObserver(function(es){
        for(var i=0;i<es.length;i++){
          if(es[i].isIntersecting){ovIo.disconnect();ovEnsureRender();return;}
        }
      },{rootMargin:'200px 0px'});
      ovIo.observe(ovPanel);
    }else{
      ovEnsureRender();
    }
    ovPatchGo();
  }
  ready(function(){
    /* v4.6-53: 移除原11个setTimeout + 每20ms持续70秒的setInterval + MutationObserver，仅执行一次 */
    install();
  });
})();
;
