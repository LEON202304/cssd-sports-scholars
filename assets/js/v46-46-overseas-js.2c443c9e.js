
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
