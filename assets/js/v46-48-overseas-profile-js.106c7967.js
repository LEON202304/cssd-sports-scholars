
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
