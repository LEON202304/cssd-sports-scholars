
/* ═══════════ SCHOLAR DATA ═══════════ */

/* HMT_PENDING: 附录「网络检索补充」未核验、不入库。澳门理工健康科学及体育学院、澳门大学教育学院官网名录已入学者库（v4.6-122）；澳门城大/科大/圣若瑟无独立体育院系，不收。理大多姓名与「等」单元格已跳过，不作已核实师资。 */
/* === 数据规范化（v4.6-41）：把"官网导入"等采集来源标记从 hats 中剥离，
   避免被当作长江/万人/杰青等人才称号参与统计与展示；来源信息仍保留在 hon 中 === */
(function(){try{var IRE=/官网导入|官网采集|官网师资名录导入|官网教师名录导入|官网导师库|学院官网师资页/;S.forEach(function(s){if(Array.isArray(s.hats)){var imp=false;s.hats=s.hats.filter(function(h){if(IRE.test(String(h))){imp=true;return false;}return true;});if(imp)s.imp=true;}});}catch(e){}})();
const DC={psych:'td-psych',sci:'td-sci',hu:'td-hu',train:'td-train',trad:'td-trad',mgmt:'td-mgmt',rehab:'td-rehab',pe:'td-pe',eng:'td-eng',outdoor:'td-outdoor',pet:'td-pe',law:'td-hu'};
const RL={dean:'院长/系主任',vdean:'副院长/副系主任',lead:'学科带头人',former:'前任院长/校长',vp:'副校长以上',govt:'政府研究机构',teacher:'教师/项目负责人',scholar:'学者'};
const RC={dean:'rb-dean',vdean:'rb-vdean',lead:'rb-lead',former:'rb-former',vp:'rb-vp',govt:'rb-govt',teacher:'rb-lead'};
const HATS_P=[
  {key:'长江学者',icon:'🏅',color:'#83662A',title:'长江学者奖励计划',sub:'教育部',desc:'1998年设立，含特聘教授、讲座教授和青年学者，体育学科目前有10余位入选。'},
  {key:'万人计划',icon:'🌟',color:'#B8975A',title:'国家高层次人才特殊支持计划',sub:'中组部（万人计划）',desc:'2012年启动，含领军人才、科技创新领军人才及青年拔尖人才等类别。'},
  {key:'国家杰出',icon:'🔬',color:'#A23B4E',title:'国家杰出青年科学基金（杰青）',sub:'国家自然科学基金委员会',desc:'1994年设立，2025年起更名为青年科学基金A类，每年约200人入选，素有"小院士"之称。'},
  {key:'国家优秀青年',icon:'⭐',color:'#1E3550',title:'国家优秀青年科学基金（优青）',sub:'国家自然科学基金委员会',desc:'2012年设立，2025年起更名为青年科学基金B类，每年约600人。体育学科入选人数持续增长。'},
  {key:'院士',icon:'👑',color:'#1E3550',title:'院士荣誉',sub:'中国科学院/工程院/国际机构',desc:'包含中国两院院士及美国国家体育科学院（NAK）外籍院士等国际荣誉。'},
  {key:'国务院特殊津贴',icon:'📜',color:'#3F6B54',title:'国务院政府特殊津贴',sub:'国务院',desc:'对专业技术工作做出突出贡献的专家发放，是重要的学术荣誉和人才评价指标。'},
  {key:'东方学者',icon:'🌏',color:'#A66030',title:'上海高校特聘教授（东方学者）',sub:'上海市教育委员会',desc:'上海市省部级高层次引才计划，涵盖特聘教授和浦江学者，待遇参照长江学者。'},
  {key:'珠江学者',icon:'🌺',color:'#A23B4E',title:'广东省高校"珠江学者"特聘教授',sub:'广东省教育厅',desc:'广东省面向全球引进高层次人才的省级重大人才计划，是"东方学者"的南方对应项目。'},
  {key:'青年长江',icon:'🌊',color:'#1E3550',title:'青年长江学者',sub:'教育部',desc:'2015年新增，面向38岁以下优秀青年，是长江学者奖励计划的青年梯队培养项目。'},
  {key:'百千万人才',icon:'💫',color:'#1E3550',title:'百千万人才工程国家级人选',sub:'人力资源和社会保障部等',desc:'国家人才引进与培养重点项目，支持科技创新领域有突出贡献的中青年人才。'},
  /* ── 省级特聘学者计划 ── */
  {key:'楚天学者',icon:'🌸',color:'#8C4B7A',title:'湖北省高等学校楚天学者计划',sub:'湖北省教育厅',desc:'湖北省最高层次省级引才计划，含特聘教授和讲座教授，是湖北省对标长江学者设立的省级旗舰人才项目。'},
  {key:'泰山学者',icon:'⛰️',color:'#3F6B54',title:'山东省泰山学者特聘专家计划',sub:'山东省委组织部',desc:'山东省面向国内外引进高层次人才的重点计划，为山东省高校和科研机构提供一流人才支撑。'},
  {key:'天府学者',icon:'🏔',color:'#1E3550',title:'四川省天府峨眉计划·天府学者',sub:'四川省教育厅',desc:'四川省高水平人才培育与引进专项计划，含天府学者特聘教授，支持四川省高校学科建设与创新研究。'},
  {key:'芙蓉学者',icon:'🌺',color:'#A23B4E',title:'湖南省高校芙蓉学者奖励计划',sub:'湖南省教育厅',desc:'湖南省省级最高层次学术荣誉，是湖南省对标教育部长江学者设立的省级人才计划，助力中部崛起战略。'},
  {key:'三秦学者',icon:'🏯',color:'#B8975A',title:'陕西省"三秦学者"特聘教授计划',sub:'陕西省教育厅',desc:'陕西省面向国内外引进高层次人才计划，支持陕西高校学科建设和科学研究，打造西部人才高地。'},
  {key:'燕赵学者',icon:'🕊️',color:'#3D5A80',title:'河北省燕赵文化英才计划·燕赵学者',sub:'河北省委组织部',desc:'河北省高层次人才培育引进工程，致力于为河北省高等学校打造高水平师资队伍和学科领军人才团队。'},
  {key:'钱江学者',icon:'🌊',color:'#3D5A80',title:'浙江省钱江学者特聘教授计划',sub:'浙江省教育厅',desc:'浙江省高等院校引育高层次创新人才的重要计划，以提升浙江省高校整体学术水平为目标。'},
  {key:'赣鄱学者',icon:'🌿',color:'#3F6B54',title:'江西省高等学校赣鄱学者奖励计划',sub:'江西省教育厅',desc:'江西省旨在建设高水平学术人才团队的省级重点人才计划，推动江西省高校学科建设提升。'},
  {key:'闽江学者',icon:'🌉',color:'#A66030',title:'福建省高校闽江学者奖励计划',sub:'福建省教育厅',desc:'福建省高校人才引育旗舰计划，含特聘教授和讲座教授，是福建省对标东方学者设立的省级高层次人才项目。'},
  {key:'中原学者',icon:'🌾',color:'#B8975A',title:'河南省中原学者特聘计划',sub:'河南省委组织部',desc:'河南省高层次创新人才培引计划，中原学者工作室首席专家，是河南省科技创新领域最高层次学术称号之一。'},
  {key:'龙江学者',icon:'🐉',color:'#1E3550',title:'黑龙江省龙江学者特聘教授计划',sub:'黑龙江省教育厅',desc:'黑龙江省高校高层次人才引育计划，为黑龙江省高校吸引和培养高水平学术带头人和学科领军人才。'},
  {key:'云岭学者',icon:'☁️',color:'#3D5A80',title:'云南省云岭学者计划',sub:'云南省委人才工作领导小组',desc:'云南省面向省内外引进高层次创新人才的重点项目，助力云南省高校科研实力与学科影响力提升。'},
  {key:'天山学者',icon:'🏔',color:'#4E6B3F',title:'新疆"天山学者"计划',sub:'新疆维吾尔自治区教育厅',desc:'新疆维吾尔自治区高校高层次人才引进计划，面向全疆高校引进高水平学术带头人，助力边疆教育发展。'},
  {key:'长白山学者',icon:'❄️',color:'#3D5A80',title:'吉林省"长白山学者"特聘教授计划',sub:'吉林省委组织部',desc:'吉林省高等学校高层次人才培育与引进重点计划，支持吉林省高校学科建设与创新人才培养工程。'},
  {key:'草原英才',icon:'🌾',color:'#3F6B54',title:'内蒙古自治区"草原英才"工程',sub:'内蒙古自治区委组织部',desc:'内蒙古自治区选拔和培养高层次人才的旗舰工程，是内蒙古最高级别省级人才计划之一。'},
  {key:'南海学者',icon:'🐠',color:'#A66030',title:'海南省"南海学者"特聘岗位计划',sub:'海南省委组织部',desc:'海南省面向全球引进高层次人才的旗舰项目，服务海南自由贸易港建设和体育产业发展需求。'},
  {key:'巴渝学者',icon:'🔥',color:'#A23B4E',title:'重庆市高校"巴渝学者"特聘教授计划',sub:'重庆市教育委员会',desc:'重庆市省级高层次人才引进核心项目，面向国内外高层次人才，致力于提升重庆市高校整体学科水平。'},
  {key:'黄河学者',icon:'🌊',color:'#A66030',title:'宁夏高等学校"黄河学者"支持计划',sub:'宁夏回族自治区教育厅',desc:'宁夏回族自治区区属高校培育高水平学科带头人的重点计划，助力宁夏高校科研与教学水平提升。'},
  {key:'海峡学者',icon:'🌊',color:'#3F6B54',title:'福建省"海峡学者"特聘教授',sub:'福建省人才工作办公室',desc:'福建省加强两岸学术交流与高层次人才引进的重要项目，以增进闽台学术合作与区域科研能力为目标。'},
  {key:'桂派学者',icon:'🌿',color:'#3F6B54',title:'广西高校高水平创新团队及卓越学者计划',sub:'广西壮族自治区教育厅',desc:'广西壮族自治区高层次学术人才培育旗舰项目，简称"桂派学者"，致力于提升广西高校整体科研实力。'},
];
const CATS={sports:{label:'体育类专门院校',icon:'🏅',color:'#83662A'},normal:{label:'师范类院校',icon:'📐',color:'#A23B4E'},comprehensive:{label:'综合类院校',icon:'🎓',color:'#3F6B54'},medical:{label:'医学院/附属医院',icon:'🏥',color:'#A66030'},gov:{label:'国家研究机构',icon:'🔭',color:'#1E3550'}};

/* ═══ STATE ═══ */
let disc='',discGroup='',hat='',inst='',gender='',q='',role='',cat='';
const GRAD_DISC_GROUPS={edu_train:{label:'\u4f53\u80b2\u6559\u80b2\u8bad\u7ec3\u5b66',icon:'\u25cf',color:'#1E3550',disc:['pe','pet','train']},human:{label:'\u4f53\u80b2\u4eba\u6587\u793e\u4f1a\u5b66',icon:'\u25cf',color:'#1E3550',disc:['hu','law','mgmt']},science:{label:'\u8fd0\u52a8\u4eba\u4f53\u79d1\u5b66',icon:'\u25cf',color:'#1E3550',disc:['sci','rehab','psych','eng']},trad:{label:'\u6c11\u65cf\u4f20\u7edf\u4f53\u80b2\u5b66',icon:'\u25cf',color:'#1E3550',disc:['trad']}};

/* ═══ HELPERS ═══ */
/* 学者目录只展示称号：过滤采集来源、身份/单位说明与立项记录 */
function isTalentHat(h){
  return !/导入|采集|^(武汉体育学院官网导师库|武汉体育学院学院官网师资页|深圳大学体育学院专任教师|985高校体育学院|2026教育部社科)$/.test(String(h||'').trim());
}
function hS(h){
  if(h.includes('院士'))return'院士';
  if(h.includes('长江学者特聘'))return'长江学者';
  if(h.includes('青年长江'))return'青年长江';
  if(h.includes('万人计划')&&h.includes('领军'))return'万人·领军';
  if(h.includes('万人计划')&&h.includes('创新'))return'万人·创新领军';
  if(h.includes('万人计划')&&h.includes('青年'))return'万人·青年拔尖';
  if(h.includes('万人计划'))return'万人计划';
  if(h.includes('万人计划教学名师'))return'万人计划教学名师';
  if(h.includes('国家杰出青年'))return'国家杰青';
  if(h.includes('国家优秀青年'))return'国家优青';
  if(h.includes('国务院特殊津贴'))return'国务院津贴';
  if(h.includes('东方学者')||h.includes('东方英才'))return'东方学者';
  if(h.includes('珠江学者'))return'珠江学者';
  if(h.includes('浦江学者')||h.includes('浦江人才'))return'浦江学者';
  if(h.includes('百千万人才'))return'百千万人才';
  if(h.includes('长江学者通讯'))return'长江通讯评审';
  if(h.includes('长江学者青年'))return'青年长江学者';
  if(h.includes('曙光学者'))return'上海曙光学者';
  if(h.includes('国家科技进步'))return'国家科技进步奖';
  if(h.includes('百人计划'))return'国家体总百人';
  if(h.includes('国家重点研发'))return'国重项目首席';
  if(h.includes('国家社科基金重大'))return'国社科重大首席';
  if(h.includes('重点实验室主任'))return'重点实验室主任';
  /* 省级特聘学者计划 */
  if(h.includes('楚天学者'))return'楚天学者';
  if(h.includes('泰山学者'))return'泰山学者';
  if(h.includes('天府学者'))return'天府学者';
  if(h.includes('芙蓉学者'))return'芙蓉学者';
  if(h.includes('三秦学者'))return'三秦学者';
  if(h.includes('燕赵学者'))return'燕赵学者';
  if(h.includes('钱江学者'))return'钱江学者';
  if(h.includes('赣鄱学者'))return'赣鄱学者';
  if(h.includes('闽江学者'))return'闽江学者';
  if(h.includes('中原学者'))return'中原学者';
  if(h.includes('龙江学者'))return'龙江学者';
  if(h.includes('云岭学者'))return'云岭学者';
  if(h.includes('天山学者'))return'天山学者';
  if(h.includes('长白山学者'))return'长白山学者';
  if(h.includes('草原英才'))return'草原英才';
  if(h.includes('南海学者'))return'南海学者';
  if(h.includes('巴渝学者'))return'巴渝学者';
  if(h.includes('黄河学者'))return'黄河学者';
  if(h.includes('海峡学者'))return'海峡学者';
  if(h.includes('桂派学者'))return'桂派学者';
  /* 其他省级人才 */
  if(h.includes('吉林省'))return'吉林省拔尖人才';
  if(h.includes('四川省'))return'省级带头人';
  if(h.includes('江苏'))return'江苏省人才';
  if(h.includes('广东省'))return'广东省人才';
  if(h.includes('辽宁省'))return'辽宁省百千万';
  if(h.includes('陕西省'))return'陕西省人才';
  if(h.includes('深圳市'))return'深圳高层次人才';
  if(h.includes('天津市'))return'天津市重点实验室';
  if(h.includes('国家级青年人才'))return'国家级青年人才';
  return h.length>14?h.slice(0,14)+'…':h;
}
function avatarInitial(name){
  var n=String(name==null?'':name).trim();
  if(!n)return '\u5b66';
  var m=n.match(/[\u4e00-\u9fff\u3400-\u4dbf]/);
  if(m)return m[0];
  var ch=n.charAt(0);
  if(/^\d$/.test(ch))return '\u5b66';
  return ch;
}
function normalizeScholarAvatars(list){
  if(!list||!list.length)return;
  for(var i=0;i<list.length;i++){
    var s=list[i];
    if(!s)continue;
    var cur=s.i;
    if(typeof cur!=='string'||!cur||/^\d+$/.test(String(cur))){
      s.i=avatarInitial(s.n);
    }
  }
}
if(typeof S!=='undefined'&&Array.isArray(S))normalizeScholarAvatars(S);
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
function realHats(s){return (s&&Array.isArray(s.hats))?s.hats:[];}
function hl(t){
  var x=esc(t);
  if(!q)return x;
  try{return x.replace(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>');}catch(e){return x;}
}
/* P2: 院校全称截断 + title */
function orgFull(s){return String((s&&(s.institution||s.s))||'');}
function orgTrunc(s,cls){var f=orgFull(s);if(!f)return '';var c=cls||'cssd-org-trunc';return '<span class="'+c+'" title="'+esc(f)+'">'+esc(f)+'</span>';}
function orgTruncHl(s,cls){var f=orgFull(s);if(!f)return '';var c=cls||'cssd-org-trunc';return '<span class="'+c+'" title="'+esc(f)+'">'+hl(f)+'</span>';}
function dictRoleLabel(h){
  var t=String(h||'').trim().replace(/^《体育科学词典》/,'').trim();
  return /^(执行主编|副主编|主编|中文串编|英文审校|顾问|编委|撰稿人)$/.test(t)?t:'';
}
function sourceRoleList(s){
  var out=[],seen={};
  function add(r){r=String(r||'').trim();if(!r||seen[r])return;seen[r]=1;out.push(r);}
  var sr=s&&s.sourceRole;
  if(typeof sr==='string')sr=[sr];
  if(Array.isArray(sr))sr.forEach(function(r){add(dictRoleLabel(r)||r);});
  if(s&&Array.isArray(s.hon))s.hon.forEach(function(h){var r=dictRoleLabel(h);if(r)add(r);});
  return out;
}
function sourceRoleTags(s){
  var roles=sourceRoleList(s);
  if(!roles.length)return '';
  var tip='《体育科学词典》 '+(s&&s.sourceUrl&&/体育科学词典/.test(String(s.sourceUrl))?s.sourceUrl:'https://baike.baidu.com/item/体育科学词典/4930326');
  if(s&&s.dataStatus==='hmt_official_faculty_roster')return '';
  return roles.map(function(r){return '<span class="tag t-srcrole" title="'+esc(tip)+'">'+esc(r)+'</span>';}).join('');
}
function cardPlaceLine(s){
  if(s&&(s.region==='香港'||s.region==='澳门'||s.region==='台湾'))return [s.institution,s.region,cardTitleS(s)].filter(Boolean).join(' · ');
  return '';
}
function showRoleBadge(s){var label=s&&s.role?String(RL[s.role]||'').trim():'';return !!(label&&!(s.role==='scholar'&&sourceRoleList(s).length));}
function filt(){
  /* Fast path: opening 学者库 with no filters — skip full scan/alloc */
  if(!discGroup&&!disc&&!hat&&!inst&&!gender&&!cat&&!role&&!prov&&!q&&!sortMode)return S;
  var qLow=q?String(q).toLowerCase():'';
  var list=S.filter(s=>{
    if(discGroup&&GRAD_DISC_GROUPS[discGroup]&&!GRAD_DISC_GROUPS[discGroup].disc.includes(s.disc))return false;
    if(!discGroup&&disc&&s.disc!==disc)return false;
    if(hat&&!s.hats.concat(s.hon).some(h=>h.includes(hat)))return false;
    if(inst&&!s.institution.includes(inst))return false;
    if(gender&&(s.g===1?'male':s.g===0?'female':s.g)!==gender)return false;
    if(cat&&s.cat!==cat)return false;
    if(role&&s.role!==role)return false;
    if(prov&&_PROV_INST_SET[prov]&&!_PROV_INST_SET[prov].has(s.institution))return false;
    if(qLow){
      const hay=[s.n,s.e,s.eIdx,s.institution,s.dept,s.region,s.r,s.dL,s.disc==='rehab'?'运动医学与康复':'',...s.hats,...s.hon,...(s.sourceRole||[]),s.sourceName||'',RL[s.role]||''].join(' ').toLowerCase();
      if(!hay.includes(qLow))return false;
    }
    return true;
  });
  if(sortMode==='name') list.sort((a,b)=>a.n.localeCompare(b.n,'zh'));
  else if(sortMode==='inst') list.sort((a,b)=>(_INST_COUNT[b.institution]||0)-(_INST_COUNT[a.institution]||0));
  else if(sortMode==='disc') list.sort((a,b)=>a.disc.localeCompare(b.disc));
  else if(sortMode==='hat') list.sort((a,b)=>(b.hats.length+b.hon.length)-(a.hats.length+a.hon.length));
  return list;
}


/* ═══ NOPSS PROJECTS · 国家社科基金项目数据库 ═══ */
var NOPSS_PROJECT_SOURCES=[
{
  "year": "2026",
  "category": "一般项目",
  "total": "2705",
  "sports": 123,
  "articleUrl": "https://www.nopss.gov.cn/n1/2026/1110/c431027-40831377.html",
  "sourceUrl": "https://www.nopss.gov.cn/n1/2026/1110/c431027-40831377.html",
  "status": "公示名单 · 体育学与健康管理122 / 其他学科相关1"
},
  {
    "year": "2025",
    "category": "项目数据库",
    "total": "-",
    "sports": 225,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目25 / 青年项目43 / 西部项目23 / 一般项目121 / 重点项目13"
  },
  {
    "year": "2024",
    "category": "项目数据库",
    "total": "-",
    "sports": 206,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目24 / 一般项目114 / 青年项目37 / 西部项目17 / 重点项目11 / 重大项目3"
  },
  {
    "year": "2023",
    "category": "项目数据库",
    "total": "-",
    "sports": 177,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目15 / 青年项目19 / 西部项目8 / 一般项目123 / 重大项目2 / 重点项目10"
  },
  {
    "year": "2022",
    "category": "项目数据库",
    "total": "-",
    "sports": 186,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目16 / 青年项目18 / 西部项目20 / 一般项目119 / 重大项目1 / 重点项目12"
  },
  {
    "year": "2021",
    "category": "项目数据库",
    "total": "-",
    "sports": 169,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目19 / 青年项目17 / 西部项目2 / 一般项目121 / 重点项目10"
  },
  {
    "year": "2020",
    "category": "项目数据库",
    "total": "-",
    "sports": 179,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目16 / 青年项目19 / 西部项目12 / 一般项目121 / 重点项目11"
  },
  {
    "year": "2019",
    "category": "项目数据库",
    "total": "-",
    "sports": 185,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目15 / 青年项目16 / 西部项目12 / 一般项目127 / 重大项目4 / 重点项目11"
  },
  {
    "year": "2018",
    "category": "项目数据库",
    "total": "-",
    "sports": 174,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目4 / 青年项目17 / 西部项目13 / 一般项目126 / 中华学术外译项目1 / 重大项目1 / 重点项目12"
  },
  {
    "year": "2017",
    "category": "项目数据库",
    "total": "-",
    "sports": 165,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目3 / 青年项目24 / 西部项目9 / 一般项目113 / 中华学术外译项目1 / 重大项目3 / 重点项目12"
  },
  {
    "year": "2016",
    "category": "项目数据库",
    "total": "-",
    "sports": 140,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目4 / 青年项目20 / 西部项目6 / 一般项目106 / 重点项目4"
  },
  {
    "year": "2015",
    "category": "项目数据库",
    "total": "-",
    "sports": 121,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目2 / 青年项目24 / 西部项目5 / 一般项目84 / 中华学术外译项目1 / 重点项目5"
  },
  {
    "year": "2014",
    "category": "项目数据库",
    "total": "-",
    "sports": 121,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目4 / 青年项目28 / 西部项目3 / 一般项目79 / 重大项目2 / 重点项目5"
  },
  {
    "year": "2013",
    "category": "项目数据库",
    "total": "-",
    "sports": 113,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目3 / 青年项目38 / 西部项目8 / 一般项目61 / 重大项目1 / 重点项目2"
  },
  {
    "year": "2012",
    "category": "项目数据库",
    "total": "-",
    "sports": 85,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "后期资助项目2 / 青年项目29 / 西部项目2 / 一般项目46 / 中华学术外译项目1 / 重点项目5"
  },
  {
    "year": "2011",
    "category": "项目数据库",
    "total": "-",
    "sports": 77,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "成果文库1 / 青年项目23 / 西部项目4 / 一般项目45 / 重大项目1 / 重点项目3"
  },
  {
    "year": "2010",
    "category": "项目数据库",
    "total": "-",
    "sports": 76,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "成果文库1 / 后期资助项目2 / 青年项目22 / 西部项目7 / 一般项目41 / 重大项目1 / 重点项目2"
  },
  {
    "year": "2009",
    "category": "项目数据库",
    "total": "-",
    "sports": 58,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目17 / 西部项目3 / 一般项目36 / 重点项目2"
  },
  {
    "year": "2008",
    "category": "项目数据库",
    "total": "-",
    "sports": 55,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目14 / 西部项目7 / 一般项目33 / 重点项目1"
  },
  {
    "year": "2007",
    "category": "项目数据库",
    "total": "-",
    "sports": 51,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目13 / 西部项目7 / 一般项目28 / 重点项目3"
  },
  {
    "year": "2006",
    "category": "项目数据库",
    "total": "-",
    "sports": 42,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目10 / 西部项目2 / 一般项目29 / 重点项目1"
  },
  {
    "year": "2005",
    "category": "项目数据库",
    "total": "-",
    "sports": 43,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目7 / 西部项目7 / 一般项目26 / 重点项目3"
  },
  {
    "year": "2004",
    "category": "项目数据库",
    "total": "-",
    "sports": 32,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目5 / 西部项目3 / 一般项目21 / 重点项目3"
  },
  {
    "year": "2003",
    "category": "项目数据库",
    "total": "-",
    "sports": 27,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目3 / 一般项目22 / 重点项目2"
  },
  {
    "year": "2002",
    "category": "项目数据库",
    "total": "-",
    "sports": 29,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目7 / 体育学1 / 一般项目19 / 重点项目2"
  },
  {
    "year": "2001",
    "category": "项目数据库",
    "total": "-",
    "sports": 30,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目4 / 体育学1 / 一般项目23 / 重点项目2"
  },
  {
    "year": "2000",
    "category": "项目数据库",
    "total": "-",
    "sports": 19,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目2 / 一般项目17"
  },
  {
    "year": "1999",
    "category": "项目数据库",
    "total": "-",
    "sports": 10,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目1 / 一般项目9"
  },
  {
    "year": "1998",
    "category": "项目数据库",
    "total": "-",
    "sports": 12,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目2 / 一般项目10"
  },
  {
    "year": "1997",
    "category": "项目数据库",
    "total": "-",
    "sports": 19,
    "articleUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "sourceUrl": "https://fz.people.com.cn/skygb/sk/index.php/Index/seach",
    "status": "青年项目5 / 一般项目14"
  }
];
/* NOPSS_SPORTS_PROJECTS split to assets/js/nopss-projects.ef7b7551.js (loaded right before scholars-core.js) */
var nopssProjectCat='all';
var nopssProjectYear='all';
var nopssProjectPage=1;
var nopssProjectPageSize=40;
var nopssProjectFiltered=[];
var projSortCol='year';var projSortDir='desc';var nopssProjectProv='all';
function projEsc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function projHL(v,q){var s=projEsc(v);if(!q||q.length<1)return s;try{return s.replace(new RegExp(q.replace(/[.*+?^${}()|\\[\\]\\\\]/g,'\\\\' + '$' + '&'),'gi'),function(m){return '<mark style="background:rgba(184,151,90,.28);color:#D4AE5A;border-radius:2px;padding:0 1px;">'+m+'</mark>';});}catch(e){return s;}}
function setNopssProjectProv(p){nopssProjectProv=p;renderProjects();}
function setNopssProjectCat(cat){
  nopssProjectCat=cat||'all';
  nopssProjectPage=1;
  document.querySelectorAll('.proj-chip[data-proj-cat]').forEach(function(b){const on=b.dataset.projCat===nopssProjectCat;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  renderProjects();
}
function setNopssProjectYear(year){
  nopssProjectYear=year||'all';
  nopssProjectPage=1;
  if(window.__cssdLazyOpts)window.__cssdLazyOpts.ensure('projYearSelect');
  var ys=document.getElementById('projYearSelect');if(ys&&ys.value!==nopssProjectYear)ys.value=nopssProjectYear;
  renderProjects();
}
function setNopssProjectPage(page){
  var total=Math.max(1,Math.ceil(nopssProjectFiltered.length/nopssProjectPageSize));
  nopssProjectPage=Math.min(total,Math.max(1,parseInt(page,10)||1));
  renderProjectRows();
}
function renderProjects(){
  var src=document.getElementById('projSourceRows');
  if(src){
    src.innerHTML=NOPSS_PROJECT_SOURCES.map(function(r){
      return '<tr><td>'+r.year+'</td><td><span class="proj-tag">'+projEsc(r.category)+'</span></td><td>'+projEsc(r.total)+'</td><td>'+r.sports+'</td><td><a class="proj-link" target="_blank" rel="noopener" href="'+r.articleUrl+'">项目库</a></td><td><a class="proj-link" target="_blank" rel="noopener" href="'+r.sourceUrl+'">'+projEsc(r.status||'数据库')+'</a></td></tr>';
    }).join('');
  }
  var qEl=document.getElementById('projSearch');
  var q=(qEl&&qEl.value?qEl.value:'').trim().toLowerCase();
  nopssProjectFiltered=NOPSS_SPORTS_PROJECTS.filter(function(r){
    if(nopssProjectYear!=='all'&&r.year!==nopssProjectYear)return false;
    if(nopssProjectCat!=='all'&&r.category!==nopssProjectCat)return false;
    if(nopssProjectProv!=='all'){var uc=typeof UNIV_CATALOG!=='undefined'?UNIV_CATALOG.find(function(x){return x.n===r.unit;}):null;var rp=uc?uc.prov:'';if(rp!==nopssProjectProv)return false;}
    if(!q)return true;
    return [r.year,r.category,r.subject,r.projectTitle,r.applicant,r.unit,r.code,r.approvedDate].join(' ').toLowerCase().indexOf(q)>-1;
  });
  nopssProjectPage=1;
  nopssProjectFiltered.sort(function(a,b){var av=String(a[projSortCol]||''),bv=String(b[projSortCol]||'');if(projSortCol==='year'){return projSortDir==='desc'?(parseInt(bv)||0)-(parseInt(av)||0):(parseInt(av)||0)-(parseInt(bv)||0);}return projSortDir==='desc'?bv.localeCompare(av,'zh-CN'):av.localeCompare(bv,'zh-CN');});
  renderProjectRows();
}
var _pSt=null;function dProjS(){clearTimeout(_pSt);_pSt=setTimeout(renderProjects,280);}
function setProjSort(col){if(projSortCol===col){projSortDir=projSortDir==='desc'?'asc':'desc';}else{projSortCol=col;projSortDir=col==='year'?'desc':'asc';}renderProjects();}function updateProjSortIndicators(){
  ['year','category','unit'].forEach(function(c){
    var el=document.getElementById('projSortInd-'+c);
    if(!el)return;
    if(projSortCol===c)el.textContent=projSortDir==='desc'?'↓':'↑';
    else el.textContent='';
  });
}
function renderProjectRows(){
  updateProjSortIndicators();
  var cnt=document.getElementById('projCount');if(cnt)cnt.textContent=nopssProjectFiltered.length+' 项';
  var rows=document.getElementById('projRows');if(!rows)return;
  var totalPages=Math.max(1,Math.ceil(nopssProjectFiltered.length/nopssProjectPageSize));
  nopssProjectPage=Math.min(totalPages,Math.max(1,nopssProjectPage));
  var start=(nopssProjectPage-1)*nopssProjectPageSize;
  var pageList=nopssProjectFiltered.slice(start,start+nopssProjectPageSize);
  rows.innerHTML=pageList.map(function(r){
    var scholarCell=r.scholarId?'<button class="proj-scholar-link" data-scholar-id="'+r.scholarId+'" title="查看学者档案">'+projEsc(r.applicant||'-')+'</button><span class="proj-match-dot '+(r.scholarMatched==='auto_added'?'auto':'')+'"></span>':(r.applicant?'<button class="proj-guest-link" data-name="'+projEsc(r.applicant)+'" data-unit="'+projEsc(r.unit||'')+'">'+(projEsc(r.applicant))+'<span style="font-size:.58rem;color:#D4AE5A;margin-left:2px;vertical-align:middle;">&#8853;</span></button>':'-');
    return '<tr class="proj-row" data-scholar-id="'+projEsc(r.scholarId||'')+'" data-applicant="'+projEsc(r.applicant||'')+'"><td>'+projEsc(r.year)+'</td><td>'+projEsc(r.code||'-')+'</td><td><div class="proj-title-cell">'+projHL(r.projectTitle,q)+'</div></td><td><span class="proj-tag">'+projEsc(r.category)+'</span></td><td>'+scholarCell+'</td><td>'+(function(){var u=r.unit||'-';if(!r.unit)return '-';var c=typeof UNIV_CATALOG!='undefined'?UNIV_CATALOG.find(function(x){return x.n===u;}):null;var h=c?c.url||c.iu:null;if(!h&&typeof S!='undefined'){var sv=S.find(function(x){return x.institution===u&&x.iu;});if(sv)h=sv.iu;}return h?'<a class="proj-unit-lnk" href="'+h+'" target="_blank" rel="noopener">'+projEsc(u)+'<span style="font-size:.62rem;margin-left:2px;opacity:.55">&#8599;</span></a>':projEsc(u);}())+'</td><td><a class="proj-link" target="_blank" rel="noopener" href="'+projEsc(r.articleUrl||r.sourceUrl)+'">'+projEsc(r.sourceType&&r.sourceType.indexOf('用户导入')>-1?'导入':'项目库')+'</a></td></tr>';
  }).join('') || '<tr><td colspan="7" style="text-align:center;color:#64748b;">未找到匹配项目</td></tr>';
  var pager=document.getElementById('projPager');
  if(pager){
    var from=nopssProjectFiltered.length?start+1:0;
    var to=Math.min(start+nopssProjectPageSize,nopssProjectFiltered.length);
    pager.innerHTML='<span>第 '+from+'-'+to+' 条 / 共 '+nopssProjectFiltered.length+' 条 · '+nopssProjectPage+'/'+totalPages+' 页</span>'+
      '<button onclick="setNopssProjectPage(1)" '+(nopssProjectPage<=1?'disabled':'')+'>首页</button>'+
      '<button onclick="setNopssProjectPage(nopssProjectPage-1)" '+(nopssProjectPage<=1?'disabled':'')+'>上一页</button>'+
      '<button onclick="setNopssProjectPage(nopssProjectPage+1)" '+(nopssProjectPage>=totalPages?'disabled':'')+'>下一页</button>'+
      '<button onclick="setNopssProjectPage('+totalPages+')" '+(nopssProjectPage>=totalPages?'disabled':'')+'>末页</button>'+
      '<input value="'+nopssProjectPage+'" onchange="setNopssProjectPage(this.value)" aria-label="页码">';
  }
}

/* ═══ ROUTER ═══ */
var CSSD_ROUTE_CURRENT='home';
var CSSD_ROUTE_LOCK=false;
function cssdRouteBack(){history.back();}
function cssdRouteForward(){history.forward();}
function cssdRouteRecord(name,opts){
  opts=opts||{};
  if(CSSD_ROUTE_LOCK||opts.fromHistory)return;
  try{
    if(opts.replace) history.replaceState({view:name},'',location.href);
    else if(name!==CSSD_ROUTE_CURRENT){
      /* 地址同步当前栏目：刷新、后退、分享都回到同一栏目 */
      /* 保留 ?q=/其他查询参数：?q= 深链落地后刷新/分享仍带搜索词 */
      var u=location.hash.slice(1)===name?location.href:location.pathname+location.search+'#'+name;
      history[location.hash.slice(1)===name?'replaceState':'pushState']({view:name},'',u);
    }
  }catch(e){}
}
window.addEventListener('popstate',function(e){
  var name=e.state&&e.state.view?e.state.view:(location.hash.slice(1)||'scholars');
  if(/^scholar-/.test(name))return;
  if(!document.getElementById('vw-'+name))name='home';
  CSSD_ROUTE_LOCK=true;
  go(name,{fromHistory:true});
  CSSD_ROUTE_LOCK=false;
});
function normalizePersonArrays(){
  /* 将 hats / hon 统一规范为数组，防止个别记录写成字符串导致 .concat/.find/.some 抛错（青年学者页此前因此崩溃） */
  var lists=[];
  if(typeof S!=='undefined'&&Array.isArray(S))lists.push(S);
  if(typeof YOUTH_EXTRA_DATA!=='undefined'&&Array.isArray(YOUTH_EXTRA_DATA))lists.push(YOUTH_EXTRA_DATA);
  lists.forEach(function(arr){arr.forEach(function(s){
    if(!s||typeof s!=='object')return;
    if(typeof s.hats==='string')s.hats=[s.hats];else if(!Array.isArray(s.hats))s.hats=[];
    if(typeof s.hon==='string')s.hon=[s.hon];else if(!Array.isArray(s.hon))s.hon=[];
  });});
}
function go(name,opts){
  opts=opts||{};
  if(!window.__cssdNormalized){try{normalizePersonArrays();}catch(e){console.warn('[cssd] 数据规范化失败',e);}window.__cssdNormalized=true;}
  if(!document.getElementById('vw-'+name))name='home';
  cssdRouteRecord(name,opts);
  CSSD_ROUTE_CURRENT=name;
  document.querySelectorAll('.vw').forEach(v=>v.classList.remove('on'));
  var _vw=document.getElementById('vw-'+name);if(_vw){_vw.classList.add('on');}
  document.querySelectorAll('.nb').forEach(b=>b.classList.remove('on'));
  
  
  
  
  
  const nb=document.getElementById('nb-'+name);if(nb)nb.classList.add('on');
  window.scrollTo({top:0,behavior:'smooth'});
  try{
  if(name==='scholars')renderSc();
  if(name==='disciplines'){ if(typeof ensureScholarsData==='function'){try{ensureScholarsData().then(function(){refreshDiscIfActive();});}catch(e){}} renderDisc(); }
  if(name==='hats'){ if(typeof ensureScholarsData==='function'){try{ensureScholarsData().then(function(){refreshHatsIfActive();});}catch(e){}} renderHats(); }
  if(name==='institutions')renderInst();
  if(name==='classify')renderClassify();
  if(name==='home')initHome();
  if(name==='yangtze')renderYangtze();
  if(name==='phdschools')renderPhdSchools();
  if(name==='degreepoint')renderDegreePoint();
  if(name==='majorcat')renderMajorCat();
  if(name==='youthscholar')renderYouthScholar();
  if(name==='sportscolleges')renderSportsColleges();
  if(name==='scilab')renderSciLab();
  if(name==='psychlab')renderDiscLab('psych');
  if(name==='scilab')renderDiscLab('sci');
  if(name==='pelab')renderDiscLab('pe');
  if(name==='hulab')renderDiscLab('hu');
  if(name==='mgmtlab')renderDiscLab('mgmt');
  if(name==='trainlab')renderDiscLab('train');
  if(name==='tradlab')renderDiscLab('trad');
  if(name==='rehablab')renderDiscLab('rehab');
  if(name==='englab')renderDiscLab('eng');
  if(name==='journals')renderJournals();
  if(name==='academicnews'){
    if(typeof renderAcademicNews==='function')renderAcademicNews();
    else setTimeout(function(){if(typeof renderAcademicNews==='function')renderAcademicNews();},200);
  }
  if(name==='projects')renderProjects();
  if(name==='founders')renderFounders();
  }catch(e){console.error('[cssd] 视图渲染失败 view='+name,e);}
}
function goWechatFollow(){
  go('home');
  setTimeout(function(){
    var el=document.getElementById('wechat-follow');
    if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
  },150);
}
function goDsc(d){disc=d;discGroup='';hat='';inst='';gender='';q='';role='';cat='';go('scholars');}
function goInst(instName){inst=instName;document.getElementById('fins').value=instName;go('scholars');}

/* ═══ HOME ═══ */
function initHome(){
  /* 首页正文（KPI / 推荐卡 / 方向总览 / 机构）唯一渲染者是 portal.spRefresh，
     它把结果写进 #sp-metrics、#sp-people、#sp-disc、#sp-institutions —— 也就是线上真正显示的那几个块。
     旧首页 .cssd-newhome 里的 #kpis / #tlist / #featg 是隐藏副本，已随死标记一并下线，
     这里不再向它们写 innerHTML（写了也看不见，只白白重建 8 张推荐卡）。
     保留的两件事：顶栏计数；portal 尚未绘制时用既有事件契约请它补一次。
     已绘制则不发事件 —— 发事件会重排 KPI、重建 8 张卡并把人物 tab 复位到「学者浏览」。*/
  const total=S.length;
  const nc=document.getElementById('navCnt');
  if(nc)nc.textContent=total.toLocaleString('zh-CN')+' \u4eba';
  const live=document.getElementById('sp-metrics');
  if(live&&!live.children.length){
    try{window.dispatchEvent(new CustomEvent('cssd:data-updated'));}catch(e){}
  }
}

function renderSc(){
  const list=filt();
  const g=document.getElementById('scgrid');
  const e=document.getElementById('scempty');
  const inf=document.getElementById('rinfo');
  /* Scope chip toggles to scholars toolbar — avoid document-wide querySelectorAll */
  var _chipHost=document.querySelector('#vw-scholars .ctlb')||document.getElementById('vw-scholars');
  if(_chipHost){
    _chipHost.querySelectorAll('[data-disc]').forEach(el=>{el.classList.toggle('on',!discGroup&&el.dataset.disc===disc);el.setAttribute('aria-pressed',String(el.classList.contains('on')));});
    _chipHost.querySelectorAll('[data-gdisc]').forEach(el=>{el.classList.toggle('on',el.dataset.gdisc===discGroup);el.setAttribute('aria-pressed',String(el.classList.contains('on')));});
    _chipHost.querySelectorAll('[data-hat]').forEach(el=>{el.classList.toggle('on',el.dataset.hat===hat);el.setAttribute('aria-pressed',String(el.classList.contains('on')));});
    _chipHost.querySelectorAll('[data-role]').forEach(el=>{el.classList.toggle('on',el.dataset.role===role);el.setAttribute('aria-pressed',String(el.classList.contains('on')));});
  }
  if(!list.length){g.style.display='none';g.innerHTML='';e.style.display='block';inf.innerHTML='';var _lm0=document.getElementById('sc-load-more');if(_lm0)_lm0.remove();return;}
  g.style.display='';e.style.display='none';
  var _instN=(list===S&&typeof _INST_COUNT==='object')?Object.keys(_INST_COUNT).length:new Set(list.map(function(s){return s.institution;}).filter(Boolean)).size;
  inf.innerHTML='共找到 <b>'+list.length.toLocaleString('zh-CN')+'</b> 位学者'
    +'<span style="color:#5B6474!important;font-size:.75rem;margin-left:10px">'+_instN.toLocaleString('zh-CN')+' 所机构</span>'
    +'<button onclick="exportScholarsCSV(filt())" style="margin-left:10px;padding:3px 10px;border-radius:5px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);color:#8A94A8;cursor:pointer;font-size:.72rem;font-family:inherit">↓ 导出CSV</button>';
  var displayList=list.slice(0,_scholarsLimit);
  if(scholarsViewMode==='table'){
    var th='<table class="scholar-table"><thead><tr>'
      +'<th>\u59d3\u540d</th><th>\u673a\u6784</th><th>\u5b66\u79d1</th>'
      +'<th>\u4eba\u624d\u79f0\u53f7</th><th>\u804c\u79f0</th><th class="col-res">研究方向</th><th class="col-cmp">\u5bf9\u6bd4</th>'
      +'</tr></thead><tbody>';
    displayList.forEach(function(s){
      th+='<tr data-id="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+(s.institution?'，'+esc(orgFull(s)):'')+'，查看学者详情" style="cursor:pointer">'
        +'<td style="color:#83662A;" data-id="'+s.id+'">'+s.n+'</td>'
        +'<td class="cssd-org-trunc" style="color:#8A94A8;max-width:12em" title="'+esc(orgFull(s))+'">'+esc(orgFull(s))+'</td>'
        +'<td><span class="sp-disc-pill">'+s.dL+'</span></td>'
        +'<td>'+((s.hats.filter(isTalentHat).slice(0,1).map(function(h){return '<span class="sp-hat-pill"><span class="sp-star" aria-hidden="true">★</span>'+hS(h)+'</span>';}).join('')+sourceRoleTags(s))||'\u2014')+'</td>'
        +'<td style="color:#8A94A8;font-size:.78rem;">'+s.title.split('\u3001')[0]+'</td>'
        +'<td class="col-res"'+(s.r?' title="'+esc(s.r)+'"':'')+'><div class="sdt-res">'+(s.r?hl(s.r):'\u2014')+'</div></td>'
        +'<td class="col-cmp" onclick="event.stopPropagation()"><button class="cmp-btn" data-sid="'+s.id+'" onclick="toggleCompare('+s.id+',event)">\u2295</button></td>'
        +'</tr>';
    });
    th+='</tbody></table>';
    g.innerHTML=th;
    g.onclick=function(ev){
      if(ev.target.closest('button,a'))return;
      var row=ev.target.closest('tr[data-id]');
      if(!row)return;
      var s=S.find(function(x){return String(x.id)===String(row.dataset.id);});
      if(s)openMod(s);
    };
  }else{
    g.innerHTML=displayList.map(s=>bCard(s)).join('');
  }
  g.onkeydown=function(ev){
    if(ev.target.closest('button,a,input,select,textarea,summary'))return;
    var row=ev.target.closest('tr[data-id]');
    var card=!row?ev.target.closest('.sc2[data-sid]'):null;
    var id=row?row.dataset.id:(card?card.dataset.sid:null);
    if(id==null)return;
    if(ev.key!=='Enter'&&ev.key!==' ')return;
    ev.preventDefault();
    openCardById(id);
  };
  // Pagination footer (grid + table)
  var existingLM=document.getElementById('sc-load-more');
  if(existingLM)existingLM.remove();
  if(list.length>_scholarsLimit){
    var lmBtn=document.createElement('div');
    lmBtn.id='sc-load-more';
    lmBtn.style='text-align:center;padding:18px 0 8px;';
    lmBtn.innerHTML='<button onclick="_scholarsLimit+=60;renderSc()" style="padding:9px 28px;border-radius:20px;border:1px solid rgba(184,151,90,.35);background:rgba(184,151,90,.07);color:#83662A;cursor:pointer;font-size:.82rem;font-family:inherit;transition:all .15s">加载更多 +'+(Math.min(60,list.length-_scholarsLimit))+'位 <span style=\"color:#64748b;font-size:.74rem\">(已显示'+_scholarsLimit+'/'+list.length+')</span></button>';
    g.parentNode.insertBefore(lmBtn,g.nextSibling);
  }
}
/* 通过姓名（+可选机构）定位学者并打开详情弹窗 */
function openScholarByName(name,inst){
  var found=null;
  if(inst) found=S.find(function(x){return x.n===name&&x.institution===inst;});
  if(!found) found=S.find(function(x){return x.n===name;});
  if(!found&&typeof YOUTH_EXTRA_DATA!=='undefined')
    found=YOUTH_EXTRA_DATA.find(function(x){return x.n===name;});
  if(found) openMod(found);
}
function openCardById(id){
  var s=S.find(function(x){return String(x.id)===String(id);});
  if(!s&&typeof YOUTH_EXTRA_DATA!=='undefined'){
    s=YOUTH_EXTRA_DATA.find(function(x){return String(x.id)===String(id);});
  }
  if(s)openMod(s);
}
function jumpToScholarFromProject(id,ev){
  if(ev&&ev.preventDefault)ev.preventDefault();
  if(ev&&ev.stopPropagation)ev.stopPropagation();
  var s=S.find(function(x){return String(x.id)===String(id);});
  if(!s&&typeof YOUTH_EXTRA_DATA!=='undefined'){s=YOUTH_EXTRA_DATA.find(function(x){return String(x.id)===String(id);});}
  if(!s)return false;
  /* 索引先到、详情分片后到：记录还没有详情字段时先等分片，最多 8 秒，免得弹窗缺资料、缺链接 */
  var token=jumpToScholarFromProject._t=(jumpToScholarFromProject._t||0)+1,n=0;
  (function open(){
    if(token!==jumpToScholarFromProject._t)return;
    if(!(s.url||s.iu||s.dept||s.r||s.dL)&&n++<40){setTimeout(open,200);return;}
    openMod(S.find(function(x){return String(x.id)===String(id);})||s);
  })();
  return false;
}
window.jumpToScholarFromProject=jumpToScholarFromProject;
function handleScholarHashJump(){
  var m=String(location.hash||'').match(/^#scholar-(\d+)$/);
  if(m)jumpToScholarFromProject(m[1]);
}
window.addEventListener('hashchange',handleScholarHashJump);
setTimeout(handleScholarHashJump,80);
document.addEventListener("click",function(e){
  var btn=e.target.closest(".proj-scholar-link");
  if(!btn)return;
  var id=btn.getAttribute("data-scholar-id")||(btn.closest("tr")&&btn.closest("tr").getAttribute("data-scholar-id"));
  e.preventDefault();if(id)jumpToScholarFromProject(id);
},false);
function bCard(s){
  if(scholarsViewMode==='table') return '';
  const hH=(s.hats||[]).map(function(h){var l=String(hS(h)||'').trim();return l?'<span class="tag t-hat">'+esc(l)+'</span>':'';}).join('');
  const oH=(s.hon||[]).filter(function(h){return !honIsProse(h)&&!dictRoleLabel(h);}).slice(0,1).map(function(h){var l=String(h||'').trim();if(!l)return '';return '<span class="tag t-honor">'+esc(l.length>14?l.slice(0,14)+'\u2026':l)+'</span>';}).join('');
  const srcH=(s.imp&&s.hats.length===0)?`<span class="tag t-src" title="\u8be5\u6761\u76ee\u7531\u9662\u6821\u5b98\u7f51\u6279\u91cf\u91c7\u96c6\uff0c\u6682\u672a\u6838\u9a8c\u4eba\u624d\u79f0\u53f7">\ud83d\udce5 \u5b98\u7f51\u91c7\u96c6</span>`:'';
  const roleH=sourceRoleTags(s);
  const rb=showRoleBadge(s)?`<div class="${RC[s.role]||''} rbadge">\u25c8 ${esc(RL[s.role]||'')}</div>`:'';
  const catBadge=(s.cat==='985'?'<span class="cb985">985</span>':(s.cat==='211'?'<span class="cb211">211</span>':''));
  const place=cardPlaceLine(s);
  const cins=place?'<div class="cins cins-place">'+esc(place)+'</div>':((s.institution||s.dept)?'<div class="cins">\uD83C\uDFDB '+orgTruncHl(s)+(s.dept?(' \u00b7 '+esc(s.dept)):'')+'</div>':(s.sourceName?'<div class="cins">'+esc(s.sourceName)+'</div>':''));
  const _lab=esc(s.n)+(s.institution?'，'+esc(orgFull(s)):'')+'，查看学者详情';
  const _ttl=cardTitleS(s);
  const _org=s.institution?orgTruncHl(s)+(s.dept?' · '+esc(s.dept):''):esc(s.dept||s.sourceName||'');
  const _hat=(s.hats||[]).filter(isTalentHat).map(function(h){return String(hS(h)||'').trim();}).filter(Boolean)[0];
  return`<div class="sc2 sdc" id="scholar-${s.id}" data-sid="${s.id}" onclick="openCardById(this.dataset.sid)"
    oncontextmenu="showCtxMenu(event,${s.id})" title="${s.n} | 右键查看更多">
    <a class="sdc-go" href="#" aria-label="${_lab}" onclick="event.preventDefault();event.stopPropagation();openCardById(this.parentNode.dataset.sid)"></a>
    <div class="sdc-av">${s.ph?'<img src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':'<span aria-hidden="true">'+esc(s.i||String(s.n).charAt(0))+'</span>'}</div>
    <div class="sdc-body">
      <div class="sdc-name">${hl(s.n)}${s.e?'<small>'+esc(s.e)+'</small>':''}</div>
      ${_ttl?'<div class="sdc-line">'+esc(_ttl)+'</div>':''}
      ${_org?'<div class="sdc-line sdc-org">'+_org+'</div>':''}
      ${s.r?'<div class="sdc-line sdc-res" title="'+esc(s.r)+'"><b>研究方向</b>'+hl(s.r)+'</div>':''}
      <div class="sdc-tags">${s.dL?'<span class="sdc-tag">'+esc(s.dL)+'</span>':''}${_hat?'<span class="sdc-tag sdc-hat">'+esc(_hat)+'</span>':''}</div>
    </div>
    <button class="cmp-btn sdc-cmp" data-sid="${s.id}" onclick="toggleCompare(${s.id},event)" title="加入对比" aria-label="加入对比">⊕</button>
  </div>`;
}
function sD(el,v){disc=v;discGroup='';_scholarsLimit=60;renderSc()}
function sH(el,v){hat=v;_scholarsLimit=60;renderSc()}
function sR(el,v){role=v;_scholarsLimit=60;renderSc()}
function exportScholarsCSV(list){
  var rows=['姓名,英文名,性别,机构,部门,职称,学科,研究方向,个人主页'];
  list.forEach(function(s){
    var g=s.g==='male'?'男':s.g==='female'?'女':'';
    rows.push([s.n,s.e||'',g,s.institution,s.dept,s.title.split('、')[0],s.dL,'"'+(s.r||'').replace(/"/g,'""')+'"',s.url||''].join(','));
  });
  var blob=new Blob(['﻿'+rows.join('\n')],{type:'text/csv;charset=utf-8'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='体育学者导出_'+list.length+'人.csv';
  a.click();
}
function clrAll(){
  disc='';discGroup='';hat='';inst='';gender='';q='';role='';cat='';prov='';sortMode='';_scholarsLimit=60;
  document.getElementById('qinp').value='';
  var fEl=document.getElementById('fins');if(fEl)fEl.value='';
  document.getElementById('fcat').value='';
  document.getElementById('fgen').value='';
  var fpEl=document.getElementById('fprov');if(fpEl)fpEl.value='';
  var fsEl=document.getElementById('fsort');if(fsEl)fsEl.value='';
  renderSc();
}
/* ── Scholar filter globals ── */
var prov='',sortMode='',_scholarsLimit=60;
/* Institution count cache */
var _INST_COUNT=(function(){var m={};S.forEach(function(s){m[s.institution]=(m[s.institution]||0)+1;});return m;})();
/* Province→institution set map — deferred until UNIV_CATALOG is defined */
var _PROV_INST_SET={};
/* Dynamically populate institution datalist — 首次聚焦/键入时惰性注入（P2） */
function _fillFinsDl(){
  var dl=document.getElementById('fins-dl');if(!dl)return;
  var sorted=Object.keys(_INST_COUNT).sort(function(a,b){return _INST_COUNT[b]-_INST_COUNT[a];});
  var opts='';
  sorted.forEach(function(name){opts+='<option value="'+name+'">'+name+' ('+_INST_COUNT[name]+'人)</option>';});
  dl.innerHTML=opts;
}
/* Province dropdown — 首次聚焦时惰性注入（P2） */
function _fillFprov(){
  if(typeof UNIV_CATALOG==='undefined')return;
  UNIV_CATALOG.forEach(function(u){if(u.prov&&u.n){if(!_PROV_INST_SET[u.prov])_PROV_INST_SET[u.prov]=new Set();_PROV_INST_SET[u.prov].add(u.n);}});
  var fpEl=document.getElementById('fprov');if(!fpEl)return;
  var provs=Object.keys(_PROV_INST_SET).filter(function(p){var set=_PROV_INST_SET[p];return S.some(function(s){return s.institution&&set.has(s.institution);});}).sort();
  var opts='<option value="">全部省份</option>';
  provs.forEach(function(p){opts+='<option value="'+p+'">'+p+'</option>';});
  fpEl.innerHTML=opts;
}
if(window.__cssdLazyOpts){
  window.__cssdLazyOpts.register('fins-dl',_fillFinsDl,'fins');
  /* fprov 选项由 sports-univ-catalog.0b975a96.js 的惰性 builder 统一注入 */
}
/* ── 搜索框：确认搜索 / 回车 / 候选 ── */
var _st=null,_qsuggIdx=-1;
function doScholarSearch(){
  var v=(document.getElementById('qinp').value||'').trim();
  q=v;_scholarsLimit=60;
  _closeQsugg();
  if(!document.getElementById('vw-scholars').classList.contains('on'))go('scholars');
  else renderSc();
}
function _closeQsugg(){var el=document.getElementById('qsugg');if(el)el.style.display='none';_qsuggIdx=-1;}
function _showQsugg(v){
  var box=document.getElementById('qsugg');if(!box)return;
  if(!v){box.style.display='none';return;}
  /* 深链或程序填入检索词时不弹候选框，只有用户正在输入（焦点在搜索框）才显示，避免遮挡结果列表 */
  if(document.activeElement!==document.getElementById('qinp')){box.style.display='none';return;}
  /* Use enhanced search if available, else simple fallback */
  var rank=typeof cssdSearchRank==='function'?cssdSearchRank:null;
  var match=typeof cssdSearchMatch==='function'?cssdSearchMatch:function(s,q){var h=[s.n,s.e,s.eIdx,s.institution,s.dL,s.r].join(' ').toLowerCase();return h.includes(q.toLowerCase());};
  var scored=[];
  S.forEach(function(s){
    if(match(s,v)){
      var sc=rank?rank(s,v).score:0;
      scored.push({s:s,sc:sc,reason:rank?rank(s,v).reason:''});
    }
  });
  scored.sort(function(a,b){return b.sc-a.sc;});
  var top=scored.slice(0,8);
  if(!top.length){box.style.display='none';return;}
  var H='<div class="qsugg-hdr">匹配学者 · 支持拼音/首字母/别名</div>';
  H+=top.map(function(item,i){
    var s=item.s;
    var hats=s.hats.length?'<span style="font-size:.6rem;color:#B8975A;margin-left:4px;">'+['🎓'][0]+(s.hats.length>1?'×'+s.hats.length:'')+'</span>':'';
    return '<div class="qsugg-item" data-idx="'+i+'" onclick="_closeQsugg();openCardById(\''+s.id+'\')">'
      +'<div class="qsugg-av" style="background:'+s.c+'22;color:'+s.c+'">'+s.i+'</div>'
      +'<div style="flex:1;min-width:0">'
        +'<div class="qsugg-n">'+s.n+hats+'</div>'
        +'<div class="qsugg-s">'+s.institution+(s.dL?' · '+s.dL:'')+'</div>'
      +'</div>'
      +(item.reason?'<span class="qsugg-r">'+item.reason+'</span>':'')
    +'</div>';
  }).join('');
  H+='<div class="qsugg-tip">↑↓ 导航 &nbsp;·&nbsp; ↵ 搜索全部 &nbsp;·&nbsp; Esc 关闭 &nbsp;·&nbsp; 支持拼音/首字母</div>';
  box.innerHTML=H;box.style.display='block';_qsuggIdx=-1;
}
/* qinp 键盘事件 */
document.getElementById('qinp').addEventListener('keydown',function(e){
  var box=document.getElementById('qsugg');
  var items=box?box.querySelectorAll('.qsugg-item'):[];
  if(e.key==='ArrowDown'){e.preventDefault();_qsuggIdx=Math.min(_qsuggIdx+1,items.length-1);items.forEach(function(el,i){el.classList.toggle('qsugg-on',i===_qsuggIdx);});}
  else if(e.key==='ArrowUp'){e.preventDefault();_qsuggIdx=Math.max(_qsuggIdx-1,-1);items.forEach(function(el,i){el.classList.toggle('qsugg-on',i===_qsuggIdx);});}
  else if(e.key==='Enter'){e.preventDefault();if(_qsuggIdx>=0&&items[_qsuggIdx])items[_qsuggIdx].click();else doScholarSearch();}
  else if(e.key==='Escape'){_closeQsugg();}
});
/* qinp 输入事件：实时候选 + 结果 */
document.getElementById('qinp').addEventListener('input',function(e){
  clearTimeout(_st);var v=e.target.value.trim();
  _st=setTimeout(function(){q=v;_scholarsLimit=60;renderSc();_showQsugg(v);},180);
});
/* 滚动结果或搜索框失焦时收起候选框（手机端候选框会盖住结果） */
window.addEventListener('scroll',function(){var el=document.getElementById('qsugg');if(el&&el.style.display==='block'&&document.activeElement!==document.getElementById('qinp'))_closeQsugg();},{passive:true});
document.getElementById('qinp').addEventListener('blur',function(){setTimeout(function(){var a=document.activeElement;if(!a||!a.closest||!a.closest('.sw'))_closeQsugg();},200);});
/* 点击外部关闭候选框 */
document.addEventListener('click',function(e){if(!e.target.closest('.sw'))_closeQsugg();},true);
/* fins: 回车确认机构搜索 */
var finsEl=document.getElementById('fins');
if(finsEl)finsEl.addEventListener('keydown',function(e){if(e.key==='Enter'){inst=this.value.trim();_scholarsLimit=60;renderSc();}});
/* fcat / fgen 监听 */
document.getElementById('fcat').addEventListener('change',e=>{cat=e.target.value;_scholarsLimit=60;renderSc();});
document.getElementById('fgen').addEventListener('change',e=>{gender=e.target.value;_scholarsLimit=60;renderSc();});

/* ═══ DISCIPLINES ═══ */
function renderDisc(){
  var detail={psych:{name:'\u8fd0\u52a8\u5fc3\u7406\u5b66',color:'#1E3550',lab:'psychlab'},sci:{name:'\u8fd0\u52a8\u4eba\u4f53\u79d1\u5b66',color:'#1E3550',lab:'scilab'},hu:{name:'\u4f53\u80b2\u4eba\u6587\u793e\u4f1a\u5b66',color:'#1E3550',lab:'hulab'},train:{name:'\u8fd0\u52a8\u8bad\u7ec3\u5b66',color:'#1E3550',lab:'trainlab'},trad:{name:'\u6c11\u65cf\u4f20\u7edf\u4f53\u80b2\u5b66',color:'#1E3550',lab:'tradlab'},mgmt:{name:'\u4f53\u80b2\u7ba1\u7406\u5b66',color:'#1E3550',lab:'mgmtlab'},rehab:{name:'\u8fd0\u52a8\u5eb7\u590d\u5b66',color:'#1E3550',lab:'rehablab'},pe:{name:'\u4f53\u80b2\u6559\u80b2\u5b66',color:'#1E3550',lab:'pelab'},eng:{name:'\u4f53\u80b2\u5de5\u7a0b\u5b66',color:'#1E3550',lab:'englab'},pet:{name:'\u4f53\u80b2\u6559\u80b2\u8bad\u7ec3\u5b66',color:'#1E3550',lab:'scholars'},law:{name:'\u4f53\u80b2\u6cd5',color:'#1E3550',lab:'scholars'},outdoor:{name:'\u6237\u5916\u8fd0\u52a8',color:'#1E3550',lab:'scholars'}};
  var el=document.getElementById('discg');if(!el)return;var H='';
  Object.entries(GRAD_DISC_GROUPS).forEach(function(e){
    var key=e[0],g=e[1];
    var list=S.filter(function(s){return g.disc.includes(s.disc);});
    var elite=list.filter(function(s){return (Array.isArray(s.hats)&&s.hats.length)||(Array.isArray(s.hon)&&s.hon.length);}).length;
    var chips=g.disc.map(function(k){
      var d=detail[k];if(!d){return '';}
      var cnt=S.filter(function(s){return s.disc===k;}).length;
      return '<button type="button" class="l3-disc-chip" data-lab="'+d.lab+'" data-disc="'+k+'" onclick="event.stopPropagation();if(this.dataset.lab===\'scholars\'&&typeof goDsc===\'function\')goDsc(this.dataset.disc);else go(this.dataset.lab)" style="--c:'+d.color+'">'+d.name+' <span class="l3-disc-chip-cnt">'+cnt.toLocaleString('zh-CN')+'</span></button>';
    }).join('');
    var instCount=new Set(list.map(function(s){return s.institution;})).size;
    H+='<div class="l3-disc-card cssd40-disc-card" data-g="'+key+'" tabindex="0" role="button" aria-label="按学科组筛选：'+esc(g.label)+'" onclick="navGoGradDisc(this.dataset.g)" style="--dc:'+(g.color||'#83662A')+';">'
      +'<div class="l3-disc-icon-wrap">'+(g.icon||'\u25cf')+'</div>'
      +'<div class="l3-disc-info">'
      +'<div class="l3-disc-name">'+g.label+'</div>'
      +'<div class="l3-disc-stats">'
      +'<span class="l3-disc-stat" data-icon="&#x1F464;">'+list.length.toLocaleString('zh-CN')+'\u4f4d\u5b66\u8005</span>'
      +'<span class="l3-disc-stat" data-icon="&#x1F3E2;">'+instCount.toLocaleString('zh-CN')+'\u6240\u673a\u6784</span>'
      +'</div>'
      +'<div class="l3-disc-elite">\u2605 \u4eba\u624d\u8ba1\u5212 '+elite.toLocaleString('zh-CN')+'\u4f4d</div>'
      +'<div class="l3-disc-chips">'+chips+'</div>'
      +'</div>'
      +'<span class="l3-disc-arrow" aria-label="\u8fdb\u5165"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></span>'
      +'</div>';
  });
  H+='<div class="l3-disc-note" style="grid-column:1/-1;margin-top:8px;padding:14px 16px;border:1px solid rgba(16,33,63,.10);background:#FFFFFF;border-radius:12px;color:#5A6575;font-size:.78rem;line-height:1.75;">本科层面请使用 <button data-v="majorcat" onclick="go(this.dataset.v)" style="border:1px solid rgba(30,53,80,.25);background:#F0F5FB;color:#1E3550;border-radius:8px;padding:4px 10px;cursor:pointer;font-family:inherit;font-weight:600;">0402 体育学类 · 18个本科专业目录</button>；运动心理、运动康复、体育工程等按本库专题继续保留，不再作为顶部第一层学科分类。</div>';
  el.innerHTML=H;
}

/* ═══ HATS ═══ */
function renderHats(){
  var HDEFS=[
    {"k":"长江学者","icon":"🌊","color":"#83662A","sub":"教育部·特聘/青年长江学者"},
    {"k":"万人计划","icon":"🌟","color":"#B8975A","sub":"中组部·领军/青年拔尖人才"},
    {"k":"国家杰出","icon":"🔬","color":"#A23B4E","sub":"国自然·杰出青年科学基金"},
    {"k":"国家优秀青年","icon":"⭐","color":"#1E3550","sub":"国自然·优秀青年科学基金"},
    {"k":"百千万人才","icon":"💫","color":"#1E3550","sub":"人社部等·百千万人才工程"},
    {"k":"东方学者","icon":"🌏","color":"#A66030","sub":"上海市·高校特聘教授"},
    {"k":"珠江学者","icon":"🌺","color":"#A23B4E","sub":"广东省·高校特聘教授"},
    {"k":"国务院特殊津贴","icon":"📜","color":"#3F6B54","sub":"国务院·政府特殊津贴"},
    {"k":"院士","icon":"👑","color":"#1E3550","sub":"中科院/工程院/国际机构"},
    /* 省级特聘学者 */
    {"k":"楚天学者","icon":"🌸","color":"#8C4B7A","sub":"湖北省·省级特聘教授"},
    {"k":"泰山学者","icon":"⛰️","color":"#3F6B54","sub":"山东省·省级特聘专家"},
    {"k":"天府学者","icon":"🏔","color":"#1E3550","sub":"四川省·天府峨眉计划"},
    {"k":"芙蓉学者","icon":"🌺","color":"#A23B4E","sub":"湖南省·省级特聘教授"},
    {"k":"三秦学者","icon":"🏯","color":"#B8975A","sub":"陕西省·省级特聘教授"},
    {"k":"燕赵学者","icon":"🕊️","color":"#3D5A80","sub":"河北省·省级人才计划"},
    {"k":"钱江学者","icon":"🌊","color":"#3D5A80","sub":"浙江省·省级特聘教授"},
    {"k":"赣鄱学者","icon":"🌿","color":"#3F6B54","sub":"江西省·省级学者计划"},
    {"k":"闽江学者","icon":"🌉","color":"#A66030","sub":"福建省·省级特聘教授"},
    {"k":"中原学者","icon":"🌾","color":"#B8975A","sub":"河南省·省级特聘计划"},
    {"k":"龙江学者","icon":"🐉","color":"#1E3550","sub":"黑龙江省·省级特聘教授"},
    {"k":"长白山学者","icon":"❄️","color":"#3D5A80","sub":"吉林省·省级特聘教授"},
    {"k":"草原英才","icon":"🌾","color":"#3F6B54","sub":"内蒙古·草原英才工程"},
    {"k":"巴渝学者","icon":"🔥","color":"#A23B4E","sub":"重庆市·市级特聘教授"},
    {"k":"云岭学者","icon":"☁️","color":"#3D5A80","sub":"云南省·省级人才计划"},
    {"k":"天山学者","icon":"🏔","color":"#4E6B3F","sub":"新疆·天山学者计划"},
    {"k":"南海学者","icon":"🐠","color":"#A66030","sub":"海南省·省级特聘计划"},
    {"k":"黄河学者","icon":"🌊","color":"#A66030","sub":"宁夏·黄河学者计划"},
    {"k":"海峡学者","icon":"🌊","color":"#3F6B54","sub":"福建省·海峡学者"},
    {"k":"桂派学者","icon":"🌿","color":"#3F6B54","sub":"广西·卓越学者计划"},
  ];
  var KPI=document.getElementById("hatKpiRow");
  var L1=document.getElementById("hatL1Tabs");
  if(KPI&&!KPI.dataset.init){
    KPI.dataset.init="1";
    var allU=S.filter(function(s){return s.hats.length>0||s.hon.length>0;}).length;
    var p1=document.createElement("span"),p2=document.createElement("span");
    p1.style.cssText="font-size:.78rem;padding:4px 12px;border-radius:20px;background:rgba(184,151,90,.08);border:1px solid rgba(184,151,90,.2);color:#3D5A80;white-space:nowrap";
    p1.textContent="🏆 "+allU+"位刚性学者";
    p2.style.cssText="font-size:.78rem;padding:4px 12px;border-radius:20px;background:rgba(184,151,90,.08);border:1px solid rgba(184,151,90,.2);color:#D4AE5A;white-space:nowrap";
    p2.textContent="🌟 "+HDEFS.length+"个人才计划";
    KPI.appendChild(p1);KPI.appendChild(p2);
  }
  if(L1&&!L1.dataset.init){
    L1.dataset.init="1";
    var aC=S.filter(function(s){return s.hats.length>0||s.hon.length>0;}).length;
    var aB=document.createElement("button");
    aB.className="l1-tab on";aB.dataset.hat="all";
    aB.innerHTML="全部 <span class=\"l1-cnt\">"+aC+"</span>";
    aB.addEventListener("click",function(){hatFilter2("all",L1,HDEFS);});
    L1.appendChild(aB);
    /* 国家级计划 tabs */
    var NATIONAL_KEYS=['长江学者','万人计划','国家杰出','国家优秀青年','百千万人才','东方学者','珠江学者','国务院特殊津贴','院士'];
    var PROV_KEYS_TABS=['楚天学者','泰山学者','天府学者','芙蓉学者','三秦学者','燕赵学者','钱江学者','赣鄱学者','闽江学者','中原学者','龙江学者','长白山学者','草原英才','巴渝学者','云岭学者','天山学者','南海学者','黄河学者','海峡学者','桂派学者'];
    HDEFS.filter(function(hd){return NATIONAL_KEYS.includes(hd.k);}).forEach(function(hd){
      var c2=S.filter(function(s){return s.hats.concat(s.hon).some(function(h){return h.includes(hd.k);});}).length;
      if(!c2) return;
      var b=document.createElement("button");
      b.className="l1-tab";b.dataset.hat=hd.k;
      b.innerHTML=hd.icon+" "+hd.k+' <span class="l1-cnt">'+c2+"</span>";
      b.addEventListener("click",function(){hatFilter2(this.dataset.hat,L1,HDEFS);});
      L1.appendChild(b);
    });
    /* 省级特聘 group tab */
    var provTotal=S.filter(function(s){return s.hats.concat(s.hon).some(function(h){return PROV_KEYS_TABS.some(function(k){return h.includes(k);});});}).length;
    if(provTotal>0){
      var sepB=document.createElement("span");
      sepB.style.cssText="display:inline-block;width:1px;height:18px;background:rgba(255,255,255,.1);margin:0 4px;vertical-align:middle;";
      L1.appendChild(sepB);
      var provGroupBtn=document.createElement("button");
      provGroupBtn.className="l1-tab";provGroupBtn.dataset.hat="省级特聘";
      provGroupBtn.innerHTML='🗺️ 省级特聘 <span class="l1-cnt">'+provTotal+"</span>";
      provGroupBtn.addEventListener("click",function(){hatFilter2('省级特聘',L1,HDEFS);});
      L1.appendChild(provGroupBtn);
      /* 省级各项 tabs */
      HDEFS.filter(function(hd){return PROV_KEYS_TABS.includes(hd.k);}).forEach(function(hd){
        var c2=S.filter(function(s){return s.hats.concat(s.hon).some(function(h){return h.includes(hd.k);});}).length;
        if(!c2) return;
        var b=document.createElement("button");
        b.className="l1-tab";b.dataset.hat=hd.k;
        b.innerHTML=hd.icon+" "+hd.k+' <span class="l1-cnt">'+c2+"</span>";
        b.addEventListener("click",function(){hatFilter2(this.dataset.hat,L1,HDEFS);});
        L1.appendChild(b);
      });
    }
  }
  hatFilter2("all",L1,HDEFS);
}
/* 分片详情后到：hats 视图仍激活时补渲一次（直达时索引 hats 字段不全，避免空列表） */
function refreshHatsIfActive(){
  var v=document.getElementById('vw-hats');
  if(!v||!v.classList||!v.classList.contains('on'))return;
  var K=document.getElementById('hatKpiRow'), L=document.getElementById('hatL1Tabs');
  if(K){K.innerHTML='';delete K.dataset.init;}
  if(L){L.innerHTML='';delete L.dataset.init;}
  renderHats();
}
window.addEventListener('cssd:chunks-settled',refreshHatsIfActive);
window.addEventListener('cssd:data-updated',refreshHatsIfActive);
/* 分片详情后到：disciplines 视图仍激活时补绘一次（直达时索引 hats/hon 不全，人才计划计数暂为 0） */
function refreshDiscIfActive(){
  var v=document.getElementById('vw-disciplines');
  if(!v||!v.classList||!v.classList.contains('on'))return;
  renderDisc();
}
window.addEventListener('cssd:chunks-settled',refreshDiscIfActive);
window.addEventListener('cssd:data-updated',refreshDiscIfActive);
var _PROV_KEYS_FOR_HATVIEW=['楚天学者','泰山学者','天府学者','芙蓉学者','三秦学者','燕赵学者','钱江学者','赣鄱学者','闽江学者','中原学者','龙江学者','长白山学者','草原英才','巴渝学者','云岭学者','天山学者','南海学者','黄河学者','海峡学者','桂派学者'];
function hatFilter2(key,L1,HDEFS){
  if(L1) L1.querySelectorAll(".l1-tab").forEach(function(b){b.classList.toggle("on",b.dataset.hat===key);});
  var el=document.getElementById("hatg");if(!el)return;
  var groups;
  if(key==="all") groups=HDEFS;
  else if(key==="省级特聘") groups=HDEFS.filter(function(h){return _PROV_KEYS_FOR_HATVIEW.includes(h.k);});
  else groups=[HDEFS.find(function(h){return h.k===key;})].filter(Boolean);
  var H="";
  groups.forEach(function(hd){
    var list=S.filter(function(s){return s.hats.concat(s.hon).some(function(h){return h.includes(hd.k);});});
    if(!list.length) return;
    list.sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
    H+="<div class=\"l2-group\"><div class=\"l2-group-hd\" style=\"border-left-color:"+hd.color+"\">";
    H+="<span class=\"l2-icon\">"+hd.icon+"</span><div><div class=\"l2-title\" style=\"color:"+hd.color+"\">"+hd.k+"</div>";
    H+="<div class=\"l2-sub\">"+hd.sub+"</div></div><span class=\"l2-cnt\">"+list.length+"位</span></div>";
    H+="<div style=\"display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px\">";
    list.forEach(function(s){
      var ac=hd.color;
      var tags=s.hats.concat(s.hon).slice(0,2).map(function(h){
        return "<span class=\"l3-hat-badge\" style=\"background:"+ac+"14;color:"+ac+";border:1px solid "+ac+"30\">"+h.slice(0,11)+"</span>";
      }).join("");
      H+="<div class=\"l3-hat-card\" data-id=\""+s.id+"\" tabindex=\"0\" role=\"button\" aria-label=\""+esc(s.n)+"，查看学者详情\" onclick=\"openCardById(this.dataset.id)\" style=\"border-left-color:"+ac+"\">";
      H+="<div class=\"l3-hat-hd\"><div class=\"sci-avatar\" style=\"background:"+ac+"18;color:"+ac+";width:34px;height:34px;font-size:.85rem\">"+(s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i)+"</div>";
      H+="<div><div class=\"l3-hat-name sn-link\" onclick=\"event.stopPropagation();openCardById('"+s.id+"')\">"+s.n+"</div><div class=\"l3-hat-inst\">🏛 "+orgTrunc(s)+"</div></div></div>";
      H+="<div style=\"display:flex;gap:4px;flex-wrap:wrap;margin-bottom:5px\">"+tags+"</div>";
      H+="<div class=\"l3-hat-r\">"+s.r+"</div></div>";
    });
    H+="</div></div>";
  });
  el.innerHTML=H;
}


/* ═══ INSTITUTIONS ═══ */
let instView='inst';
function setInstView(v){/* deprecated */}
function renderInst(){
  var INST_PROV={"北京体育大学":"北京","首都体育学院":"北京","北京师范大学":"北京","北京大学":"北京","清华大学":"北京","中国人民大学":"北京","北京外国语大学":"北京","首都师范大学":"北京","北京大学第三医院":"北京","教育部体卫艺司":"北京","国家体育总局体育科学研究所":"北京","国家体育总局":"北京","国家体育总局体育文化发展中心":"北京","中国教育科学研究院":"北京","中国科学院心理研究所":"北京","中国地质大学（北京）":"北京","天津体育学院":"天津","天津师范大学":"天津","河北师范大学":"河北","华北理工大学":"河北","山西大学":"山西","山西师范大学":"山西","内蒙古师范大学":"内蒙古","内蒙古大学":"内蒙古","沈阳体育学院":"辽宁","辽宁师范大学":"辽宁","大连理工大学":"辽宁","沈阳师范大学":"辽宁","大连大学":"辽宁","吉林体育学院":"吉林","东北师范大学":"吉林","吉林大学":"吉林","长春师范大学":"吉林","哈尔滨体育学院":"黑龙江","黑龙江大学":"黑龙江","哈尔滨师范大学":"黑龙江","东北财经大学":"辽宁","上海体育大学":"上海","华东师范大学":"上海","复旦大学附属华山医院":"上海","上海交通大学":"上海","上海大学":"上海","同济大学":"上海","华东理工大学":"上海","上海师范大学":"上海","上海政法学院":"上海","上海交通大学附属第六人民医院":"上海","南京体育学院":"江苏","南京师范大学":"江苏","苏州大学":"江苏","扬州大学":"江苏","江苏师范大学":"江苏","南通大学":"江苏","南京理工大学":"江苏","南京医科大学第一附属医院":"江苏","南京鼓楼医院":"江苏","常州大学":"江苏","浙江大学":"浙江","浙江师范大学":"浙江","宁波大学":"浙江","杭州师范大学":"浙江","安徽师范大学":"安徽","集美大学":"福建","福建师范大学":"福建","华侨大学":"福建","江西师范大学":"江西","山东体育学院":"山东","山东大学":"山东","曲阜师范大学":"山东","山东师范大学":"山东","中国海洋大学":"山东","郑州大学":"河南","河南大学":"河南","河南师范大学":"河南","河南财经政法大学":"河南","武汉体育学院":"湖北","华中师范大学":"湖北","武汉大学":"湖北","华中科技大学":"湖北","中南财经政法大学":"湖北","湖北大学":"湖北","黄冈师范学院":"湖北","中国地质大学（武汉）":"湖北","四川大学华西医院":"四川","湖南师范大学":"湖南","中南大学":"湖南","吉首大学":"湖南","湖南大学":"湖南","广州体育学院":"广东","华南师范大学":"广东","中山大学":"广东","深圳大学":"广东","华南理工大学":"广东","广西师范大学":"广西","广西民族大学":"广西","成都体育学院":"四川","四川大学":"四川","西南大学":"重庆","四川师范大学":"四川","西南交通大学":"四川","贵州师范大学":"贵州","贵州大学":"贵州","云南师范大学":"云南","西安体育学院":"陕西","陕西师范大学":"陕西","西安交通大学":"陕西","西安翻译学院":"陕西","国防科技大学":"湖南","西北师范大学":"甘肃","兰州大学":"甘肃","天水师范学院":"甘肃","新疆师范大学":"新疆","（资深）":"北京","复旦大学":"上海","南京大学":"江苏","中国科学技术大学":"安徽","北京航空航天大学":"北京","北京理工大学":"北京","哈尔滨工业大学":"黑龙江","东南大学":"江苏","天津大学":"天津","西北工业大学":"陕西","南开大学":"天津","厦门大学":"福建","中国农业大学":"北京","南方科技大学":"广东","电子科技大学":"四川","重庆大学":"重庆","北京科技大学":"北京","南京航空航天大学":"江苏","东北大学":"辽宁","西安电子科技大学":"陕西","上海科技大学":"上海","北京交通大学":"北京","哈尔滨工程大学":"黑龙江","华中农业大学":"湖北","武汉理工大学":"湖北","中国石油大学（北京）":"北京","江南大学":"江苏","暨南大学":"广东","中国矿业大学":"江苏","北京邮电大学":"北京","浙江工业大学":"浙江","北京化工大学":"北京","河海大学":"江苏","中国石油大学（华东）":"山东","云南大学":"云南","西北大学":"陕西","西北农林科技大学":"陕西","北京工业大学":"北京","南昌大学":"江西","东华大学":"上海","中国矿业大学（北京）":"北京","福州大学":"福建","合肥工业大学":"安徽","南京邮电大学":"江苏","江苏大学":"江苏","华北电力大学":"北京","长安大学":"陕西","北京林业大学":"北京","广西大学":"广西","南京林业大学":"江苏","海南大学":"海南","南京工业大学":"江苏","南京信息工程大学":"江苏","广东工业大学":"广东","杭州电子科技大学":"浙江","安徽大学":"安徽","华南农业大学":"广东","太原理工大学":"山西","广州大学":"广东","湘潭大学":"湖南","上海理工大学":"上海","河北工业大学":"天津","大连海事大学":"辽宁","青岛大学":"山东","燕山大学":"河北","东北林业大学":"黑龙江","西安建筑科技大学":"陕西","昆明理工大学":"云南","西安理工大学":"陕西","武汉科技大学":"湖北","东北农业大学":"黑龙江","西南石油大学":"四川","福建农林大学":"福建","温州大学":"浙江","长沙理工大学":"湖南","河北大学":"河北","山东科技大学":"山东","辽宁大学":"辽宁","成都理工大学":"四川","山东农业大学":"山东","宁夏大学":"宁夏","天津工业大学":"天津","长春理工大学":"吉林","石河子大学":"新疆","四川农业大学":"四川","上海海洋大学":"上海","江苏科技大学":"江苏","齐鲁工业大学":"山东","中国计量大学":"浙江","安徽农业大学":"安徽","湖北工业大学":"湖北","浙江农林大学":"浙江","湖南农业大学":"湖南","河南农业大学":"河南","重庆邮电大学":"重庆","哈尔滨理工大学":"黑龙江","汕头大学":"广东","青岛科技大学":"山东","三峡大学":"湖北","延边大学":"吉林","沈阳农业大学":"辽宁","河南科技大学":"河南","中北大学":"山西","济南大学":"山东","华东交通大学":"江西","上海海事大学":"上海","南昌航空大学":"江西","天津理工大学":"天津","湖南科技大学":"湖南","吉林农业大学":"吉林","武汉纺织大学":"湖北","武汉工程大学":"湖北","天津科技大学":"天津","北京建筑大学":"北京","沈阳航空航天大学":"辽宁","河南理工大学":"河南","长江大学":"湖北","上海电力大学":"上海","南华大学":"湖南","沈阳工业大学":"辽宁","重庆交通大学":"重庆","安徽工业大学":"安徽","江西理工大学":"江西","西安科技大学":"陕西","安徽理工大学":"安徽","山东理工大学":"山东","西藏大学":"西藏","江西农业大学":"江西","河北农业大学":"河北","青海大学":"青海","兰州理工大学":"甘肃","西安邮电大学":"陕西","桂林电子科技大学":"广西","浙江理工大学":"浙江","北京信息科技大学":"北京","烟台大学":"山东","苏州科技大学":"江苏","中南林业科技大学":"湖南","西南科技大学":"四川","兰州交通大学":"甘肃","青岛理工大学":"山东","湖州师范学院":"浙江","西安工业大学":"陕西","东华理工大学":"江西","北方工业大学":"北京","北京电子科技学院":"北京","东北石油大学":"黑龙江","重庆师范大学":"重庆","沈阳建筑大学":"辽宁","内蒙古农业大学":"内蒙古","大连工业大学":"辽宁","石家庄铁道大学":"河北","河南工业大学":"河南","嘉兴学院":"浙江","海南师范大学":"海南","山西农业大学":"山西","青岛农业大学":"山东","东北电力大学":"吉林","浙江海洋大学":"浙江","浙江科技大学":"浙江","成都大学":"四川","上海工程技术大学":"上海","西安石油大学":"陕西","上海应用技术大学":"上海","河北科技大学":"河北","佛山大学":"广东","青海师范大学":"青海","甘肃农业大学":"甘肃","东莞理工学院":"广东","中国民航大学":"天津","重庆理工大学":"重庆","华北水利水电大学":"河南","武汉轻工大学":"湖北","鲁东大学":"山东","赣南师范大学":"江西","山东建筑大学":"山东","江汉大学":"湖北","浙大城市学院":"浙江","聊城大学":"山东","沈阳化工大学":"辽宁","桂林理工大学":"广西","成都信息工程大学":"四川","西安工程大学":"陕西","郑州轻工业大学":"河南","安徽工程大学":"安徽","西华师范大学":"四川","大连交通大学":"辽宁","南京工程学院":"江苏","上海海关学院":"上海","辽宁石油化工大学":"辽宁","沈阳理工大学":"辽宁","绍兴文理学院":"浙江","延安大学":"陕西","内蒙古工业大学":"内蒙古","沈阳大学":"辽宁","厦门理工学院":"福建","西华大学":"四川","长春工业大学":"吉林","安徽建筑大学":"安徽","湖南工业大学":"湖南","井冈山大学":"江西","辽宁工程技术大学":"辽宁","北京农学院":"北京","浙大宁波理工学院":"浙江","福建理工大学":"福建","常熟理工学院":"江苏","中原工学院":"河南","合肥大学":"安徽","重庆科技大学":"重庆","渤海大学":"辽宁","云南农业大学":"云南","台州学院":"浙江","大理大学":"云南","太原科技大学":"山西","黑龙江八一农垦大学":"黑龙江","宁波工程学院":"浙江","深圳技术大学":"广东","河北工程大学":"河北","辽宁科技大学":"辽宁","北京联合大学":"北京","北京石油化工学院":"北京","新疆农业大学":"新疆","辽宁工业大学":"辽宁","北京协和医学院":"北京","首都医科大学":"北京","南方医科大学":"广东","南京医科大学":"江苏","天津医科大学":"天津","中国医科大学":"辽宁","哈尔滨医科大学":"黑龙江","广州医科大学":"广东","温州医科大学":"浙江","中国药科大学":"江苏","重庆医科大学":"重庆","大连医科大学":"辽宁","河北医科大学":"河北","福建医科大学":"福建","安徽医科大学":"安徽","上海财经大学":"上海","中央财经大学":"北京","对外经济贸易大学":"北京","西南财经大学":"四川","江西财经大学":"江西","浙江工商大学":"浙江","首都经济贸易大学":"北京","南京财经大学":"江苏","中国政法大学":"北京","华东政法大学":"上海","西南政法大学":"重庆","上海外国语大学":"上海","中国传媒大学":"北京","外交学院":"北京","北京语言大学":"北京","广东外语外贸大学":"广东","中央民族大学":"北京","香港中文大学":"香港","香港浸会大学":"香港","香港教育大学":"香港","香港理工大学":"香港","国立台湾师范大学":"台湾","国立清华大学":"台湾","国立彰化师范大学":"台湾","中国文化大学":"台湾","国立体育大学":"台湾","澳门理工大学":"澳门","澳门大学":"澳门"};
  var PROV_REGION={"北京":"华北","天津":"华北","河北":"华北","山西":"华北","内蒙古":"华北","辽宁":"东北","吉林":"东北","黑龙江":"东北","上海":"华东","江苏":"华东","浙江":"华东","安徽":"华东","福建":"华东","江西":"华东","山东":"华东","河南":"华中","湖北":"华中","湖南":"华中","广东":"华南","广西":"华南","海南":"华南","重庆":"西南","四川":"西南","贵州":"西南","云南":"西南","西藏":"西南","陕西":"西北","甘肃":"西北","青海":"西北","宁夏":"西北","新疆":"西北","香港":"香港","澳门":"澳门","台湾":"台湾"};
  var REGIONS_LIST=[
    {k:'all',label:'全国',icon:'',color:'#8A94A8'},
    {k:'华北',label:'华北',icon:'',color:'#3D5A80',provs:['北京','天津','河北','山西','内蒙古']},
    {k:'东北',label:'东北',icon:'',color:'#3D5A80',provs:['辽宁','吉林','黑龙江']},
    {k:'华东',label:'华东',icon:'',color:'#3F6B54',provs:['上海','江苏','浙江','安徽','福建','江西','山东']},
    {k:'华中',label:'华中',icon:'',color:'#A23B4E',provs:['河南','湖北','湖南']},
    {k:'华南',label:'华南',icon:'',color:'#A66030',provs:['广东','广西','海南']},
    {k:'西南',label:'西南',icon:'',color:'#1E3550',provs:['重庆','四川','贵州','云南','西藏']},
    {k:'西北',label:'西北',icon:'',color:'#D4AE5A',provs:['陕西','甘肃','青海','宁夏','新疆']},
    {k:'香港',label:'香港',icon:'',color:'#83662A',provs:['香港']},
    {k:'澳门',label:'澳门',icon:'',color:'#B8975A',provs:['澳门']},
    {k:'台湾',label:'台湾',icon:'',color:'#1E3550',provs:['台湾']},
  ];
  /* 机构类型按名称判定（学者的 cat 字段是层次/来源标签，不能用于机构归类） */
  function instTypeOf(n){
    if(/医院/.test(n)) return 'medical';
    if(!/大学|学院/.test(n) && /科学院|研究院|研究所|总局|体委|教育部|发展中心|管理中心|信息中心|信息研究所|委员会|政策法规|人事司|经济司|社会科学院|研究中心|文化和旅游部|课程教材|医学会|医疗分会|医师协会/.test(n)) return 'gov';
    if(/体育(大学|学院|职业技术学院|运动职业|运动学校)/.test(n) && !/(大学|学院|师范|民族|财经|政法|理工|科技|交通|农业|医科|工业|海洋|矿业)体育/.test(n)) return 'sports';
    if(/医科大学|医学院|药科大学/.test(n)) return 'medical';
    if(/师范/.test(n)) return 'normal';
    return 'comprehensive';
  }
  var imap={};
  S.forEach(function(s){
    if(!s.institution)return;  /* 跳过无机构条目（CNKI论文导入等），避免空白院校卡片 */
    if(!imap[s.institution])imap[s.institution]={name:s.institution,short:s.s,cat:instTypeOf(s.institution),scholars:[]};
    imap[s.institution].scholars.push(s);
  });
  var instList=Object.values(imap).sort(function(a,b){return b.scholars.length-a.scholars.length;});
  // 给每个机构加上省份和地区
  instList.forEach(function(inst){
    inst.prov=INST_PROV[inst.name]||'';
    inst.region=inst.prov?PROV_REGION[inst.prov]||'其他':'其他';
  });
  var CATS=[
    {k:'sports',icon:'',label:'体育专业院校',color:'#83662A'},
    {k:'normal',icon:'',label:'师范类院校',color:'#3D5A80'},
    {k:'comprehensive',icon:'',label:'综合类院校',color:'#3F6B54'},
    {k:'medical',icon:'',label:'医疗机构',color:'#A23B4E'},
    {k:'gov',icon:'',label:'科研机构',color:'#B8975A'},
  ];

  // ── 地区Tab初始化 ──
  var regionRow=document.getElementById('instRegionTabs');
  if(regionRow&&!regionRow.dataset.init){
    regionRow.dataset.init='1';
    REGIONS_LIST.forEach(function(reg){
      var cnt=reg.k==='all'?instList.length:instList.filter(function(i){return i.region===reg.k;}).length;
      if(!cnt&&reg.k!=='all') return;
      var b=document.createElement('button');
      b.className='l1-tab'+(reg.k==='all'?' on':'');
      b.dataset.region=reg.k;
      b.innerHTML=reg.label+' <span style="font-family:DM Mono,monospace;font-size:.68rem;opacity:.65">'+cnt+'</span>';
      b.style.setProperty('--tab-clr',reg.color);
      b.addEventListener('click',function(){
        regionRow.querySelectorAll('.l1-tab').forEach(function(x){x.classList.remove('on');});
        this.classList.add('on');
        // 重置类型Tab为全部
        var typeRow=document.getElementById('instTypeTabs');
        if(typeRow) typeRow.querySelectorAll('.l1-tab').forEach(function(x){x.classList.remove('on');if(x.dataset.cat==='all')x.classList.add('on');});
        var rk=this.dataset.region;
        var rFiltered=rk==='all'?instList:instList.filter(function(i){return i.region===rk;});
        instRenderCardsEx(rFiltered,'all',CATS,rk==='all'?null:REGIONS_LIST.find(function(r){return r.k===rk;}));
      });
      regionRow.appendChild(b);
    });
  }

  // ── 类型Tab初始化 ──
  var tabRow=document.getElementById('instTypeTabs');
  if(tabRow&&!tabRow.dataset.init){
    tabRow.dataset.init='1';
    var allDefs=[{k:'all',icon:'',label:'全部类型'}].concat(CATS);
    allDefs.forEach(function(cd){
      var cnt=cd.k==='all'?instList.length:instList.filter(function(i){return i.cat===cd.k;}).length;
      if(!cnt) return;
      var b=document.createElement('button');
      b.className='l1-tab'+(cd.k==='all'?' on':'');
      b.dataset.cat=cd.k;
      b.innerHTML=cd.label+' <span class="l1-cnt">'+cnt+'</span>';
      if(cd.color){b.dataset.color=cd.color;b.style.setProperty('--tab-clr',cd.color);}
      b.addEventListener('click',function(){
        var cat=this.dataset.cat;
        tabRow.querySelectorAll('.l1-tab').forEach(function(x){x.classList.remove('on');});
        this.classList.add('on');
        // 读取当前地区
        var activeReg=regionRow?regionRow.querySelector('.l1-tab.on'):null;
        var rk=activeReg?activeReg.dataset.region:'all';
        var rFiltered=rk==='all'?instList:instList.filter(function(i){return i.region===rk;});
        var rInfo=rk==='all'?null:REGIONS_LIST.find(function(r){return r.k===rk;});
        instRenderCardsEx(rFiltered,cat,CATS,rInfo);
      });
      tabRow.appendChild(b);
    });
  }
  instRenderCardsEx(instList,'all',CATS,null);
}

function instRenderCards(instList,cat,CATS){
  var CATS2=CATS||[
    {k:"sports",icon:"",label:"体育专业院校",color:"#83662A"},
    {k:"normal",icon:"",label:"师范类院校",color:"#3D5A80"},
    {k:"comprehensive",icon:"",label:"综合类院校",color:"#3F6B54"},
    {k:"medical",icon:"",label:"医疗机构",color:"#A23B4E"},
    {k:"gov",icon:"",label:"科研机构",color:"#B8975A"},
  ];
  var filtered=cat==="all"?instList:instList.filter(function(i){return i.cat===cat;});
  var kt=document.getElementById("instKpiTotal");
  var kp=document.getElementById("instKpiPhd");
  if(kt) kt.textContent=filtered.length+"所机构";
  if(kp) kp.textContent=filtered.filter(function(i){return PHD_SET&&PHD_SET.has(i.name);}).length+"所博士点院校";
  var H="";
  var groups=cat==="all"?CATS2:[CATS2.find(function(c){return c.k===cat;})||CATS2[0]];
  groups.forEach(function(cd){
    var grp=filtered.filter(function(i){return i.cat===cd.k;});
    if(!grp.length) return;
    grp.sort(function(a,b){var ra=getInstRank(a.name),rb=getInstRank(b.name);if(ra!==rb)return ra-rb;return (b.scholars?b.scholars.length:0)-(a.scholars?a.scholars.length:0);});
    H+="<div class=\"l2-group\">";
    H+="<div class=\"l2-group-hd\" style=\"border-left-color:"+cd.color+"\">";
    H+="<span class=\"l2-icon l2-swatch\" style=\"background:"+cd.color+"\" aria-hidden=\"true\"></span>";
    H+="<div><div class=\"l2-title\" style=\"color:"+cd.color+"\">"+cd.label+"</div></div>";
    H+="<span class=\"l2-cnt\">"+grp.length+"所</span></div>";
    H+="<div class=\"l3-grid-inst\">";
    grp.forEach(function(inst){
      var isPhd=PHD_SET&&PHD_SET.has(inst.name);
      var pi=isPhd?PHD_INSTS.find(function(p){return p.n===inst.name;}):null;
      var deans=inst.scholars.filter(function(s){return ["dean","vp"].includes(s.role);});
      var elites=inst.scholars.filter(function(s){return s.hats.length>0||s.hon.length>0;});
      var show=[...deans,...inst.scholars.filter(function(s){return !["dean","vp"].includes(s.role);})]
        .filter(function(s,i,a){return a.indexOf(s)===i;}).slice(0,6);
      H+="<div class=\"l3-inst-card\" style=\"border-left:3px solid "+cd.color+"25\">";
      H+="<div class=\"l3-inst-card-hd\">";
      H+="<div class=\"l3-inst-icon l2-swatch\" style=\"background:"+cd.color+"\" aria-hidden=\"true\"></div>";
      H+="<div style=\"flex:1;min-width:0\">";
      H+="<div class=\"l3-inst-name\" title=\""+esc(inst.name)+"\">"+inst.name+"</div>";
      H+="<div class=\"l3-inst-sub\">"+inst.short+"</div>";
      H+="</div></div>";
      H+="<div class=\"l3-inst-badges\">";
      if(isPhd){
        var pt=pi&&pi.phdAcad&&pi.phdProf?"双授权":pi&&pi.phdAcad?"学术博士":"专业博士";
        var py=pi?Math.min(pi.phdAcad||9999,pi.phdProf||9999):"";
        H+="<span class=\"l3-badge l3-badge-phd\">🎓 博士点·"+pt+(py&&py<9999?" "+py+"年获批":"")+  "</span>";
      }
      if(elites.length) H+="<span class=\"l3-badge l3-badge-rank\">⭐ "+elites.length+"位人才计划</span>";
      H+="</div>";
      H+="<div class=\"l3-scholar-strip\">";
      show.forEach(function(s){
        H+="<div class=\"l3-scholar-chip\" data-id=\""+s.id+"\" tabindex=\"0\" role=\"button\" aria-label=\""+esc(s.n)+"，查看学者详情\" onclick=\"openCardById(this.dataset.id)\">";
        H+="<span class=\"chip-av\" style=\"background:"+s.c+"22;color:"+s.c+"\">"+s.i+"</span>"+s.n+"</div>";
      });
      if(inst.scholars.length>6){
        H+="<div class=\"l3-scholar-chip\" data-inst=\""+inst.name+"\" tabindex=\"0\" role=\"button\" aria-label=\"查看 "+esc(inst.name)+" 全部学者\" onclick=\"filterToInst(this.dataset.inst)\">";
        H+="<span style=\"color:var(--accent)\">+"+(inst.scholars.length-6)+"位→</span></div>";
      }
      H+="</div>";
      H+="<div class=\"l3-inst-footer\">";
      H+="<span class=\"l3-inst-cnt\" style=\"color:"+cd.color+"\">"+inst.scholars.length+"位学者</span>";
      H+="<span class=\"l3-inst-more\" data-inst=\""+inst.name+"\" tabindex=\"0\" role=\"button\" aria-label=\"查看 "+esc(inst.name)+" 全部学者\" onclick=\"filterToInst(this.dataset.inst)\">查看全部 →</span>";
      H+="</div></div>";
    });
    H+="</div></div>";
  });
  document.getElementById("instg").innerHTML=H;
}
function instRenderCardsEx(instList,cat,CATS,regionInfo){
  var CATS2=CATS||[{k:'sports',icon:'',label:'体育专业院校',color:'#83662A'},{k:'normal',icon:'',label:'师范类院校',color:'#3D5A80'},{k:'comprehensive',icon:'',label:'综合类院校',color:'#3F6B54'},{k:'medical',icon:'',label:'医疗机构',color:'#A23B4E'},{k:'gov',icon:'',label:'科研机构',color:'#B8975A'}];
  var filtered=cat==='all'?instList:instList.filter(function(i){return i.cat===cat;});
  var kt=document.getElementById('instKpiTotal');
  var kp=document.getElementById('instKpiPhd');
  if(kt) kt.textContent=filtered.length+'所机构';
  if(kp) kp.textContent=filtered.filter(function(i){return PHD_SET&&PHD_SET.has(i.name);}).length+'所博士点';
  var H='';
  // 地区 Hero 条（当选择具体地区时显示）
  if(regionInfo){
    H+='<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(255,255,255,.04);border-radius:10px;border:1px solid rgba(255,255,255,.08);margin-bottom:14px;">';
    H+='<span class="l2-swatch l2-swatch--lg" style="background:'+regionInfo.color+'" aria-hidden="true"></span>';
    H+='<div><div style="font-size:.88rem;font-weight:700;color:'+regionInfo.color+';">'+regionInfo.label+'地区</div>';
    H+='<div style="font-size:.7rem;color:#64748b;margin-top:1px;">'+(regionInfo.provs||[]).join(' · ')+'</div></div>';
    H+='<div style="margin-left:auto;text-align:right;"><div style="font-family:DM Mono,monospace;font-size:1.1rem;font-weight:700;color:'+regionInfo.color+';">'+filtered.length+'</div><div style="font-size:.63rem;color:#64748b;">所院校</div></div>';
    H+='</div>';
  }
  var groups=cat==='all'?CATS2:[CATS2.find(function(c){return c.k===cat;})||CATS2[0]];
  groups.forEach(function(cd){
    var grp=filtered.filter(function(i){return i.cat===cd.k;});
    if(!grp.length) return;
    grp.sort(function(a,b){var ra=getInstRank(a.name),rb=getInstRank(b.name);if(ra!==rb)return ra-rb;return (b.scholars?b.scholars.length:0)-(a.scholars?a.scholars.length:0);});
    H+='<div class="l2-group">';
    H+='<div class="l2-group-hd" style="border-left-color:'+cd.color+'">';
    H+='<span class="l2-icon l2-swatch" style="background:'+cd.color+'" aria-hidden="true"></span>';
    H+='<div><div class="l2-title" style="color:'+cd.color+'">'+cd.label+'</div>';
    if(regionInfo) H+='<div class="l2-sub">'+regionInfo.label+'地区 · '+grp.length+'所</div>';
    H+='</div>';
    H+='<span class="l2-cnt">'+grp.length+'所</span></div>';
    H+='<div class="l3-grid-inst">';
    grp.forEach(function(inst){
      var isPhd=PHD_SET&&PHD_SET.has(inst.name);
      var pi=isPhd?PHD_INSTS.find(function(p){return p.n===inst.name;}):null;
      var deans=inst.scholars.filter(function(s){return ['dean','vp'].includes(s.role);});
      var elites=inst.scholars.filter(function(s){return s.hats.length>0||s.hon.length>0;});
      var show=[...deans,...inst.scholars.filter(function(s){return !['dean','vp'].includes(s.role);})].filter(function(s,i,a){return a.indexOf(s)===i;}).slice(0,6);
      var provLabel=inst.prov?('<span style="font-size:.62rem;padding:1px 5px;border-radius:3px;background:rgba(255,255,255,.07);color:#8A94A8;margin-left:4px;">'+inst.prov+'</span>'):'';
      H+='<div class="l3-inst-card" style="border-left:3px solid '+cd.color+'25">';
      H+='<div class="l3-inst-card-hd">';
      H+='<div class="l3-inst-icon l2-swatch" style="background:'+cd.color+'" aria-hidden="true"></div>';
      H+='<div style="flex:1;min-width:0">';
      H+='<div class="l3-inst-name" title="'+esc(inst.name)+'">'+inst.name+provLabel+'</div>';
      H+='<div class="l3-inst-sub">'+inst.short+'</div>';
      H+='</div></div>';
      H+='<div class="l3-inst-badges">';
      if(isPhd){var pt=pi&&pi.phdAcad&&pi.phdProf?'双授权':pi&&pi.phdAcad?'学术博士':'专业博士';var py=pi?Math.min(pi.phdAcad||9999,pi.phdProf||9999):'';H+='<span class="l3-badge l3-badge-phd">🎓 博士点·'+pt+(py&&py<9999?' '+py+'年获批':'')+' </span>';}
      if(elites.length) H+='<span class="l3-badge l3-badge-rank">⭐ '+elites.length+'位人才计划</span>';
      H+='</div>';
      H+='<div class="l3-scholar-strip">';
      show.forEach(function(s){H+='<div class="l3-scholar-chip" data-id="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+(s.institution?'，'+esc(s.institution):'')+'，查看学者详情" onclick="openCardById(this.dataset.id)"><span class="chip-av" style="background:'+s.c+'22;color:'+s.c+'">'+s.i+'</span>'+s.n+'</div>';});
      if(inst.scholars.length>6){H+='<div class="l3-scholar-chip" data-inst="'+inst.name+'" tabindex="0" role="button" aria-label="查看 '+esc(inst.name)+' 全部学者" onclick="filterToInst(this.dataset.inst)"><span style="color:var(--accent)">+'+(inst.scholars.length-6)+'位→</span></div>';}
      H+='</div>';
      H+='<div class="l3-inst-footer">';
      H+='<span class="l3-inst-cnt" style="color:'+cd.color+'">'+inst.scholars.length+'位学者</span>';
      H+='<span class="l3-inst-links">';
      if(getInstUrl(inst.name)!=='#')H+='<a href="'+getInstUrl(inst.name)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="font-size:.72rem;color:var(--accent);text-decoration:none;border:1px solid rgba(184,151,90,.25);border-radius:6px;padding:3px 8px;">官网 ↗</a>';
      var _dept=getInstDept(inst.name);
      if(_dept){H+='<a href="'+_dept.url+'" target="_blank" rel="noopener" onclick="event.stopPropagation()" title="'+_dept.dept+'官方网站" style="font-size:.72rem;color:#3F6B54;text-decoration:none;border:1px solid rgba(63,107,84,.3);border-radius:6px;padding:3px 8px;">🔗 '+_dept.dept+' ↗</a>';}
      H+='<span class="l3-inst-more" data-inst="'+inst.name+'" tabindex="0" role="button" aria-label="查看 '+esc(inst.name)+' 全部学者" onclick="filterToInst(this.dataset.inst)">查看全部 →</span>';
      H+='</span>';
      H+='</div></div>';
    });
    H+='</div></div>';
  });
  document.getElementById('instg').innerHTML=H;
}


/* ═══ PSYCH DIRECTION VIEW ═══ */
let psychSF='all';
const PSYCH_SF_LABELS={all:'全部',comp:'🏆 竞技心理',ex:'🧘 锻炼心理',cog:'🔬 认知神经',health:'💚 心理健康',app:'🎯 应用咨询',train:'⚒ 心理技能训练'};
const SF_MAP={
  comp:['竞技心理','奥运攻关','奥运服务','运动决策','心理技能训练','竞技心理学','赛前','赛场','情绪调控','焦虑','表现'],
  ex:['锻炼心理','锻炼行为','运动动机','身体活动促进','体育参与','运动促进','全民健身','行为决策'],
  cog:['认知神经','运动与脑','脑心健康','认知','注意','动作学习','技能习得','神经'],
  health:['心理健康','心理恢复','积极情绪','积极心理','青少年心理','运动员健康','心理品质'],
  app:['奥运心理专家','奥运服务','国际运动心理','应用','服务实践','量表研制','测评工具'],
  train:['心理技能','心理训练','自信心','心理技能训练','赛场心理','运动技能学习'],
};
function matchSF(s,sf){
  if(sf==='all')return true;
  const kws=SF_MAP[sf]||[];
  const hay=[s.r,...(s.pl||[]),...s.hats,...s.hon].join(' ');
  return kws.some(k=>hay.includes(k));
}

function renderPsychDir(){
  const allPsych=S.filter(s=>s.disc==='psych'||s.pt);
  const found=allPsych.filter(s=>s.pt==='found');
  const lead=allPsych.filter(s=>s.pt==='lead');
  const young=allPsych.filter(s=>s.pt==='young');
  const total=allPsych.length;
  const intl=allPsych.filter(s=>s.hon.some(h=>h.includes('国际')||h.includes('主席')||h.includes('副主编'))).length;
  const oly=allPsych.filter(s=>(s.hon.join('')+s.hats.join('')).includes('奥运')).length;
  const insts=new Set(allPsych.map(s=>s.institution)).size;

  const sfBar=Object.entries(PSYCH_SF_LABELS).map(([k,v])=>`<button class="psych-sf ${psychSF===k?'on':''}" onclick="setPSF('${k}')">${v}</button>`).join('');
  const buildCards=(arr)=>arr.filter(s=>matchSF(s,psychSF)).map(s=>{
    const plTags=(s.pl||[]).map(p=>{
      const cls=p.includes('奥运')||p.includes('攻关')?'pt-oly':p.includes('国际')||p.includes('IJSEP')||p.includes('主席')||p.includes('副主编')?'pt-intl':p.includes('青年长江')||p.includes('长江学者')||p.includes('万人')||p.includes('杰青')||p.includes('优青')||p.includes('杰出')||p.includes('孔雀')||p.includes('霍英东')?'pt-hat':p.includes('认知')||p.includes('脑')||p.includes('神经')?'pt-cog':p.includes('锻炼')||p.includes('动机')||p.includes('行为')?'pt-ex':p.includes('竞技')||p.includes('赛')||p.includes('焦虑')?'pt-comp':p.includes('健康')||p.includes('心理健康')?'pt-health':p.includes('WHO')||p.includes('政策报告')?'pt-who':p.includes('量表')||p.includes('测评')?'pt-assess':p.includes('教材')||p.includes('国规')?'pt-diss':'pt-assess';
      return`<span class="pt ${cls}">${p}</span>`;
    }).join('');
    const tierDot=s.pt==='found'?'🏛':s.pt==='young'?'🌱':'⭐';
    const impact=s.hon[0]?`<div class="pimpact">⭐ ${s.hon[0].length>40?s.hon[0].slice(0,40)+'…':s.hon[0]}</div>`:'';
    var pinLine=[orgTrunc(s), String(s.dept||'').trim()?esc(s.dept):''].filter(Boolean).join(' · ');
    return '<div class="pcard"><div class="pcard-top"><div class="pav">'+s.i+'</div><div style="flex:1;min-width:0"><div class="pname">'+tierDot+' '+s.n+'</div>'+(pinLine?'<div class="pins">🏛 '+pinLine+'</div>':'')+'</div></div><div class="pcard-body"><div class="ptags">'+plTags+'</div><div class="pres">📌 '+s.r+'</div>'+impact+'</div></div>';
  }).join('');

  const fCount=(arr)=>arr.filter(s=>matchSF(s,psychSF)).length;

  document.getElementById('instdir').innerHTML=`
  <div class="dir-hero">
    <div class="dir-hero-content">
      <div class="dir-eyebrow"><span class="dir-dot"></span>研究方向专题 · MVP · SPORT PSYCHOLOGY</div>
      <h2 class="dir-title">🧠 中国<span class="hl">运动心理学</span>学科人才图谱</h2>
      <p class="dir-desc">系统梳理中国运动心理学奠基人、学科带头人与青年新生力量，覆盖竞技心理、锻炼心理、认知神经与运动表现等核心方向，包含国际组织任职学者与奥运备战专家</p>
      <div class="dir-stats">
        <div class="dir-stat"><div class="dir-sn">${total}</div><div class="dir-sl">收录学者</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn">${found.length}</div><div class="dir-sl">领军奠基</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn">${intl}</div><div class="dir-sl">国际组织</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn">${oly}</div><div class="dir-sl">奥运攻关</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn">${insts}</div><div class="dir-sl">覆盖机构</div></div>
      </div>
    </div>
  </div>
  <div class="psych-sfbar">${sfBar}</div>
  <div class="tier-sec">
    <div class="tier-hd"><span class="tier-badge tb-found">🏛 奠基领军 · 国际任职 / 学科开创者</span><div class="tier-line"></div><span class="tier-cnt">${fCount(found)} 人</span></div>
    <div class="pcg" id="pcg-found">${buildCards(found)}</div>
  </div>
  <div class="tier-sec">
    <div class="tier-hd"><span class="tier-badge tb-lead">⭐ 学科带头人 · 各院校方向领军 / 奥运核心</span><div class="tier-line"></div><span class="tier-cnt">${fCount(lead)} 人</span></div>
    <div class="pcg" id="pcg-lead">${buildCards(lead)}</div>
  </div>
  <div class="tier-sec">
    <div class="tier-hd"><span class="tier-badge tb-young">🌱 青年骨干 · 青年长江 / 高被引 / 新兴方向</span><div class="tier-line"></div><span class="tier-cnt">${fCount(young)} 人</span></div>
    <div class="pcg" id="pcg-young">${buildCards(young)}</div>
  </div>
  <div style="margin-top:50px;padding-top:36px;border-top:1px solid var(--bdr)">
    <div style="margin-bottom:20px"><div class="sey" style="color:var(--psych)">OTHER DIRECTIONS · COMING SOON</div><h3 class="set" style="font-size:1.25rem">其他研究方向专题（陆续推出）</h3></div>
    <div class="odir-grid">
      ${[{i:'🔬',n:'运动人体科学'},{i:'🏥',n:'运动康复学'},{i:'🏋️',n:'运动训练学'},{i:'🏫',n:'体育教育学',a:true},{i:'📊',n:'体育管理学'},{i:'🌐',n:'体育人文社会学'}].map(d=>d.a?`<div class="odir-card" style="opacity:1;cursor:pointer;border-color:rgba(30,53,80,.25)" onclick="setPESF('all');setInstView('pe')" onmouseover="this.style.borderColor='rgba(30,53,80,.5)'" onmouseout="this.style.borderColor='rgba(30,53,80,.25)'"><div class="odir-ico">${d.i}</div><div class="odir-name">${d.n}</div><span class="odir-soon" style="background:rgba(30,53,80,.1);border-color:rgba(30,53,80,.3);color:#3D5A80">✅ 已上线 · 点击进入 →</span></div>`:`<div class="odir-card"><div class="odir-ico">${d.i}</div><div class="odir-name">${d.n}</div><span class="odir-soon">专题建设中…</span></div>`).join('')}
    </div>
  </div>`;
}
function setPSF(sf){
  psychSF=sf;
  renderPsychDir();
}

/* ═══ PE DIRECTION VIEW ═══ */
let peSF='all';
const PE_SF_LABELS={
  all:'全部',
  policy:'📋 学校体育政策',
  curric:'📚 课程与教学论',
  teach:'🎓 体育教师教育',
  fit:'💪 体质健康促进',
  std:'📊 学科标准研制',
  icl:'🌐 国际比较',
};
const PE_SF_MAP={
  policy:['policy','政策','改革','制度','法规','治理','顶层'],
  curric:['curric','课程','课标','教学','素养','一体化','教材'],
  teach:['teach','教师','师范','师资','培养','教学','名师'],
  fit:['fit','体质','健康','促进','测评','干预','身体活动','体力活动'],
  std:['std','标准','评价','测量','评估','监测'],
  icl:['icl','比较','国际','跨文化','境外'],
};
function matchPESF(s,sf){
  if(sf==='all')return true;
  const kws=PE_SF_MAP[sf]||[];
  const hay=[s.r,...(s.pe_sf||[]),...s.hats,...s.hon].join(' ');
  return kws.some(k=>hay.includes(k));
}

function buildPECard(s){
  const peTags=(s.pe_sf||[]).map(k=>{
    const cls=k==='policy'?'pe-t-policy':k==='curric'?'pe-t-curric':k==='teach'?'pe-t-teach':k==='fit'?'pe-t-fit':k==='std'?'pe-t-std':k==='icl'?'pe-t-icl':k==='sport'?'pe-t-sport':'pe-t-eval';
    const label=k==='policy'?'📋 政策':k==='curric'?'📚 课程与教学':k==='teach'?'🎓 教师教育':k==='fit'?'💪 体质健康':k==='std'?'📊 标准研制':k==='icl'?'🌐 比较研究':k==='sport'?'🏃 运动训练':'🔍 其他';
    return`<span class="pe-tag ${cls}">${label}</span>`;
  }).join('');
  const hatTags=(s.hats||[]).slice(0,2).map(function(h){var l=String(hS(h)||'').trim();return l?'<span class="pe-tag pe-t-hat">'+esc(l)+'</span>':'';}).join('');
  const tierIcon=s.pe_tier==='found'?'🏛':s.pe_tier==='young'?'🌱':'⭐';
  const topHon=s.hon[0]?`<div style="font-size:.71rem;color:#3D5A80;opacity:.85;font-style:italic;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">⭐ ${s.hon[0].length>38?s.hon[0].slice(0,38)+'…':s.hon[0]}</div>`:'';
  const roleLabel=s.role?String(RL[s.role]||'').trim():'';
  const rb=roleLabel?`<div class="${RC[s.role]||''} rbadge" style="margin-bottom:4px">◈ ${esc(roleLabel)}</div>`:'';
  return`<div class="pcard" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="border-color:rgba(30,53,80,.12)" onmouseover="this.style.borderColor='rgba(30,53,80,.3)'" onmouseout="this.style.borderColor='rgba(30,53,80,.12)'"> 
    <div class="pcard-top">
      <div class="pav" style="background:rgba(30,53,80,.12);color:#3D5A80;border-color:rgba(30,53,80,.25)">${s.i}</div>
      <div style="flex:1;min-width:0">${rb}
        <div class="pname">${tierIcon} ${s.n}</div>
        <div class="pen">${s.e}</div>
        ${(function(){var pinLine=[orgTrunc(s), String(s.dept||'').trim()?esc(s.dept):''].filter(Boolean).join(' · ');return pinLine?'<div class="pins">🏛 '+pinLine+'</div>':'';})()}
      </div>
    </div>
    <div class="pcard-body">
      <div class="ptags">${peTags}${hatTags}</div>
      <div class="pres">📌 ${s.r}</div>
      ${topHon}
    </div>
    <div class="pcard-foot">
      <span class="ptitle-badge">${esc(s.title.split('、')[0])}</span>
      ${s.url&&/^https?:\/\//i.test(s.url)?`<a href="${esc(s.url)}" target="_blank" rel="noopener" style="font-size:.7rem;font-weight:600;color:#3D5A80;padding:3px 9px;border:1px solid rgba(30,53,80,.22);border-radius:4px;transition:var(--tr)" onclick="event.stopPropagation()">${scholarLinkLabel(s)} ↗</a>`:''}
    </div>
  </div>`;
}

function renderPEDir(){
  const allPE=S.filter(s=>s.disc==='pe'||s.pe_tier);
  const found=allPE.filter(s=>s.pe_tier==='found');
  const lead=allPE.filter(s=>s.pe_tier==='lead');
  const young=allPE.filter(s=>s.pe_tier==='young');
  const total=allPE.length;
  const insts=new Set(allPE.map(s=>s.institution)).size;
  const policy=allPE.filter(s=>(s.pe_sf||[]).includes('policy')).length;

  const sfBar=Object.entries(PE_SF_LABELS).map(([k,v])=>`<button class="psych-sf" style="${peSF===k?'border-color:#3D5A80;color:#3D5A80;background:rgba(30,53,80,.07)':''}" onclick="setPESF('${k}')">${v}</button>`).join('');
  const buildCards=(arr)=>arr.filter(s=>matchPESF(s,peSF)).map(buildPECard).join('');
  const fCount=(arr)=>arr.filter(s=>matchPESF(s,peSF)).length;

  // Timeline data for PE
  const TL=[
    {year:'1904',t:'中国近代体育课程萌芽',d:'清末新政颁布《奏定学堂章程》，体操列入学堂必修，开近代学校体育先声。'},
    {year:'1952',t:'新中国学校体育制度确立',d:'教育部颁布《学校体育工作暂行规定》，以"劳卫制"为核心的体育课程体系正式建立。'},
    {year:'1979',t:'体育学独立学科地位确立',d:'中国体育科学学会成立，体育教育学作为独立学科领域正式进入学术研究视野。'},
    {year:'1992',t:'《学校体育工作条例》颁布',d:'国务院颁布首部专门规范学校体育的行政法规，明确体育课时、师资与场地配置标准。'},
    {year:'2001',t:'新体育与健康课程标准发布',d:'教育部发布《体育（体育与健康）课程标准》，季浏主导研制，确立"健康第一"理念，开启新课改时代。'},
    {year:'2007',t:'"阳光体育运动"全面启动',d:'教育部、国家体育总局等联合部署阳光体育，确立每天锻炼一小时目标，推动课外体育活动制度化。'},
    {year:'2012',t:'教育部出台《体育艺术2+1》方案',d:'面向全国中小学推广体育艺术"2+1项目"，要求学生掌握2项运动技能，强化体育教育功能化。'},
    {year:'2020',t:'深化体教融合改革',d:'国家体育总局与教育部联合发布《关于深化体教融合促进青少年健康发展意见》，标志着体教融合进入政策实施新阶段。'},
    {year:'2022',t:'新课标"核心素养"框架落地',d:'修订版《体育与健康课程标准》以运动能力、健康行为、体育品德三维核心素养为框架，于素梅等参与研制。'},
    {year:'2024',t:'"体育强国"目标年中间节点评估',d:'全国学生体质健康监测体系持续优化，体育教育学博士授权点扩展至20余所高校，学科体系日臻完善。'},
  ];

  document.getElementById('instpe').innerHTML=`
  <div class="dir-hero" style="background:linear-gradient(135deg,rgba(30,53,80,.07),rgba(10,27,49,.04));border-color:rgba(30,53,80,.18)">
    <div class="dir-hero-content">
      <div class="dir-eyebrow" style="background:rgba(30,53,80,.1);border-color:rgba(30,53,80,.22);color:#3D5A80"><span class="dir-dot" style="background:#3D5A80"></span>研究方向专栏 · 体育教育学 · PHYSICAL EDUCATION</div>
      <h2 class="dir-title">🏫 中国<span style="background:var(--gpe);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">体育教育学</span>学科人才图谱</h2>
      <p class="dir-desc">系统梳理中国体育教育学科奠基人、领军学者与青年新生力量，覆盖课程标准研制、学校体育政策、体质健康促进、体育教师教育等核心方向</p>
      <div class="dir-stats">
        <div class="dir-stat"><div class="dir-sn" style="background:var(--gpe);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">${total}</div><div class="dir-sl">收录学者</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn" style="background:var(--gpe);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">${found.length}</div><div class="dir-sl">领军奠基</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn" style="background:var(--gpe);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">${policy}</div><div class="dir-sl">政策研究</div></div>
        <div class="dir-sdiv"></div>
        <div class="dir-stat"><div class="dir-sn" style="background:var(--gpe);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">${insts}</div><div class="dir-sl">覆盖机构</div></div>
      </div>
    </div>
  </div>
  <div class="psych-sfbar">${sfBar}</div>
  <div class="tier-sec">
    <div class="tier-hd">
      <span class="tier-badge" style="background:rgba(184,151,90,.1);color:var(--gold);border:1px solid rgba(184,151,90,.28)">🏛 奠基领军 · 课标研制 / 政策主导 / 学科开创</span>
      <div class="tier-line"></div>
      <span class="tier-cnt">${fCount(found)} 人</span>
    </div>
    <div class="pcg">${buildCards(found)}</div>
  </div>
  <div class="tier-sec">
    <div class="tier-hd">
      <span class="tier-badge" style="background:rgba(30,53,80,.1);color:#3D5A80;border:1px solid rgba(30,53,80,.28)">⭐ 学科带头人 · 各院校领军 / 课程改革核心</span>
      <div class="tier-line"></div>
      <span class="tier-cnt">${fCount(lead)} 人</span>
    </div>
    <div class="pcg">${buildCards(lead)}</div>
  </div>
  <div class="tier-sec">
    <div class="tier-hd">
      <span class="tier-badge" style="background:rgba(63,107,84,.1);color:var(--em);border:1px solid rgba(63,107,84,.28)">🌱 青年骨干 · 新世纪优秀人才 / 青年长江 / 新兴方向</span>
      <div class="tier-line"></div>
      <span class="tier-cnt">${fCount(young)} 人</span>
    </div>
    <div class="pcg">${buildCards(young)}</div>
  </div>

  <div style="margin-top:50px;padding-top:36px;border-top:1px solid var(--bdr)">
    <div style="margin-bottom:28px">
      <div class="sey" style="color:#3D5A80">DEVELOPMENT TIMELINE</div>
      <h3 class="set" style="font-size:1.2rem">中国学校体育与体育教育学发展脉络</h3>
    </div>
    <div class="timeline">
      ${TL.map(t=>`<div class="tl-item">
        <div class="tl-dot" style="background:var(--gpe);box-shadow:0 0 10px rgba(30,53,80,.4)"></div>
        <div class="tl-year" style="color:#3D5A80">${t.year}</div>
        <div class="tl-title">${t.t}</div>
        <div class="tl-desc">${t.d}</div>
      </div>`).join('')}
    </div>
  </div>

  <div style="margin-top:50px;padding-top:36px;border-top:1px solid var(--bdr)">
    <div style="margin-bottom:20px"><div class="sey" style="color:#3D5A80">OTHER DIRECTIONS · COMING SOON</div><h3 class="set" style="font-size:1.25rem">其他研究方向专栏（陆续推出）</h3></div>
    <div class="odir-grid">
      ${[{i:'🧠',n:'运动心理学'},{i:'🔬',n:'运动人体科学'},{i:'🏥',n:'运动康复学'},{i:'🏋️',n:'运动训练学'},{i:'📊',n:'体育管理学'},{i:'🌐',n:'体育人文社会学'}].map(d=>`<div class="odir-card"><div class="odir-ico">${d.i}</div><div class="odir-name">${d.n}</div><span class="odir-soon">专栏建设中…</span></div>`).join('')}
    </div>
  </div>`;
}
function setPESF(sf){
  peSF=sf;
  renderPEDir();
}

/* ═══ CLASSIFY VIEW ═══ */
let classifyDim = 'disc'; // current dimension

function renderClassify(){
  const el = document.getElementById('classify-content');
  if(!el) return;
  function classifyLine(s){
    return [s.s||s.institution, s.title||s.dL].map(function(v){return String(v||'').trim();}).filter(Boolean).join(' · ');
  }

  const DISC_META = {
    psych:{icon:'🧠',label:'运动心理学',color:'#1E3550'},sci:{icon:'🔬',label:'运动人体科学',color:'#1E3550'},
    hu:{icon:'🌐',label:'体育人文社会学',color:'#1E3550'},train:{icon:'🏋️',label:'运动训练学',color:'#1E3550'},
    trad:{icon:'🥋',label:'民族传统体育学',color:'#1E3550'},mgmt:{icon:'📊',label:'体育管理学',color:'#1E3550'},
    rehab:{icon:'🏥',label:'运动康复学',color:'#1E3550'},pe:{icon:'🏫',label:'体育教育学',color:'#1E3550'},
    eng:{icon:'🔧',label:'体育工程学',color:'#1E3550'},
    pet:{icon:'🎯',label:'体育教育训练学',color:'#1E3550'},law:{icon:'⚖️',label:'体育法',color:'#1E3550'}
  };
  const CAT_META = {
    sports:{icon:'🏅',label:'体育类专门院校',color:'#B8975A'},normal:{icon:'🏛',label:'师范类院校',color:'#3D5A80'},
    comprehensive:{icon:'🎓',label:'综合性大学',color:'#3F6B54'},medical:{icon:'🏥',label:'医学机构',color:'#A66030'},
    gov:{icon:'🏢',label:'国家机构/政府',color:'#1E3550'}
  };
  const ROLE_META = {
    dean:{icon:'🎯',label:'院长',color:'#A23B4E'},vdean:{icon:'📋',label:'副院长',color:'#A66030'},
    vp:{icon:'👑',label:'校/副校长',color:'#1E3550'},lead:{icon:'⭐',label:'学者/带头人',color:'#3F6B54'},
    former:{icon:'🏆',label:'前任/荣退',color:'#1E3550'}
  };

  // Dimension tabs
  const dims = [
    {k:'disc',label:'按学科'},
    {k:'cat',label:'按机构类型'},
    {k:'role',label:'按职务'},
    {k:'hat',label:'按人才计划'},
    {k:'gender',label:'按性别'},
    {k:'inst',label:'按院校体量'},
  ];
  const dimBar = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:32px">
    ${dims.map(d=>`<button onclick="classifyDim='${d.k}';renderClassify()" style="padding:8px 18px;border-radius:8px;border:1px solid ${classifyDim===d.k?'var(--ac)':'var(--bdr)'};background:${classifyDim===d.k?'rgba(var(--ac-rgb),.1)':'transparent'};color:${classifyDim===d.k?'var(--ac)':'var(--mu)'};font-weight:${classifyDim===d.k?700:400};cursor:pointer;font-family:inherit;font-size:.84rem;transition:var(--tr)">${d.label}</button>`).join('')}
  </div>`;

  let body = '';

  if(classifyDim==='disc'){
    const groups = {};
    Object.keys(DISC_META).forEach(d=>{ groups[d]=S.filter(s=>s.disc===d); });
    const total=S.length;
    body = `
    <div style="margin-bottom:28px">
      <div style="font-size:.75rem;color:var(--mu);font-family:'DM Mono',monospace;margin-bottom:6px">TOTAL · ${total} 人 · 9 个学科方向</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px">
        ${Object.entries(groups).map(([d,arr])=>`<button onclick="goDsc('${d}')" style="padding:6px 14px;border-radius:6px;background:${DISC_META[d].color}18;border:1px solid ${DISC_META[d].color}35;color:${DISC_META[d].color};font-size:.78rem;font-weight:600;cursor:pointer;font-family:inherit">${DISC_META[d].icon} ${DISC_META[d].label} <span style="opacity:.7">${arr.length}</span></button>`).join('')}
      </div>
    </div>
    ${Object.entries(groups).map(([d,arr])=>{
      const m=DISC_META[d];
      const topScholar = arr.filter(s=>s.hats&&s.hats.length>0).sort((a,b)=>b.hats.length-a.hats.length).slice(0,5);
      return `<div style="margin-bottom:40px;padding:24px;background:var(--sur);border:1px solid var(--bdr);border-radius:var(--r14);border-left:4px solid ${m.color}">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <span style="font-size:1.6rem">${m.icon}</span>
          <div>
            <div style="font-family:'Noto Serif SC','Source Han Serif SC','Songti SC','SimSun',Georgia,serif;font-weight:700;font-size:1.1rem;color:${m.color}">${m.label}</div>
            <div style="font-size:.75rem;color:var(--mu);font-family:'DM Mono',monospace">${arr.length} 人 · ${new Set(arr.map(s=>s.institution)).size} 所机构</div>
          </div>
          <button onclick="goDsc('${d}')" style="margin-left:auto;padding:5px 14px;border-radius:6px;border:1px solid ${m.color}40;color:${m.color};background:${m.color}10;font-size:.75rem;font-weight:600;cursor:pointer;font-family:inherit">查看全部 →</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${arr.map(s=>`<span class="cls-schol-link" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="padding:3px 10px;border-radius:4px;background:${m.color}0d;border:1px solid ${m.color}25;color:var(--tx);font-size:.77rem;cursor:pointer;transition:var(--tr)" onmouseover="this.style.background='${m.color}22'" onmouseout="this.style.background='${m.color}0d'">${s.n}${s.hats&&s.hats.length?'<sup style="color:'+m.color+';font-size:.6rem">★</sup>':''}</span>`).join('')}
        </div>
      </div>`;
    }).join('')}`;
  }

  else if(classifyDim==='cat'){
    const groups = {};
    Object.keys(CAT_META).forEach(c=>{ groups[c]=S.filter(s=>s.cat===c); });
    body = Object.entries(groups).map(([c,arr])=>{
      const m=CAT_META[c];
      const instMap = {};
      arr.forEach(s=>instMap[s.s]=(instMap[s.s]||[]).concat(s));
      return `<div style="margin-bottom:36px;padding:22px;background:var(--sur);border:1px solid var(--bdr);border-radius:var(--r14)">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
          <span style="font-size:1.4rem">${m.icon}</span>
          <div style="font-family:'Noto Serif SC','Source Han Serif SC','Songti SC','SimSun',Georgia,serif;font-weight:700;font-size:1rem;color:${m.color}">${m.label}</div>
          <span style="margin-left:8px;font-size:.75rem;color:var(--mu);font-family:'DM Mono',monospace">${arr.length}人 · ${Object.keys(instMap).length}所</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px">
          ${Object.entries(instMap).sort((a,b)=>b[1].length-a[1].length).map(([inst,sList])=>`
          <div style="padding:12px 16px;background:${m.color}08;border:1px solid ${m.color}20;border-radius:8px">
            <div style="font-weight:600;font-size:.82rem;margin-bottom:6px;color:var(--tx)">${inst} <span style="color:${m.color};font-family:'DM Mono',monospace;font-size:.7rem">${sList.length}人</span></div>
            <div style="display:flex;flex-wrap:wrap;gap:4px">${sList.map(s=>`<span class="cls-schol-link" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="padding:1px 6px;border-radius:3px;background:var(--bg);border:1px solid var(--bdr);font-size:.7rem;cursor:pointer;color:var(--mu)">${s.n}</span>`).join('')}</div>
          </div>`).join('')}
        </div>
      </div>`;
    }).join('');
  }

  else if(classifyDim==='role'){
    const groups = {};
    Object.keys(ROLE_META).forEach(r=>{ groups[r]=S.filter(s=>s.role===r); });
    body = Object.entries(groups).map(([r,arr])=>{
      const m=ROLE_META[r];
      if(!arr.length) return '';
      return `<div style="margin-bottom:36px;padding:22px;background:var(--sur);border:1px solid var(--bdr);border-radius:var(--r14);border-top:3px solid ${m.color}">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:18px">
          <span style="font-size:1.3rem">${m.icon}</span>
          <div style="font-family:'Noto Serif SC','Source Han Serif SC','Songti SC','SimSun',Georgia,serif;font-weight:700;font-size:1rem;color:${m.color}">${m.label}</div>
          <span style="font-size:.75rem;color:var(--mu);font-family:'DM Mono',monospace;margin-left:6px">${arr.length}人</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">
          ${arr.map(s=>`<div class="cls-schol-link" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="padding:10px 12px;background:${m.color}08;border:1px solid ${m.color}20;border-radius:6px;cursor:pointer;transition:var(--tr)" onmouseover="this.style.background='${m.color}18'" onmouseout="this.style.background='${m.color}08'">
            <div style="font-weight:600;font-size:.82rem;margin-bottom:2px">${s.n}</div>
            ${classifyLine(s)?'<div style="font-size:.7rem;color:var(--mu)">'+classifyLine(s)+'</div>':''}
          </div>`).join('')}
        </div>
      </div>`;
    }).join('');
  }

  else if(classifyDim==='hat'){
    const hatGroups = [
      {key:'长江',label:'🌊 长江学者（含青年长江）',color:'#3D5A80'},
      {key:'万人计划',label:'💎 万人计划教学名师',color:'#1E3550'},
      {key:'杰出青年',label:'🔬 国家杰出青年科学基金',color:'#83662A'},
      {key:'国务院特殊津贴',label:'📜 国务院政府特殊津贴',color:'#B8975A'},
      {key:'百千万人才',label:'🌟 百千万人才工程国家级',color:'#3F6B54'},
      {key:'百人计划',label:'🏅 国家体育总局百人计划',color:'#A66030'},
      {key:'国家社科基金重大',label:'🏆 国家社科重大首席（标签）',color:'#A23B4E'},
      {key:'爱思唯尔',label:'⭐ 爱思唯尔高被引学者',color:'#A23B4E'},
      {key:'泰山学者',label:'⛰️ 泰山学者特聘',color:'#3F6B54'},
      {key:'珠江学者',label:'🌊 珠江学者特聘',color:'#83662A'},
      {key:'东方学者',label:'🌅 东方学者特聘',color:'#A23B4E'},
      {key:'全球前2%',label:'🌏 全球前2%顶尖科学家',color:'#1E3550'},
    ];
    // No-hat scholars
    const noHat = S.filter(s=>!s.hats||s.hats.length===0);
    body = hatGroups.map(({key,label,color})=>{
      const arr = S.filter(s=>s.hats&&s.hats.some(h=>h.includes(key)));
      if(!arr.length) return '';
      return `<div style="margin-bottom:28px;padding:20px;background:var(--sur);border:1px solid var(--bdr);border-radius:var(--r14)">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <div style="font-weight:700;font-size:.92rem;color:${color}">${label}</div>
          <span style="font-size:.72rem;font-family:'DM Mono',monospace;color:var(--mu)">${arr.length}人</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${arr.map(s=>`<span class="cls-schol-link" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="padding:4px 10px;border-radius:5px;background:${color}12;border:1px solid ${color}30;font-size:.78rem;cursor:pointer;color:var(--tx);transition:var(--tr)" onmouseover="this.style.borderColor='${color}'" onmouseout="this.style.borderColor='${color}30'">${s.n}<span style="font-size:.65rem;color:${color};margin-left:3px" class="cssd-org-trunc" title="${esc(orgFull(s))}">${esc(orgFull(s))}</span></span>`).join('')}
        </div>
      </div>`;
    }).join('')
    + `<div style="padding:20px;background:var(--sur);border:1px solid var(--bdr);border-radius:var(--r14);opacity:.7">
      <div style="font-weight:600;margin-bottom:12px;color:var(--mu)">📋 暂无帽子标注（${noHat.length}人）</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px">${noHat.map(s=>`<span class="cls-schol-link" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="padding:2px 8px;border-radius:4px;background:var(--bdr2,#222);font-size:.72rem;cursor:pointer;color:var(--mu)">${s.n}</span>`).join('')}</div>
    </div>`;
  }

  else if(classifyDim==='gender'){
    const male = S.filter(s=>s.g==='male');
    const female = S.filter(s=>s.g==='female');
    const total=S.length;
    const pct = (n=>Math.round(n/total*100));
    body = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:32px">
      <div style="padding:24px;background:rgba(30,53,80,.06);border:1px solid rgba(30,53,80,.18);border-radius:var(--r14);text-align:center">
        <div style="font-size:2.5rem;margin-bottom:6px">👨‍🏫</div>
        <div style="font-size:2rem;font-weight:700;color:#3D5A80;font-family:'DM Mono',monospace">${male.length}</div>
        <div style="font-size:.85rem;color:var(--mu)">男性学者</div>
        <div style="font-size:.75rem;color:#3D5A80;margin-top:4px">${pct(male.length)}%</div>
      </div>
      <div style="padding:24px;background:rgba(162,59,78,.06);border:1px solid rgba(162,59,78,.18);border-radius:var(--r14);text-align:center">
        <div style="font-size:2.5rem;margin-bottom:6px">👩‍🏫</div>
        <div style="font-size:2rem;font-weight:700;color:#A23B4E;font-family:'DM Mono',monospace">${female.length}</div>
        <div style="font-size:.85rem;color:var(--mu)">女性学者</div>
        <div style="font-size:.75rem;color:#A23B4E;margin-top:4px">${pct(female.length)}%</div>
      </div>
    </div>
    <div style="margin-bottom:28px;padding:20px;background:var(--sur);border:1px solid var(--bdr);border-radius:var(--r14)">
      <div style="font-weight:700;margin-bottom:14px;color:#A23B4E">👩‍🏫 女性学者（${female.length}人）</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">
        ${female.map(s=>`<div class="cls-schol-link" data-id="${s.id}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="padding:9px 12px;background:rgba(162,59,78,.05);border:1px solid rgba(162,59,78,.15);border-radius:6px;cursor:pointer;transition:var(--tr)" onmouseover="this.style.background='rgba(162,59,78,.1)'" onmouseout="this.style.background='rgba(162,59,78,.05)'">
          <div style="font-weight:600;font-size:.82rem">${s.n}</div>
          ${classifyLine(s)?'<div style="font-size:.68rem;color:var(--mu);margin-top:2px">'+classifyLine(s)+'</div>':''}
        </div>`).join('')}
      </div>
    </div>`;
  }

  else if(classifyDim==='inst'){
    const instMap = {};
    S.forEach(s=>{ instMap[s.institution]=instMap[s.institution]||{s:s.s,cat:s.cat,scholars:[]}; instMap[s.institution].scholars.push(s); });
    const sorted = Object.entries(instMap).sort((a,b)=>b[1].scholars.length-a[1].scholars.length);
    const CAT_COLOR={sports:'#B8975A',normal:'#3D5A80',comprehensive:'#3F6B54',medical:'#A66030',gov:'#1E3550'};
    body = `<div style="margin-bottom:16px;font-size:.8rem;color:var(--mu)">共 ${sorted.length} 所机构 · 按收录学者数量排序</div>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${sorted.map(([inst,{s,cat,scholars}],idx)=>{
        const color = CAT_COLOR[cat]||'#888';
        const bar = Math.round(scholars.length/sorted[0][1].scholars.length*100);
        return `<div style="padding:14px 18px;background:var(--sur);border:1px solid var(--bdr);border-radius:10px;display:flex;align-items:center;gap:16px">
          <div style="font-size:.72rem;color:var(--mu);font-family:'DM Mono',monospace;width:24px;text-align:right">${idx+1}</div>
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px">
              <span style="font-weight:700;font-size:.88rem">${inst}</span>
              <span style="font-size:.65rem;padding:1px 6px;border-radius:3px;background:${color}18;color:${color}">${CAT_META[cat]?CAT_META[cat].label:cat}</span>
            </div>
            <div style="height:4px;background:var(--bdr);border-radius:2px;overflow:hidden">
              <div style="height:100%;width:${bar}%;background:${color};border-radius:2px;transition:.5s"></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">
              ${scholars.slice(0,10).map(sc=>`<span class="cls-schol-link" data-id="${sc.id}" tabindex="0" role="button" aria-label="${esc(sc.n)}，查看学者详情" onclick="openCardById(this.dataset.id)" style="font-size:.68rem;padding:1px 6px;border-radius:3px;background:${color}10;border:1px solid ${color}25;color:var(--mu);cursor:pointer">${sc.n}</span>`).join('')}
              ${scholars.length>10?`<span style="font-size:.68rem;color:var(--mu)">+${scholars.length-10}人</span>`:''}
            </div>
          </div>
          <div style="font-size:1.2rem;font-weight:700;color:${color};font-family:'DM Mono',monospace;white-space:nowrap">${scholars.length}<span style="font-size:.65rem;font-weight:400">人</span></div>
        </div>`;
      }).join('')}
    </div>`;
  }

  el.innerHTML = `
  <div style="margin-bottom:28px">
    <h2 style="font-family:'Noto Serif SC','Source Han Serif SC','Songti SC','SimSun',Georgia,serif;font-size:1.4rem;margin-bottom:8px">学者分类总览 <span style="font-size:.8rem;color:var(--mu);font-weight:400;font-family:'DM Mono',monospace">${S.length}人 · ${new Set(S.map(s=>s.institution)).size}机构</span></h2>
    ${dimBar}
  </div>
  ${body}`;
}

/* 共享：hon 是否为散文片段（含 ，。；,; 或超过 20 字）→ 不做标签；卡片与详情弹窗共用 */
function honIsProse(h){h=String(h||'');return /[，。；,;]/.test(h)||h.length>20;}
window.honIsProse=honIsProse;
/* 数据驱动头衔小标：scholar.rankTag（字符串或数组） */
function rankTagH(s){var t=s&&s.rankTag;if(!t)return '';return (Array.isArray(t)?t:[t]).map(function(x){x=String(x||'').trim();return x?'<span class="sp-honor sp-rank-tag">'+esc(x)+'</span>':'';}).join('');}
/* 卡片职称：有 rankTag 时去掉重复头衔（数据 title 保持完整） */
function cardTitleS(s){var t=String(s.title||'');var r=s.rankTag;if(!r)return t.split('\u3001')[0];(Array.isArray(r)?r:[r]).forEach(function(x){t=t.split('\u3001').filter(function(p){return p&&p!==x;}).join('\u3001');});return t||String(s.title||'').split('\u3001')[0];}
/* ═══ MODAL ═══ */
var _card_opener = null;
var _card_opener_id = null;

function openMod(s){
  var _ae = document.activeElement;
  _card_opener = (_ae && _ae.closest && _ae.closest('.sc2,[data-id]')) || null;
  _card_opener_id = (s && s.id != null) ? String(s.id) : null;
  const hH=(s.hats||[]).map(function(h){var l=String(hS(h)||'').trim();return l?'<span class="tag t-hat">'+esc(l)+'</span>':'';}).join('');
  const plainHon=(s.hon||[]).filter(function(h){return !dictRoleLabel(h)&&String(h||'').trim();});
  const oH=plainHon.map(function(h){return '<span class="tag t-honor" style="font-size:.7rem">'+esc(String(h).trim())+'</span>';}).join('');
  const srcH=(s.imp&&s.hats.length===0)?`<span class="tag t-src" style="font-size:.7rem" title="该条目由院校官网批量采集，暂未核验人才称号">📥 官网采集</span>`:'';
  const roleH=sourceRoleTags(s);
  const rb=showRoleBadge(s)?`<div class="${RC[s.role]||''} rbadge" style="display:inline-flex;margin-bottom:8px">◈ ${esc(RL[s.role]||'')}</div><br>`:'';
  const place=cardPlaceLine(s);
  const meta=place?esc(place):((s.institution||s.dept)?('🏛 '+esc(s.institution)+(s.dept?(' · '+esc(s.dept)):'')):(s.sourceName?esc(s.sourceName):''));
  const srcLabel=s.sourceName||((s.institution||'')+'官方网站');
  const srcHtml=s.sourceUrl?'<a href="'+esc(s.sourceUrl)+'" target="_blank" rel="noopener">'+esc(srcLabel)+'</a>':esc(srcLabel);
  document.getElementById('mtp').innerHTML=`
    <div class="mal" style="background:${s.c}22;color:${s.c}">${s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i}</div>
    <div style="flex:1">
      ${rb}
      <div style="font-family:'Noto Serif SC','Source Han Serif SC','Songti SC','SimSun',Georgia,serif;font-size:1.38rem;font-weight:700;margin-bottom:2px">${s.url?`<a href="${s.url}" target="_blank" rel="noopener" class="sn-link" style="text-decoration:none;" title="打开${scholarLinkLabel(s)}">${s.n} ↗</a>`:s.n}</div>
      ${s.rankTag?`<div class="sp-rank-row" style="margin:2px 0 6px">${rankTagH(s)}</div>`:''}
      ${s.e?`<div style="font-size:.75rem;color:var(--mu);margin-bottom:6px;font-family:'DM Mono',monospace">${esc(s.e)}</div>`:''}
      ${meta?`<div style="font-size:.8rem;color:var(--mu);margin-bottom:9px">${meta}</div>`:''}
      ${s.nameNote?`<div style="font-size:.72rem;color:#5B6575;margin-bottom:8px">${esc(s.nameNote)}</div>`:''}
      <div style="display:flex;flex-wrap:wrap;gap:5px">${s.dL?`<span class="sp-card-disc">${esc(s.dL)}</span>`:''}${hH}${oH}${roleH}${srcH}</div>
    
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
        ${s.institution?`<button onclick="inst='${s.institution}';q='';closeMod();go('scholars');setTimeout(renderSc,100);" style="flex:1;min-width:140px;padding:8px 12px;border-radius:8px;border:1px solid var(--accent);color:var(--accent);background:rgba(184,151,90,.06);cursor:pointer;font-size:.78rem;font-family:inherit;transition:all .15s;">🏛 ${s.s||s.institution} 全部学者 (${S.filter(function(x){return x.institution===s.institution;}).length}人)</button>`:''}
        ${s.url?'<a href="'+s.url+'" target="_blank" rel="noopener" style="flex:1;min-width:140px;padding:8px 12px;border-radius:8px;border:1px solid var(--border);color:var(--text-secondary);background:transparent;cursor:pointer;font-size:.78rem;font-family:inherit;text-decoration:none;text-align:center;display:flex;align-items:center;justify-content:center;">🔗 '+scholarLinkLabel(s)+'</a>':''}
      </div></div>`;
  document.getElementById('mb').innerHTML=`
    <div class="ml">职称 / Title</div><div class="mv">${esc(s.title||'—')}</div>
    <div class="ml">主要研究方向</div><div class="mv">${esc(s.r||'—')}</div>
    ${s.hats.length?`<div class="ml">人才项目称号</div><div class="mv">${esc(s.hats.join(' · '))}</div>`:''}
    ${plainHon.length?`<div class="ml">学术荣誉与兼职</div><div class="mv">${esc(plainHon.join(' · '))}</div>`:''}
    ${sourceRoleList(s).length?`<div class="ml">来源角色</div><div class="mv">${sourceRoleTags(s)}</div>`:''}
    <div class="ml">官方链接</div>
    ${s.url&&/^https?:\/\//i.test(s.url)?`<a href="${esc(s.url)}" target="_blank" rel="noopener" class="mlb">🎓 查看${scholarLinkLabel(s)} ↗</a>`:`<span class="mlb" style="opacity:.4;cursor:default;pointer-events:none;">🔗 暂无可用官方链接</span>`}
    ${s.institution&&/^https?:\/\//i.test(getInstUrl(s.institution,s))?`<a href="${esc(getInstUrl(s.institution,s))}" target="_blank" rel="noopener" class="mib">🏛 访问 ${esc(s.institution)} 官网</a>`:''}
    <div class="mn">ℹ️ 数据来源：${srcHtml} · 仅供学术参考 · <button onclick="openClaimModal(${s.id})" style="background:none;border:none;color:#1E3550;font-size:.7rem;cursor:pointer;font-family:inherit;padding:0;text-decoration:underline;">信息有误？点此认领/纠错 ✏️</button></div>
  `;
  // ── 认领提示条 ──
  var _nb=document.getElementById('claim-notice-bar');
  if(_nb){
    window._claimNoticeId=s.id;
    _nb.className='show';
    _nb.innerHTML='<span class="cni-icon">📋</span>'
      +'<span class="cni-text">平台已基于<b>公开学术信息</b>录入此档案 · 如您是 <b>'+s.n+'</b> 本人，可认领主页、更正或申请删除</span>'
      +'<span class="cni-arrow">认领主页 →</span>';
  }
  document.getElementById('ov').classList.add('on');
  document.body.style.overflow='hidden';
}
function handleOv(e){if(e.target===document.getElementById('ov'))closeMod();}
function closeMod(){
  var ov=document.getElementById('ov');
  ov.classList.remove('on');
  ov.style.display='';
  document.body.style.overflow='';
  var _nb=document.getElementById('claim-notice-bar');
  if(_nb){_nb.className='';_nb.innerHTML='';}
  window._claimNoticeId=null;
  var t=_card_opener && _card_opener.isConnected ? _card_opener : null;
  if(!t && _card_opener_id){ t=document.getElementById('scholar-'+_card_opener_id)||document.querySelector('#scgrid tr[data-id="'+_card_opener_id+'"]'); }
  _card_opener=null; _card_opener_id=null;
  if(t && typeof t.focus==='function'){ try{ t.focus({preventScroll:true}); }catch(e){ t.focus(); } }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMod();});
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ')return;
  var el=e.target.closest('.l3-scholar-chip[data-id], .mc-scholar-chip[data-id], .cls-schol-link[data-id], .pcard[data-id], .l3-hat-card[data-id], .sci-scard[data-id], .dlab-scard[data-id], .kp-chip[data-id]');
  if(!el)return;
  if(e.target.closest('button,a'))return;
  e.preventDefault();
  openCardById(el.dataset.id);
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ')return;
  if(e.target.closest('button,a,input,select,textarea,summary'))return;
  var el=e.target.closest('[data-inst],[data-n],[data-g],[data-region],[data-code],[data-disc],[data-name]');
  if(!el)return;
  e.preventDefault();
  if(el.dataset.name!==undefined) openScholarByName(el.dataset.name, el.dataset.inst);
  else if(el.dataset.inst!==undefined) filterToInst(el.dataset.inst);
  else if(el.dataset.n!==undefined) filterToInst(el.dataset.n);
  else if(el.dataset.g!==undefined) navGoGradDisc(el.dataset.g);
  else if(el.dataset.region!==undefined) mapClickRegion(el.dataset.region);
  else if(el.dataset.code!==undefined) mcClickCard(el);
  else if(el.dataset.disc!==undefined) mcJumpDisc(el.dataset.disc);
});
window.addEventListener('scroll',()=>{const n=document.getElementById('navEl');if(n)n.classList.toggle('sc',scrollY>20);},{passive:true});

/* ═══════════════ 长江学者 renderYangtze ═══════════════ */
const CJ={
  tenured:[
    {n:'季浏',year:2011,inst:'华东师范大学',disc:'体育教育学·运动心理学',g:"male",
     note:'中国体育学领域首位长江学者特聘教授。主持研制国家中小学体育与健康课程标准，万人计划教学名师，国务院特殊津贴。',
     url:'https://faculty.ecnu.edu.cn/_s10/jl2/main.psp'},
    {n:'刘宇',year:2012,inst:'上海体育大学',disc:'运动生物力学',g:"male",
     note:'美国国家体育科学院外籍院士，亚洲运动训练科学学会主席，运动健身科技教育部重点实验室主任，JoSHS副主编。',
     url:'https://yk.sus.edu.cn/xkjs/xkdtr.htm'},
    {n:'王健',year:2015,inst:'华中师范大学',disc:'体育人文社会学',g:"male",
     note:'国家社科基金重大项目首席专家，华中师范大学体育学院院长。研究体育政策、学校体育治理与体育法制。',
     url:'https://ty.ccnu.edu.cn/info/1061/2476.htm'},
    {n:'董传升',year:2016,inst:'沈阳体育学院',disc:'体育哲学',g:"male",
     note:'哲学博士，沈体发展规划处处长。从体育哲学与人文社会理论视角研究体育与现代性、体育文明等核心议题。',
     url:'https://yjs.syty.edu.cn/info/1037/2561.htm'},
    {n:'周成林',year:2017,inst:'上海体育大学',disc:'运动心理学',g:"male",
     note:'前中国心理学会体育运动心理专委会主任委员。获国家科技进步二等奖（参与），专攻体育认知神经科学方向。',
     url:'https://xlxy.sus.edu.cn/info/1006/1692.htm'},
    {n:'孙一民',year:2018,inst:'华南理工大学',disc:'体育工程学',g:"male",
     note:'中国建筑学会体育建筑分会副主任委员。国内体育建筑设计领域权威，主持北京奥运、广州亚运等多个重大场馆项目。',
     url:'https://www2.scut.edu.cn/spe/2018/0711/c17130a274111/page.htm'},
    {n:'池建',year:2019,inst:'北京体育大学',disc:'运动训练学',g:"male",
     note:'北京体育大学竞技体育学院教授、博导，国家体育总局科技助力奥运专家。专攻竞技体育训练理论与科学化体能训练。',
     url:'https://www.bsu.edu.cn/szdw/bssds/index.htm'},
  ],
  // 共9位青年长江学者
  youth:[
    {n:'彭国强',year:2016,inst:'南京体育学院',disc:'体育社会学',g:"male",
     note:'国家社科基金重大项目首席专家，二级教授。以第一作者发表CSSCI论文70余篇，研究竞技体育政策与体育社会学。',
     url:'https://tyjyrw.nsi.edu.cn/da/bf/c3542a55999/page.htm'},
    {n:'黄海燕',year:2017,inst:'北京体育大学',disc:'体育管理学',g:0,
     note:'北京体育大学管理学院院长，国家社科基金重大项目首席专家。主攻体育产业政策、赛事管理与健身休闲产业。',
     url:'https://www.bsu.edu.cn/szdw/bssds/index.htm'},
    {n:'陈爱国',year:2017,inst:'南京体育学院',disc:'运动心理学',g:"male",
     note:'研究身体活动与脑健康神经机制、运动认知功能促进机制，在体力活动与认知神经科学领域有重要国际影响。',
     url:'https://www.nsi.edu.cn'},
    {n:'段锐',year:2018,inst:'华南师范大学',disc:'运动人体科学',g:"male",
     note:'广东省珠江学者，华南师范大学体育科学学院院长。研究运动再生修复与运动代际遗传表观组学。',
     url:'http://sport.scnu.edu.cn/'},
    {n:'陈作松',year:2018,inst:'首都体育学院',disc:'运动心理学',g:"male",
     note:'首都体育学院副校长，研究注意与运动决策、竞技表现心理调控机制及运动损伤预防。',
     url:'https://www.cupes.edu.cn/'},
    {n:'刘微娜',year:2019,inst:'华东师范大学',disc:'运动人体科学',g:0,
     note:'华东师大体育与健康学院副院长，青少年健康评价与运动干预教育部重点实验室核心成员。研究体质健康监测与生长发育促进。',
     url:'https://faculty.ecnu.edu.cn/'},
    {n:'顾耀东',year:2019,inst:'宁波大学',disc:'运动人体科学',g:'male',
     note:'宁波大学党委委员、组织部部长、体育学院院长。英国利物浦约翰摩尔大学博士，英国皇家医学会会士，爱思唯尔"全球前2%顶尖科学家"，国家体育总局体育科学研究所特聘研究员，中国残疾人体育发展专委会副主任委员。研究运动健康促进与运动康复医学。',
     url:'https://zhaosheng.eol.cn/11646/tutors/index/daoshidetail?school_id=461&m_id=36133&ds_id=20284'},
    {n:'方千华',year:2020,inst:'福建师范大学',disc:'体育人文社会学',g:"male",
     note:'国务院学位委员会第八届体育学科评议组成员。研究体育表演学、竞技体育文化与运动美学，发表CSSCI论文百余篇。',
     url:'https://tky.fjnu.edu.cn/bssds/list.htm'},
    {n:'赵富学',year:2021,inst:'武汉体育学院',disc:'体育教育学',g:"male",
     note:'武汉体育学院首位连续获批两项国家社科基金重大项目首席专家，享受国务院特殊津贴，研究体育教育理论与学校体育政策。',
     url:'https://www.whsu.edu.cn'},
    {n:'陈元欣',year:2022,inst:'华中师范大学',disc:'体育管理学·体育产业',g:"male",
     note:'华中师范大学国家体育产业研究基地负责人，湖北省政协委员，国家体育总局"十四五"决策咨询专家。主持国家社科基金重大项目等国家级课题4项，出版体育场馆运营专著9部，在《体育科学》等期刊发表论文100余篇。',
     url:'https://ty.ccnu.edu.cn/info/1446/6790.htm'},
  ]
};

function cjCard(s,isYouth,rank){
  const barCls=isYouth?'cj-card-bar violet':'cj-card-bar';
  const discCls=isYouth?'cj-disc violet-disc':'cj-disc';
  const gIcon=(s.g===1||s.g==='male')?'<span style="color:#3D5A80;font-size:.85rem;">♂</span>':'<span style="color:#A23B4E;font-size:.85rem;">♀</span>';
  return `<div class="cj-card">
    <div class="${barCls}"></div>
    <div class="cj-card-inner">
      <div class="cj-rank-badge">#${rank}</div>
      <div class="cj-name"><span class="sn-link" data-name="${esc(s.n)}" data-inst="${esc(s.inst)}" tabindex="0" role="button" aria-label="${esc(s.n)}，查看学者详情" onclick="openScholarByName('${s.n}','${s.inst}')">${s.n}</span>${gIcon}<span class="cj-year">~${s.year}</span></div>
      <div class="cj-inst">${s.inst}</div>
      <span class="${discCls}">${s.disc}</span>
      <div class="cj-note">${s.note}</div>
      <a href="${s.url}" target="_blank" rel="noopener" class="cj-link">🔗 ${cjIsPersonal(s.url)?'个人主页':'官方页面'}</a>
    </div>
  </div>`;
}

function renderYangtze(){
  // 动态更新长江学者统计区
  const tenuredCnt=CJ.tenured.length;
  const youthCnt=CJ.youth.length;
  const totalCnt=tenuredCnt+youthCnt;
  // 更新HTML统计卡片（如果存在）
  document.querySelectorAll('[data-cj-tenured]').forEach(el=>el.textContent=tenuredCnt);
  document.querySelectorAll('[data-cj-youth]').forEach(el=>el.textContent=youthCnt);
  document.querySelectorAll('[data-cj-total]').forEach(el=>el.textContent=totalCnt);
  const ts=document.getElementById('cj-tenured-sec');
  const ys=document.getElementById('cj-youth-sec');
  if(!ts||!ys)return;
  ts.innerHTML=`
    <div class="cj-sec-hd gold">
      <span>长江学者特聘教授</span>
      <span class="cj-badge" style="background:#B8975A;color:#1a1a2e;">Yangtze Distinguished Professor</span>
    </div>
    <div class="cj-grid">${CJ.tenured.map((s,i)=>cjCard(s,false,i+1)).join('')}</div>`;
  ys.innerHTML=`
    <div class="cj-sec-hd violet">
      <span>青年长江学者</span>
      <span class="cj-badge" style="background:#1E3550;color:#fff;">Young Yangtze Scholar · 2015年设立</span>
    </div>
    <div class="cj-grid">${CJ.youth.map((s,i)=>cjCard(s,true,i+1)).join('')}</div>`;
}


const PHD_INSTS=[{"n":"北京体育大学","s":"北体大","phdAcad":1986,"phdProf":2024,"rank4":"A+","url":"https://www.bsu.edu.cn","szdwUrl":"https://www.bsu.edu.cn/szdw/bssds/index.htm","region":"华北","type":"体育专业院校","note":"首批体育学博士点（1986年），一级学科（2003年）；2024年首批体育专业学位博士点"},{"n":"上海体育大学","s":"上体大","phdAcad":1986,"phdProf":2024,"rank4":"A+","url":"https://www.sus.edu.cn","szdwUrl":"https://yjsc.sus.edu.cn/zsxx/dsxx.htm","region":"华东","type":"体育专业院校","note":"首批体育学博士点（1986年），一级学科（2003年）；另设5个自设二级学科博士点；2024年首批专博"},{"n":"华东师范大学","s":"华东师大","phdAcad":2005,"phdProf":2024,"rank4":"A","url":"https://tyxx.ecnu.edu.cn","szdwUrl":"https://tyxx.ecnu.edu.cn/","region":"华东","type":"师范院校","note":"2005年获体育学一级学科学术博士点；2024年首批专博"},{"n":"天津体育学院","s":"天体院","phdAcad":2013,"phdProf":2024,"rank4":"A-","url":"https://www.tjus.edu.cn","szdwUrl":"https://www.tjus.edu.cn/rcpy/szdw.htm","region":"华北","type":"体育专业院校","note":"2013年获体育学一级学科博士点（第三批专业体育院校）；2024年首批专博"},{"n":"福建师范大学","s":"福师大","phdAcad":2011,"phdProf":2024,"rank4":"A-","url":"https://tky.fjnu.edu.cn/","szdwUrl":"https://tky.fjnu.edu.cn/bssds/list.htm","region":"华东","type":"师范院校","note":"2011年获体育学一级学科博士点；国务院学科评议组召集人黄汉升；2024年首批专博"},{"n":"武汉体育学院","s":"武体院","phdAcad":2006,"phdProf":2024,"rank4":"A-","url":"https://www.whsu.edu.cn","szdwUrl":"https://yjsy.whsu.edu.cn/dsdw/dsjj/","region":"华中","type":"体育专业院校","note":"2006年获体育学一级学科博士点；2024年首批专博"},{"n":"华南师范大学","s":"华南师大","phdAcad":2005,"phdProf":2024,"rank4":"A-","url":"http://sport.scnu.edu.cn","szdwUrl":"http://sport.scnu.edu.cn/team/boshiyanjiushengdaoshi/","region":"华南","type":"师范院校","note":"2005年获体育学一级学科博士点；2024年首批专博"},{"n":"成都体育学院","s":"成体院","phdAcad":2013,"phdProf":2024,"rank4":"A-","url":"https://www.cdsu.edu.cn","szdwUrl":"https://yjsy.cdsu.edu.cn/index/jsxx1/bssds.htm","region":"西南","type":"体育专业院校","note":"2013年获体育学一级学科博士点（西部地区首个专业体育院校博士点）；2024年首批专博"},{"n":"清华大学","s":"清华","phdAcad":2010,"phdProf":2024,"rank4":"B+","url":"https://www.thsports.tsinghua.edu.cn","szdwUrl":"https://www.thsports.tsinghua.edu.cn/yxgk/szdw.htm","region":"华北","type":"综合院校","note":"2003年获二级学科博士点，2010年升格为一级学科；2024年首批专博"},{"n":"北京师范大学","s":"北师大","phdAcad":2011,"phdProf":2024,"rank4":"B+","url":"http://www.tyx.bnu.edu.cn/","szdwUrl":"http://www.tyx.bnu.edu.cn/szdw/jsdw/index.htm","region":"华北","type":"师范院校","note":"2011年获体育学一级学科博士点；博导23人；2024年首批专博"},{"n":"首都体育学院","s":"首体院","phdAcad":2011,"phdProf":2024,"rank4":"B+","url":"https://www.cupes.edu.cn","szdwUrl":"https://www.cupes.edu.cn/","region":"华北","type":"体育专业院校","note":"2011年获体育学一级学科博士点；2024年首批专博"},{"n":"沈阳体育学院","s":"沈体院","phdAcad":2024,"phdProf":2024,"rank4":"B+","url":"https://yjs.syty.edu.cn","szdwUrl":"https://yjs.syty.edu.cn/dsdw1/bdfc.htm","region":"东北","type":"体育专业院校","note":"2024年新增博士学位授予单位（学术+专业双授权）"},{"n":"苏州大学","s":"苏大","phdAcad":2003,"phdProf":2024,"rank4":"B+","url":"https://tyxy.suda.edu.cn","szdwUrl":"https://tyxy.suda.edu.cn/","region":"华东","type":"综合院校","note":"2003年获体育学一级学科博士点；博导20余人；2024年首批专博"},{"n":"浙江大学","s":"浙大","phdAcad":2010,"phdProf":2024,"rank4":"B+","url":"https://www.ced.zju.edu.cn","szdwUrl":"https://www.ced.zju.edu.cn/24783/list.htm","region":"华东","type":"综合院校","note":"2003年获二级学科博士点，2010年升格为一级学科；2024年首批专博"},{"n":"华中师范大学","s":"华中师大","phdAcad":2011,"phdProf":2024,"rank4":"B+","url":"https://ty.ccnu.edu.cn","szdwUrl":"https://ty.ccnu.edu.cn/szdw/bsds/bssdsjj.htm","region":"华中","type":"师范院校","note":"2011年获体育学一级学科博士点；2024年首批专博"},{"n":"山西大学","s":"山西大学","phdAcad":2011,"phdProf":2024,"rank4":"B","url":"https://tyy.sxu.edu.cn/","szdwUrl":"https://tyy.sxu.edu.cn/xkjs/dsdw/index.htm","region":"华北","type":"综合院校","note":"2011年获体育学一级学科博士点；2024年首批专博"},{"n":"东北师范大学","s":"东北师大","phdAcad":2011,"phdProf":2024,"rank4":"B","url":"https://pe.nenu.edu.cn","szdwUrl":"https://pe.nenu.edu.cn/szdw/zrjs/yjsds/bssds.htm","region":"东北","type":"师范院校","note":"2003年获二级学科博士点，2011年升格为一级学科；博导16人；2024年首批专博"},{"n":"吉林体育学院","s":"吉体院","phdAcad":2011,"phdProf":2024,"rank4":"B","url":"https://www.jlsu.edu.cn","szdwUrl":"https://yjsc.jlsu.edu.cn/dsdw/bsds.htm","region":"东北","type":"体育专业院校","note":"2011年获体育学一级学科博士点；2024年首批专博"},{"n":"南京师范大学","s":"南师大","phdAcad":2011,"phdProf":2024,"rank4":"B","url":"https://tky.njnu.edu.cn","szdwUrl":"https://tky.njnu.edu.cn/szdw/bssds.htm","region":"华东","type":"师范院校","note":"2011年获体育学一级学科博士点；2024年首批专博"},{"n":"曲阜师范大学","s":"曲阜师大","phdAcad":2011,"phdProf":2024,"rank4":"B","url":"https://sport.qfnu.edu.cn/","szdwUrl":"https://sport.qfnu.edu.cn/","region":"华东","type":"师范院校","note":"2011年获体育学一级学科博士点（或2017年审核增列）；2024年首批专博"},{"n":"湖南师范大学","s":"湖南师大","phdAcad":2011,"phdProf":2024,"rank4":"B","url":"https://tyxy.hunnu.edu.cn/","szdwUrl":"https://tyxy.hunnu.edu.cn/szdw1/zgjs/abktq/js.htm","region":"华中","type":"师范院校","note":"2011年获体育学一级学科博士点；博导13人；2024年首批专博"},{"n":"广州体育学院","s":"广体院","phdAcad":2024,"phdProf":2024,"rank4":"B","url":"https://www.gzsport.edu.cn","szdwUrl":"https://www.gzsport.edu.cn/","region":"华南","type":"体育专业院校","note":"2024年新增博士学位授予单位（学术+专业双授权）"},{"n":"广西师范大学","s":"广西师大","phdAcad":2018,"phdProf":2024,"rank4":null,"url":"http://www.tyxy.gxnu.edu.cn/","szdwUrl":"http://www.tyxy.gxnu.edu.cn/bssds/list.htm","region":"华南","type":"师范院校","note":"2018年获体育学一级学科博士点；2024年首批专博"},{"n":"安徽师范大学","s":"安徽师大","phdAcad":2020,"phdProf":2024,"rank4":null,"url":"https://ty.ahnu.edu.cn/","szdwUrl":"https://ty.ahnu.edu.cn/szdw/zyjs1.htm","region":"华东","type":"师范院校","note":"2020年获体育学一级学科博士点；2024年首批专博"},{"n":"云南师范大学","s":"云师大","phdAcad":2024,"phdProf":2024,"rank4":null,"url":"https://tyw.ynnu.edu.cn/","szdwUrl":"https://tyw.ynnu.edu.cn/szdw/rxjs.htm","region":"西南","type":"师范院校","note":"2024年新增博士学位授予单位（学术+专业双授权）"},{"n":"新疆师范大学","s":"新疆师大","phdAcad":2024,"phdProf":2024,"rank4":null,"url":"https://tyxy.xjnu.edu.cn/","szdwUrl":"https://tyxy.xjnu.edu.cn/xkjs/bsyjsdsz.htm","region":"西北","type":"师范院校","note":"2024年新增博士学位授予单位（学术+专业双授权）"},{"n":"集美大学","s":"集美大学","phdAcad":2024,"phdProf":2024,"rank4":null,"url":"https://phys.jmu.edu.cn/","szdwUrl":"https://phys.jmu.edu.cn/","region":"华东","type":"综合院校","note":"2024年新增博士学位授予单位（学术+专业双授权）"},{"n":"国家体育总局体育科学研究所","s":"体科所","phdAcad":null,"phdProf":2024,"rank4":null,"url":"https://www.ciss.cn","szdwUrl":"https://www.ciss.cn/","region":"华北","type":"国家科研机构","note":"2024年全国首批体育专业学位博士点（仅专博，无学术博士点），国家体育总局直属科研机构"},{"n":"四川大学","s":"川大","phdAcad":null,"phdProf":2024,"rank4":null,"url":"https://pe.scu.edu.cn/","szdwUrl":"https://pe.scu.edu.cn/rcpy/yjsjy/dsjj.htm","region":"西南","type":"综合院校","note":"2024年通过学位授权自主审核单位增设体育专业学位博士点（仅专博）"},{"n":"哈尔滨体育学院","s":"哈体院","phdAcad":null,"phdProf":null,"rank4":null,"url":"https://www.hrbipe.edu.cn","szdwUrl":"https://www.hrbipe.edu.cn/","region":"东北","type":"体育专业院校","note":"体育学一级学科学术博士点（具体获批年份待确认），设有全国唯一冰雪项目博士后流动站"}];

/* PHD Render v2 */
let phdFilter='all';
const PRMAP={'A+':'Ap','A':'A','A-':'Am','B+':'Bp','B':'B','B-':'Bm','C+':'Cp','C':'C','C-':'Cm'};

function renderPhdSchools(){
  const iCnt={};
  S.forEach(s=>{iCnt[s.institution]=(iCnt[s.institution]||0)+1;});
  PHD_INSTS.forEach(p=>{p.scholars=iCnt[p.n]||0;});
  const e1=document.getElementById('phdTotal');
  const e2=document.getElementById('phdDual');
  const dualCnt=PHD_INSTS.filter(p=>p.phdAcad&&p.phdProf).length;
  if(e1) e1.textContent=PHD_INSTS.length+'所';
  if(e2) e2.textContent=dualCnt+'所';
  const tabs=document.getElementById('phdTabs');
  if(tabs&&!tabs.dataset.init){
    tabs.dataset.init='1';
    const pc=PHD_INSTS.filter(p=>!p.phdAcad&&p.phdProf).length;
    const btnDefs=[
      ['all','全部 ('+PHD_INSTS.length+')'],
      ['dual','🔵 双授权 ('+dualCnt+')'],
      ['prof','🟡 仅专博 ('+pc+')'],
      ['华北','华北'],['华东','华东'],['华中','华中'],
      ['华南','华南'],['西南','西南'],['西北','西北'],['东北','东北']
    ];
    btnDefs.forEach(([v,l])=>{
      const b=document.createElement('button');
      b.className='phd-tab'+(v==='all'?' on':'');
      b.textContent=l;
      b.onclick=(function(vv,bb){return function(){
        phdFilter=vv;
        tabs.querySelectorAll('.phd-tab').forEach(x=>x.classList.remove('on'));
        bb.classList.add('on');
        phdDraw();
      };})(v,b);
      tabs.appendChild(b);
    });
  }
  phdDraw();
}

function phdDraw(){
  const el=document.getElementById('phdContent');
  if(!el) return;
  let list=PHD_INSTS.slice();
  if(phdFilter==='dual') list=list.filter(p=>p.phdAcad&&p.phdProf);
  else if(phdFilter==='prof') list=list.filter(p=>!p.phdAcad&&p.phdProf);
  else if(phdFilter!=='all') list=list.filter(p=>p.region===phdFilter);
  if(!list.length){el.innerHTML='<div class="phd-empty">暂无符合条件的院校</div>';return;}
  const ro={'A+':1,'A':2,'A-':3,'B+':4,'B':5,'B-':6,'C+':7,'C':8,'C-':9};
  const MS='font-size:.67rem;color:#5A6575';
  const groups=[
    {lb:'学术+专业 双授权（有第四轮学科评估等级）',
     it:list.filter(p=>p.phdAcad&&p.phdProf&&p.rank4).sort((a,b)=>(ro[a.rank4]||99)-(ro[b.rank4]||99))},
    {lb:'学术+专业 双授权（2018年后新增，第四轮仅硕士或未参评）',
     it:list.filter(p=>p.phdAcad&&p.phdProf&&!p.rank4)},
    {lb:'仅专业学位博士点（0452，2024年全国首批）',
     it:list.filter(p=>!p.phdAcad&&p.phdProf)},
    {lb:'学术博士点（暂无专业博士授权）',
     it:list.filter(p=>p.phdAcad&&!p.phdProf)},
  ].filter(g=>g.it.length>0);
  el.innerHTML=groups.map(g=>{
    const cards=g.it.map(ins=>{
      const isDual=ins.phdAcad&&ins.phdProf;
      const isProf=!ins.phdAcad&&ins.phdProf;
      const cc='phd-card '+(isDual?'c-dual':isProf?'c-prof':'c-acad');
      const rc=ins.rank4?PRMAP[ins.rank4]:'';
      const rb=ins.rank4?'<span class="phd-rank-pill r'+rc+'">'+ins.rank4+'</span>':'';
      const ay=ins.phdAcad?'<span style="'+MS+'">学博'+ins.phdAcad+'年'+(ins.phdAcad>=2024?'<span class="pb-new"> 新增</span>':'')+'</span>':'';
      const py=ins.phdProf?'<span style="'+MS+'">专博'+ins.phdProf+'年</span>':'';
      const tb=isDual?'<span class="phd-badge pb-dual">⊕ 学术+专业双授权</span>'
               :isProf?'<span class="phd-badge pb-prof">🎓 专业博士（0452）</span>'
                      :'<span class="phd-badge pb-acad">📚 学术博士（0403）</span>';
      const sl=ins.scholars>0?'<span class="phd-lnk" data-inst="'+ins.n+'" tabindex="0" role="button" aria-label="查看 '+esc(ins.n)+' 全部学者" onclick="filterToInst(this.dataset.inst)">'+ins.scholars+'位学者</span>':'';
      return '<div class="'+cc+'">'
        +'<div class="phd-card-top"><span class="phd-card-name" data-inst="'+ins.n+'" tabindex="0" role="button" aria-label="查看 '+esc(ins.n)+' 全部学者" onclick="filterToInst(this.dataset.inst)">'+ins.n+'</span>'+rb+'</div>'
        +'<div class="phd-types">'+tb+ay+py+'</div>'
        +'<div class="phd-note">'+ins.note+'</div>'
        +'<div class="phd-links">'
        +'<a href="'+getInstUrl(ins.n)+'" target="_blank" rel="noopener" class="phd-lnk">🌐 学校/学院官网</a>'
        +'<a href="'+ins.szdwUrl+'" target="_blank" rel="noopener" class="phd-lnk">👨‍🏫 师资队伍</a>'
        +sl+'</div></div>';
    }).join('');
    return '<div class="phd-group-hd"><span>'+g.lb+'</span><span class="gcnt">'+g.it.length+'所</span></div>'
      +'<div class="phd-grid">'+cards+'</div>';
  }).join('');
}

function filterToInst(n){
  inst=n;q='';go('scholars');setTimeout(renderSc,100);
}


window.addEventListener('scroll',()=>{
  const ctl=document.querySelector('.ctlb');if(ctl)ctl.classList.toggle('shadowed',scrollY>10);const b=document.getElementById('btt');if(b)b.style.display=window.scrollY>400?'flex':'none';});

const PHD_SET=new Set(PHD_INSTS.map(p=>p.n));
/* '/' shortcut → global search overlay (handled by globalSearch keydown handler below) */

/* ══ 运动人体科学专栏 JS ══ */
var SCI_TOPICS=[
  {id:"all",  icon:"🔬",name:"全部学者",     desc:"运动人体科学领域全部学者",  keys:null,              color:"#3D5A80"},
  {id:"physio",icon:"❤️", name:"运动生理学",   desc:"骨骼肌、心肺功能、代谢适应、高原训练",keys:["生理","心肺","代谢","肌肉","骨骼肌","线粒体"],  color:"#A23B4E"},
  {id:"bioch", icon:"⚗️", name:"运动生物化学",  desc:"分子机制、信号通路、运动基因组学、表观遗传",keys:["生化","分子","基因","蛋白","信号","表观","组学"],   color:"#A66030"},
  {id:"biomech",icon:"⚙️",name:"运动生物力学",  desc:"动作分析、运动技术诊断、损伤生物力学",keys:["生物力学","动作","技术诊断","动力学"], color:"#B8975A"},
  {id:"nutri", icon:"🥗",name:"运动营养学",   desc:"营养支持、体重管理、补充剂、运动饮食策略",keys:["营养","饮食","补充","体重"],          color:"#3F6B54"},
  {id:"health",icon:"💪",name:"体质健康与促进",  desc:"体能测评、身体活动流行病学、慢病运动干预",keys:["体质","健康促进","慢病","流行病","全民健身"],color:"#3F6B54"},
  {id:"neuro", icon:"🧬",name:"运动神经科学",  desc:"脑神经机制、认知神经、运动控制神经基础",keys:["神经","脏","EEG","fMRI","认知神经"],  color:"#1E3550"},
];
var sciView="topic";
var sciTopic="all";
function renderSciLab(){
  var Ss=S.filter(function(s){return s.disc==="sci";});
  var eN=Ss.filter(function(s){return s.hats.length>0||s.hon.length>0;}).length;
  var iN=new Set(Ss.map(function(s){return s.institution;})).size;
  var e1=document.getElementById("sciTotal");
  var e2=document.getElementById("sciElite");
  var e3=document.getElementById("sciInst");
  if(e1) e1.textContent=Ss.length;
  if(e2) e2.textContent=eN;
  if(e3) e3.textContent=iN+"所";
  var br=document.getElementById("sciViewBtns");
  if(br&&!br.dataset.init){
    br.dataset.init="1";
    [["	opic","📋 子领域概览"],["elite","⭐ 精英学者"],["inst","🏛 机构排行"],["all","👥 全部浏览"]
    ].forEach(function(df){
      var b=document.createElement("button");
      b.className="sci-btn"+(df[0]==="topic"?" on":"");
      b.textContent=df[1];
      b.onclick=(function(vv,bb){return function(){
        sciView=vv;sciTopic="all";
        br.querySelectorAll(".sci-btn").forEach(function(x){x.classList.remove("on");});
        bb.classList.add("on");
        sciDraw();
      };})(df[0],b);
      br.appendChild(b);
    });
  }
  sciDraw();
}
function sciMatch(s,tid){
  if(tid==="all") return true;
  var t=SCI_TOPICS.find(function(x){return x.id===tid;});
  if(!t||!t.keys) return true;
  var hay=(s.r+" "+s.dept).toLowerCase();
  return t.keys.some(function(k){return hay.includes(k.toLowerCase());});
}
function sciDraw(){
  var el=document.getElementById("sciMain");
  if(!el) return;
  var Ss=S.filter(function(s){return s.disc==="sci";});
  if(sciView==="topic") el.innerHTML=sciTopicView(Ss);
  else if(sciView==="elite") el.innerHTML=sciEliteView(Ss);
  else if(sciView==="inst") el.innerHTML=sciInstView(Ss);
  else el.innerHTML=sciAllView(Ss);
}
function sciTopicView(Ss){
  var cards=SCI_TOPICS.map(function(t){
    var cnt=Ss.filter(function(s){return sciMatch(s,t.id);}).length;
    var cc="sci-topic-card"+(t.id===sciTopic?" selected":"");
    return "<div class=\""+cc+"\" onclick=\"sciTopic='"+t.id+"';sciDraw()\">"
      +"<div class=\"sci-topic-icon\">"+t.icon+"</div>"
      +"<div class=\"sci-topic-name\">"+t.name+"</div>"
      +"<div class=\"sci-topic-cnt\" style=\"color:"+t.color+"\">"+cnt+"位学者</div>"
      +"<div class=\"sci-topic-desc\">"+t.desc+"</div>"
      +"</div>";
  }).join("");
  var cur=SCI_TOPICS.find(function(t){return t.id===sciTopic;})||SCI_TOPICS[0];
  var list=Ss.filter(function(s){return sciMatch(s,sciTopic);})
    .sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
  return "<div class=\"sci-topic-grid\">"+cards+"</div>"
    +"<div class=\"sci-sec-hd\"><h3>"+cur.icon+" "+cur.name+"</h3>"
    +"<span class=\"sci-sec-badge\">"+list.length+"位学者</span></div>"
    +"<div class=\"sci-scholar-grid\">"+list.map(function(s){return sciCard(s,cur.color);}).join("")+"</div>";
}
function sciEliteView(Ss){
  var list=Ss.filter(function(s){return s.hats.length>0||s.hon.length>0;})
    .sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
  return "<div class=\"sci-sec-hd\"><h3>⭐ 人才计划入选者</h3>"
    +"<span class=\"sci-sec-badge\">"+list.length+"位</span></div>"
    +"<div class=\"sci-scholar-grid\">"+list.map(function(s){return sciCard(s,"#3D5A80");}).join("")+"</div>";
}
function sciInstView(Ss){
  var iMap={};
  Ss.forEach(function(s){if(!s.institution)return;if(!iMap[s.institution])iMap[s.institution]={name:s.institution,s:s.s,count:0};iMap[s.institution].count++;});
  var sorted=Object.values(iMap).sort(function(a,b){return b.count-a.count;});
  if(!sorted.length)return "<div class=\"sci-sec-hd\"><h3>🏛 机构排行</h3><span class=\"sci-sec-badge\">0所机构</span></div>";
  var mx=sorted[0].count;
  return "<div class=\"sci-sec-hd\"><h3>🏛 机构排行</h3>"
    +"<span class=\"sci-sec-badge\">"+sorted.length+"所机构</span></div>"
    +"<div class=\"sci-inst-list\">"
    +sorted.map(function(ins,i){
      return "<div class=\"sci-inst-row\" data-inst=\""+ins.name+"\" tabindex=\"0\" role=\"button\" aria-label=\"查看 "+esc(ins.name)+" 全部学者\" onclick=\"filterToInst(this.dataset.inst)\">"
        +"<span class=\"sci-inst-rank\">"+(i+1)+"</span>"
        +"<span class=\"sci-inst-name\" title=\""+esc(ins.name)+"\">"+ins.name+"</span>"
        +"<div class=\"sci-inst-bar\"><div class=\"sci-inst-bar-fill\" style=\"width:"+Math.round(ins.count/mx*100)+"%\"></div></div>"
        +"<span class=\"sci-inst-cnt\">"+ins.count+"人</span>"
        +"</div>";
    }).join("")+"</div>";
}
function sciAllView(Ss){
  var list=Ss.slice().sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
  return "<div class=\"sci-sec-hd\"><h3>👥 全部学者</h3>"
    +"<span class=\"sci-sec-badge\">"+list.length+"位</span></div>"
    +"<div class=\"sci-scholar-grid\">"+list.map(function(s){return sciCard(s,"#3D5A80");}).join("")+"</div>";
}
function sciCard(s,clr){
  var ac=clr||"#3D5A80";
  var tags=s.hats.slice(0,2).map(function(h){return "<span class=\"sp-hat-pill\"><span class=\"sp-star\" aria-hidden=\"true\">\u2605</span>"+h.slice(0,10)+"</span>";}).join("")
    +s.hon.filter(function(h){return !dictRoleLabel(h);}).slice(0,1).map(function(h){return "<span class=\"sp-hat-pill sp-hon-pill\">"+h.slice(0,12)+"</span>";}).join("")
    +sourceRoleTags(s);
  var instLine=cardPlaceLine(s)||orgFull(s)||s.sourceName||"";
  return "<div class=\"sci-scard\" data-id=\""+s.id+"\" tabindex=\"0\" role=\"button\" aria-label=\""+esc(s.n)+"，查看学者详情\" onclick=\"openCardById(this.dataset.id)\">"
    +"<div class=\"sci-scard-top\">"
    +"<div class=\"sci-avatar\" style=\"background:"+ac+"18;color:"+ac+"\">"+(s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i)+"</div>"
    +"<div class=\"sci-scard-meta\">"
    +"<div class=\"sci-scard-name\">"+s.n+"</div>"
    +"<div class=\"sci-scard-inst\">"+(instLine?esc(instLine):"")+"</div>"
    +"</div></div>"
    +"<div class=\"sci-scard-r\">📌 "+s.r+"</div>"
    +"<div class=\"sci-scard-tags\">"+tags+"</div>"
    +"</div>";
}

function goFirstDisc(){go('scilab');}

var DCFG={"psych":{"key":"psych","name":"运动心理学","icon":"🧠","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"🧠","name":"全部","desc":"运动心理学领域全部学者","keys":null},{"id":"perf","icon":"🎯","name":"竞技心理","desc":"注意调控、压力管理、运动表现优化","keys":["竞技","表现","压力","心理调控","注意"]},{"id":"cog","icon":"🧬","name":"认知神经","desc":"运动认知、脑功能成像、神经机制","keys":["认知","神经","脑","EEG","fMRI"]},{"id":"ex","icon":"💪","name":"锻炼心理","desc":"锻炼动机、情绪调节、心理健康促进","keys":["锻炼","动机","情绪","心理健康"]},{"id":"dev","icon":"👶","name":"青少年心理","desc":"青少年运动心理、体育教育心理","keys":["青少年","发展","儿童","学校"]}]},"pe":{"key":"pe","name":"体育教育学","icon":"🏫","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"🏫","name":"全部","desc":"体育教育学领域全部学者","keys":null},{"id":"curri","icon":"📝","name":"课程与教学","desc":"体育课程设计、教学理论与方法、教学评价","keys":["课程","教学","教材","体育课"]},{"id":"school","icon":"🏫","name":"学校体育","desc":"学校体育政策、素质教育、学生体质","keys":["学校","素质","学生","中小学"]},{"id":"pe_health","icon":"❤️","name":"体育与健康","desc":"体育促进健康、运动干预、体质监测","keys":["健康","体质","干预","促进"]},{"id":"teach","icon":"👨‍🏫","name":"教师发展","desc":"教师专业发展、教学技能、培训","keys":["教师","培训","专业发展","师资"]}]},"hu":{"key":"hu","name":"体育人文社会学","icon":"📖","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"📖","name":"全部","desc":"体育人文社会学领域全部学者","keys":null},{"id":"hist","icon":"🏛","name":"体育史学","desc":"中国体育史、奥林匹克史、体育文化遗产","keys":["历史","体育史","奥林匹克","文化遗产"]},{"id":"soc","icon":"🌍","name":"体育社会学","desc":"体育与社会、体育政策、体育文化","keys":["社会学","社会","政策","文化"]},{"id":"phil","icon":"🎭","name":"体育哲学","desc":"体育本质、体育价值、体育伦理","keys":["哲学","价值","伦理","本质"]},{"id":"law","icon":"⚖️","name":"体育法学","desc":"体育法律、反兴奋剂法律、体育纠纷","keys":["法学","法律","仲裁","纠纷"]}]},"mgmt":{"key":"mgmt","name":"体育管理学","icon":"📊","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"📊","name":"全部","desc":"体育管理学领域全部学者","keys":null},{"id":"industry","icon":"💹","name":"体育产业","desc":"体育市场、体育经济、赛事运营","keys":["产业","经济","市场","赛事"]},{"id":"policy","icon":"📋","name":"体育政策","desc":"体育体制改革、政府体育政策、体育治理","keys":["政策","治理","改革","政府","体制"]},{"id":"event","icon":"🏟","name":"赛事管理","desc":"大型赛事、场馆运营、体育联赛","keys":["赛事管理","场馆","联赛","奥运会"]},{"id":"fitness","icon":"🎿","name":"全民健身","desc":"社会体育、群众体育、健身休闲","keys":["全民健身","群众","社会体育","休闲"]}]},"train":{"key":"train","name":"运动训练学","icon":"🏃","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"🏃","name":"全部","desc":"运动训练学领域全部学者","keys":null},{"id":"theory","icon":"📐","name":"训练理论","desc":"训练负荷、周期化、训练方法与手段","keys":["训练理论","负荷","周期","方法"]},{"id":"strength","icon":"💪","name":"体能训练","desc":"力量、速度、耐力体能开发","keys":["体能","力量","速度","耐力"]},{"id":"tech","icon":"⚽","name":"技战术","desc":"竞技项目技战术分析与训练","keys":["技战术","战术","技术分析"]},{"id":"elite","icon":"🥇","name":"竞技备战","desc":"奥运备战、高水平运动员培养","keys":["奥运","高水平","精英","备战"]}]},"trad":{"key":"trad","name":"民族传统体育学","icon":"🥋","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"🥋","name":"全部","desc":"民族传统体育学领域全部学者","keys":null},{"id":"wushu","icon":"🐉","name":"武术学","desc":"武术套路、散打、武术文化与传播","keys":["武术","太极","套路","散打"]},{"id":"ethnic","icon":"🌿","name":"民族体育","desc":"少数民族传统体育、非遗体育文化","keys":["民族","非遗","少数民族","传统"]},{"id":"yang","icon":"🌱","name":"传统养生","desc":"传统体育养生、气功、健身气功","keys":["养生","气功","导引"]}]},"rehab":{"key":"rehab","name":"运动康复学","icon":"🏥","color":"#1E3550","hero":"linear-gradient(#F5F7FA,#F5F7FA)","subtopics":[{"id":"all","icon":"🏥","name":"全部","desc":"运动康复学领域全部学者","keys":null},{"id":"med","icon":"🩺","name":"运动医学","desc":"运动损伤诊治、运动员医疗保障","keys":["运动医学","损伤","手术","骨科"]},{"id":"rehab_s","icon":"🔄","name":"运动康复","desc":"运动康复理论与技术、物理治疗","keys":["康复","物理治疗","恢复","功能"]},{"id":"doping","icon":"🧪","name":"反兴奋剂","desc":"反兴奋剂科学、药物检测与防控","keys":["兴奋剂","药物","检测"]}]}};
var DS={};
function renderDiscLab(k){
  var c=DCFG[k];if(!c)return;
  var Ss=S.filter(function(s){return s.disc===k;});
  var eN=Ss.filter(function(s){return s.hats.length>0||s.hon.length>0;}).length;
  var iN=new Set(Ss.map(function(s){return s.institution;})).size;
  var u=function(id,v){var e=document.getElementById(id);if(e)e.textContent=v;};
  u("dlabDesc_"+k,Ss.length+"位学者 · "+iN+"所机构");
  u("dlabN_"+k,Ss.length);u("dlabE_"+k,eN);u("dlabI_"+k,iN+"所");
  if(!DS[k]) DS[k]={v:"topic",t:"all"};
  var br=document.getElementById("dlabBtns_"+k);
  if(br&&!br.dataset.init){
    br.dataset.init="1";
    [["topic","📄 子领域概览"],["elite","⭐ 精英学者"],["inst","🏛 机构排行"],["all","👥 全部浏览"]
    ].forEach(function(df){
      var b=document.createElement("button");
      b.className="dlab-btn";
      b.textContent=df[1];
      b.dataset.v=df[0];b.dataset.k=k;
      if(df[0]==="topic"){b.classList.add("on");b.style.cssText="background:"+c.color+"18;color:"+c.color+";border-color:"+c.color+"40";}
      b.addEventListener("click",function(){
        var kk=this.dataset.k,vv=this.dataset.v;
        DS[kk].v=vv;DS[kk].t="all";
        var pp=this.parentNode;
        pp.querySelectorAll(".dlab-btn").forEach(function(x){x.classList.remove("on");x.style.cssText="";});
        this.classList.add("on");
        this.style.cssText="background:"+DCFG[kk].color+"18;color:"+DCFG[kk].color+";border-color:"+DCFG[kk].color+"40";
        dlabDraw(kk);
      });
      br.appendChild(b);
    });
  }
  dlabDraw(k);
}
function dlabTopicClick(el){var k=el.dataset.k,t=el.dataset.t;DS[k].t=t;dlabDraw(k);}
function dlabInstClick(el){filterToInst(el.dataset.n);}
function dlabMatch(s,c,tid){
  if(tid==="all") return true;
  var t=c.subtopics.find(function(x){return x.id===tid;});
  if(!t||!t.keys) return true;
  var h=(s.r+" "+s.dept).toLowerCase();
  return t.keys.some(function(k){return h.includes(k.toLowerCase());});
}
function dlabDraw(k){
  var el=document.getElementById("dlabMain_"+k);if(!el)return;
  var c=DCFG[k],st=DS[k]||{v:"topic",t:"all"};
  var Ss=S.filter(function(s){return s.disc===k;});
  if(st.v==="topic") el.innerHTML=dTopic(Ss,c,st);
  else if(st.v==="elite") el.innerHTML=dElite(Ss,c);
  else if(st.v==="inst") el.innerHTML=dInst(Ss,c);
  else el.innerHTML=dAll(Ss,c);
}
function dTopic(Ss,c,st){
  var H="";
  c.subtopics.forEach(function(t){
    var cnt=Ss.filter(function(s){return dlabMatch(s,c,t.id);}).length;
    var sel=t.id===st.t;
    H+="<div class=\"dlab-topic-card\" data-k=\""+c.key+"\" data-t=\""+t.id+"\" onclick=\"dlabTopicClick(this)\"";
    if(sel) H+=" style=\"background:"+c.color+"18;border-color:"+c.color+"\"";
    H+="><div class=\"dlab-topic-icon\">"+t.icon+"</div>";
    H+="<div class=\"dlab-topic-name\">"+t.name+"</div>";
    H+="<div class=\"dlab-topic-cnt\" style=\"color:"+c.color+"\">"+cnt+"位学者</div>";
    H+="<div class=\"dlab-topic-desc\">"+t.desc+"</div></div>";
  });
  var cur=c.subtopics.find(function(t){return t.id===st.t;})||c.subtopics[0];
  var list=Ss.filter(function(s){return dlabMatch(s,c,st.t);})
    .sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
  var G="";
  list.forEach(function(s){G+=dCard(s,c.color);});
  return "<div class=\"dlab-topic-grid\">"+H+"</div>"
    +"<div class=\"dlab-sec-hd\"><h3>"+cur.icon+" "+cur.name+"</h3>"
    +"<span class=\"dlab-sec-badge\" style=\"color:"+c.color+";border-color:"+c.color+"40\">"+list.length+"位学者</span></div>"
    +"<div class=\"dlab-scholar-grid\">"+G+"</div>";
}
function dElite(Ss,c){
  var list=Ss.filter(function(s){return s.hats.length>0||s.hon.length>0;})
    .sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
  var G="";list.forEach(function(s){G+=dCard(s,c.color);});
  return "<div class=\"dlab-sec-hd\"><h3>⭐ 人才计划入选者</h3><span class=\"dlab-sec-badge\" style=\"color:"+c.color+";border-color:"+c.color+"40\">"+list.length+"位</span></div>"
    +"<div class=\"dlab-scholar-grid\">"+G+"</div>";
}
function dInst(Ss,c){
  var iM={};
  Ss.forEach(function(s){if(!s.institution)return;if(!iM[s.institution])iM[s.institution]={n:s.institution,cnt:0};iM[s.institution].cnt++;});
  var rows=Object.values(iM).sort(function(a,b){return b.cnt-a.cnt;});
  if(!rows.length)return "<div class=\"dlab-sec-hd\"><h3>🏛 机构排行</h3></div>";
  var mx=rows[0].cnt,H="";
  rows.forEach(function(r,i){
    H+="<div class=\"dlab-inst-row\" data-n=\""+r.n+"\" tabindex=\"0\" role=\"button\" aria-label=\"查看 "+esc(r.n)+" 全部学者\" onclick=\"dlabInstClick(this)\" style=\"border-left-color:"+c.color+"40\">";
    H+="<span class=\"dlab-inst-rank\">"+(i+1)+"</span>";
    H+="<span class=\"dlab-inst-name\" title=\""+esc(r.n)+"\">"+r.n+"</span>";
    H+="<div class=\"dlab-inst-bar\"><div class=\"dlab-inst-bar-fill\" style=\"width:"+Math.round(r.cnt/mx*100)+"%;background:"+c.color+"\"></div></div>";
    H+="<span class=\"dlab-inst-cnt\" style=\"color:"+c.color+"\">"+r.cnt+"人</span></div>";
  });
  return "<div class=\"dlab-sec-hd\"><h3>🏛 机构排行</h3><span class=\"dlab-sec-badge\" style=\"color:"+c.color+";border-color:"+c.color+"40\">"+rows.length+"所</span></div>"
    +"<div class=\"dlab-inst-list\">"+H+"</div>";
}
function dAll(Ss,c){
  var list=Ss.slice().sort(function(a,b){return (b.hats.length+b.hon.length)-(a.hats.length+a.hon.length);});
  var G="";list.forEach(function(s){G+=dCard(s,c.color);});
  return "<div class=\"dlab-sec-hd\"><h3>👥 全部学者</h3><span class=\"dlab-sec-badge\" style=\"color:"+c.color+";border-color:"+c.color+"40\">"+list.length+"位</span></div>"
    +"<div class=\"dlab-scholar-grid\">"+G+"</div>";
}
function dCard(s,ac){
  var tags="";
  s.hats.slice(0,2).forEach(function(h){tags+="<span class=\"sp-hat-pill\"><span class=\"sp-star\" aria-hidden=\"true\">\u2605</span>"+h.slice(0,10)+"</span>";});
  s.hon.filter(function(h){return !dictRoleLabel(h);}).slice(0,1).forEach(function(h){tags+="<span class=\"sp-hat-pill sp-hon-pill\">"+h.slice(0,12)+"</span>";});
  tags+=sourceRoleTags(s);
  var instLine=cardPlaceLine(s)||orgFull(s)||s.sourceName||"";
  return "<div class=\"dlab-scard\" data-id=\""+s.id+"\" tabindex=\"0\" role=\"button\" aria-label=\""+esc(s.n)+"，查看学者详情\" onclick=\"openCardById(this.dataset.id)\" style=\"border-left-color:"+ac+"40\">"
    +"<div class=\"dlab-scard-top\">"
    +"<div class=\"sci-avatar\" style=\"background:"+ac+"18;color:"+ac+"\">"+(s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i)+"</div>"
    +"<div class=\"dlab-scard-meta\"><div class=\"dlab-scard-name\">"+s.n+"</div>"
    +"<div class=\"dlab-scard-inst\">"+esc(instLine)+"</div></div></div>"
    +"<div class=\"dlab-scard-r\">📌 "+s.r+"</div>"
    +"<div class=\"dlab-scard-tags\">"+tags+"</div></div>";
}

/* ── 硕博学位点专栏渲染 ── */






/* ── 导航点击下拉 ── */
function navToggle(id){
  var panel=document.getElementById('ndp-'+id);
  var trigger=panel&&panel.previousElementSibling;
  var ov=document.getElementById('navOverlay');
  var alreadyOpen=panel&&panel.classList.contains('open');
  navCloseAll();
  if(!alreadyOpen&&panel){
    panel.classList.add('open');
    if(trigger){trigger.classList.add('open');trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',panel.id);}
    if(ov)ov.classList.add('show');
  }
}
function navCloseAll(){
  document.querySelectorAll('.ndd-p').forEach(function(p){p.classList.remove('open');});
  document.querySelectorAll('.ndd-t').forEach(function(t){t.classList.remove('open');t.setAttribute('aria-expanded','false');});
  var ov=document.getElementById('navOverlay');
  if(ov)ov.classList.remove('show');
}
function navGo(view){navCloseAll();go(view);}
function navGoScholars(kind){navCloseAll();if(kind==='youth'){go('youthscholar');return;}disc='';discGroup='';hat='';inst='';gender='';q='';role='';cat='';go('scholars');setTimeout(function(){var qEl=document.getElementById('qinp');var instEl=document.getElementById('fins');var catEl=document.getElementById('fcat');var genEl=document.getElementById('fgen');if(qEl)qEl.value='';if(instEl)instEl.value='';if(window.__cssdLazyOpts){window.__cssdLazyOpts.ensure('fcat');window.__cssdLazyOpts.ensure('fgen');}if(catEl)catEl.value='';if(genEl)genEl.value='';scholarsViewMode='grid';if(kind==='sus'){inst='\u4e0a\u6d77\u4f53\u80b2\u5927\u5b66';if(instEl)instEl.value='\u4e0a\u6d77\u4f53\u80b2\u5927\u5b66';}else if(kind==='female'){gender='female';if(genEl)genEl.value='female';}else if(kind==='leader'){role='dean';}else if(kind==='top'){hat='\u957f\u6c5f\u5b66\u8005';}else if(kind==='table'){scholarsViewMode='table';}renderSc();document.querySelectorAll('.view-btn').forEach(function(b){b.classList.toggle('on',b.dataset.v===scholarsViewMode);b.setAttribute('aria-pressed',String(b.dataset.v===scholarsViewMode));});},30);}
function navGoGradDisc(group){navCloseAll();var g=GRAD_DISC_GROUPS[group];if(!g)return;disc='';discGroup=group;hat='';inst='';gender='';q='';role='';cat='';prov='';sortMode='';_scholarsLimit=60;go('scholars');setTimeout(function(){var qEl=document.getElementById('qinp');var instEl=document.getElementById('fins');var catEl=document.getElementById('fcat');var genEl=document.getElementById('fgen');if(qEl)qEl.value='';if(instEl)instEl.value='';if(window.__cssdLazyOpts){window.__cssdLazyOpts.ensure('fcat');window.__cssdLazyOpts.ensure('fgen');}if(catEl)catEl.value='';if(genEl)genEl.value='';scholarsViewMode='grid';renderSc();var inf=document.getElementById('rinfo');if(inf)inf.innerHTML='\u5f53\u524d\u5b66\u79d1\uff1a<b>'+g.label+'</b> \u00b7 \u5171\u627e\u5230 <b>'+filt().length+'</b> \u4f4d\u5b66\u8005';document.querySelectorAll('.view-btn').forEach(function(b){b.classList.toggle('on',b.dataset.v===scholarsViewMode);b.setAttribute('aria-pressed',String(b.dataset.v===scholarsViewMode));});},30);}
function navGoInstCat(cat){
  navCloseAll();
  go('institutions');
  setTimeout(function(){
    var regionRow=document.getElementById('instRegionTabs');
    if(regionRow){
      var allRegion=regionRow.querySelector('[data-region="all"]');
      if(allRegion) allRegion.click();
    }
    var typeRow=document.getElementById('instTypeTabs');
    if(typeRow){
      var target=typeRow.querySelector('[data-cat="'+cat+'"]')||typeRow.querySelector('[data-cat="all"]');
      if(target) target.click();
    }
  },30);
}


/* ══ 多选对比 ══ */
var compareList=[];
function toggleCompare(id,e){
  if(e)e.stopPropagation();
  var idx=compareList.indexOf(id);
  if(idx>=0)compareList.splice(idx,1);
  else if(compareList.length<5)compareList.push(id);
  updateCompareBar();
  document.querySelectorAll('.cmp-btn').forEach(function(btn){
    var bid=parseInt(btn.dataset.sid);
    var active=compareList.includes(bid);
    btn.textContent=active?'\u2713 \u5df2\u9009':'\u2295 \u5bf9\u6bd4';
    btn.style.color=active?'#3F6B54':'';btn.style.borderColor=active?'rgba(63,107,84,.4)':'';btn.style.background=active?'rgba(63,107,84,.08)':'';
  });
}
function updateCompareBar(){
  var bar=document.getElementById('compareBar');if(!bar)return;
  bar.style.display=compareList.length>0?'flex':'none';
  var cnt=document.getElementById('compareCnt');
  if(cnt)cnt.innerHTML='<b style="color:#83662A">'+compareList.length+'</b>/5 \u4f4d\u5b66\u8005\u5df2\u9009';
}
function clearCompare(){
  compareList=[];updateCompareBar();
  document.querySelectorAll('.cmp-btn').forEach(function(b){b.textContent='\u2295 \u5bf9\u6bd4';b.style.color='';b.style.borderColor='';b.style.background='';});
}
function showCompareTable(){
  if(compareList.length<2){alert('\u8bf7\u81f3\u5c11\u9009\u62e92\u4f4d\u5b66\u8005');return;}
  var scholars=compareList.map(function(id){return S.find(function(s){return s.id===id;});}).filter(Boolean);
  var H='<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.81rem;">';
  H+='<thead><tr><th style="padding:9px 12px;background:#0a1530;color:#8A94A8;text-align:left;border-bottom:2px solid #1e2d50;min-width:80px;">\u7ef4\u5ea6</th>';
  scholars.forEach(function(s){H+='<th style="padding:9px 12px;background:#0a1530;color:#e2e8f0;text-align:left;border-bottom:2px solid #1e2d50;min-width:160px;"><div style="font-weight:700;">'+s.n+'</div><div style="font-size:.7rem;color:#64748b;" class="cssd-org-trunc" title="'+esc(orgFull(s))+'">'+esc(orgFull(s))+'</div></th>';});
  H+='</tr></thead><tbody>';
  var dims=[{l:'\u673a\u6784',f:function(s){return s.institution;}},{l:'\u804c\u79f0',f:function(s){return s.title||'\u2014';}},
    {l:'\u4eba\u624d\u8ba1\u5212',f:function(s){return s.hats.length?s.hats.map(function(h){return '<span style="padding:1px 5px;border-radius:3px;background:rgba(184,151,90,.1);color:#8A6D2F;font-size:.7rem;margin:1px;display:inline-block;">'+h+'</span>';}).join(''):'\u2014';}},
    {l:'\u5b66\u79d1',f:function(s){return s.dL||'\u2014';}},{l:'\u7814\u7a76\u9886\u57df',f:function(s){return s.r||'\u2014';}}
  ];
  dims.forEach(function(row,ri){
    var bg=ri%2===0?'rgba(255,255,255,.02)':'transparent';
    H+='<tr><td style="padding:9px 12px;background:'+bg+';color:#8A94A8;font-weight:600;font-size:.74rem;border-bottom:1px solid rgba(255,255,255,.05);">'+row.l+'</td>';
    scholars.forEach(function(s){H+='<td style="padding:9px 12px;background:'+bg+';color:#e2e8f0;border-bottom:1px solid rgba(255,255,255,.05);">'+row.f(s)+'</td>';});
    H+='</tr>';
  });
  H+='</tbody></table></div>';
  H+='<div style="display:flex;gap:8px;justify-content:flex-end;padding-top:12px;">';
  H+='<button onclick="exportCompareCSV()" style="padding:6px 14px;border-radius:7px;border:1px solid rgba(63,107,84,.3);color:#3F6B54;background:rgba(63,107,84,.07);cursor:pointer;font-family:inherit;font-size:.8rem;">\uD83D\uDCE5 \u5bfc\u51fa\u5bf9\u6bd4\u8868</button>';
  H+='<button onclick="clearCompare();closeMod();" style="padding:6px 14px;border-radius:7px;border:1px solid rgba(255,255,255,.1);color:#8A94A8;cursor:pointer;font-family:inherit;font-size:.8rem;">\u5173\u95ed</button>';
  H+='</div>';
  var mtp=document.getElementById('mtp');if(mtp)mtp.innerHTML='<div style="font-size:1rem;font-weight:700;color:#f0f4ff;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,.08);">\uD83D\uDCCA \u5b66\u8005\u5bf9\u6bd4\uff08'+scholars.length+'\u4eba\uff09</div>';
  var mb=document.getElementById('mb');if(mb)mb.innerHTML=H;
  var ov=document.getElementById('ov');if(ov)ov.classList.add('on');
}
function exportCompareCSV(){
  var scholars=compareList.map(function(id){return S.find(function(s){return s.id===id;});}).filter(Boolean);
  var bom=String.fromCharCode(0xFEFF);
  var csv=bom+'\u59d3\u540d,\u673a\u6784,\u804c\u79f0,\u5b66\u79d1\u65b9\u5411,\u4eba\u624d\u8ba1\u5212\n';
  csv+=scholars.map(function(s){return [s.n,s.institution,s.title||'',s.dL||'",'+s.hats.join(';')+'"'].join(',');}).join('\n');
  var blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='\u5b66\u8005\u5bf9\u6bd4.csv';document.body.appendChild(a);a.click();document.body.removeChild(a);
}

/* ══ 右键菜单 ══ */
var ctxMenu=null;
function showCtxMenu(e,sid){
  e.preventDefault();
  if(ctxMenu)ctxMenu.remove();
  var s=S.find(function(x){return x.id===sid;});if(!s)return;
  var x=Math.min(e.clientX,window.innerWidth-180);var y=Math.min(e.clientY,window.innerHeight-170);
  ctxMenu=document.createElement('div');
  ctxMenu.className='ctx-menu';
  ctxMenu.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;z-index:9000;background:#0A1B31;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:6px;min-width:158px;box-shadow:0 12px 40px rgba(0,0,0,.5);';
  var inCmp=compareList.includes(sid);
  var items=[
    ['\uD83D\uDC64','\u67e5\u770b\u8be6\u60c5',function(){openMod(s);}],
    [inCmp?'\u2713':'\u2295',inCmp?'\u79fb\u51fa\u5bf9\u6bd4':'\u52a0\u5165\u5bf9\u6bd4',function(){toggleCompare(sid,null);}],
    ['\uD83D\uDCCB','\u590d\u5236\u540d\u79f0+\u673a\u6784',function(){if(navigator.clipboard)navigator.clipboard.writeText(s.n+' '+s.institution).then(function(){showToast('\u5df2\u590d\u5236');});}],
    ['\uD83C\uDF10','\u6253\u5f00\u5b98\u65b9\u4e3b\u9875',function(){if(s.url)window.open(s.url,'_blank','noopener');else showToast('暂无可用官方链接');}],
  ];
  items.forEach(function(item){
    var div=document.createElement('div');div.className='ctx-item';
    div.innerHTML='<span>'+item[0]+'</span><span>'+item[1]+'</span>';
    div.addEventListener('click',function(){item[2]();if(ctxMenu){ctxMenu.remove();ctxMenu=null;}});
    ctxMenu.appendChild(div);
  });
  document.body.appendChild(ctxMenu);
  setTimeout(function(){document.addEventListener('click',function rmCtx(){if(ctxMenu){ctxMenu.remove();ctxMenu=null;}document.removeEventListener('click',rmCtx);},{once:true});},50);
}
function showToast(msg,type){
  var cc={success:['rgba(63,107,84,.3)','#3F6B54'],error:['rgba(162,59,78,.3)','#A23B4E']};
  var c=cc[type]||['rgba(184,151,90,.3)','#83662A'];
  var t=document.createElement('div');
  t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:rgba(10,20,48,.96);border:1px solid '+c[0]+';color:'+c[1]+';padding:8px 18px;border-radius:20px;font-size:.8rem;z-index:9999;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.3);';
  t.textContent=msg;document.body.appendChild(t);setTimeout(function(){t.remove();},2200);
}

/* ══ 视图切换 ══ */
var scholarsViewMode='grid';
function setScholarView(mode){
  scholarsViewMode=mode;
  document.querySelectorAll('.view-btn').forEach(function(b){b.classList.toggle('on',b.dataset.v===mode);b.setAttribute('aria-pressed',String(b.dataset.v===mode));});
  renderSc();
}

/* ══ 导出CSV ══ */
function exportCSV(){
  var rows=S.filter(function(s){
    if(q&&!(s.n+s.institution+s.r+s.dL).toLowerCase().includes(q.toLowerCase()))return false;
    if(inst&&s.institution!==inst)return false;
    if(cat&&s.disc!==cat)return false;
    if(gender&&s.g!==gender)return false;
    return true;
  });
  var bom=String.fromCharCode(0xFEFF);
  var hdr='\u59d3\u540d,\u673a\u6784,\u9662\u7cfb,\u804c\u79f0,\u5b66\u79d1\u65b9\u5411,\u7814\u7a76\u9886\u57df,\u4eba\u624d\u8ba1\u5212';
  var csv=bom+hdr+'\n';
  csv+=rows.map(function(s){return [s.n,s.institution,s.dept||'',s.title||'',s.dL||'','"'+(s.r||'').replace(/"/g,'""')+'"','"'+s.hats.join(';')+'"'].join(',');}).join('\n');
  var blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='\u4f53\u80b2\u5b66\u4eba.csv';
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  showToast('\u5df2\u5bfc\u51fa '+rows.length+' \u6761');
}

/* ══ 硕博学位点 ══ */
var NEW35_DATA=[
  {"n": "华北电力大学", "prov": "北京", "type": "综合", "lvl": "211", "url": "https://ty.ncepu.edu.cn/"},
  {"n": "河北工程大学", "prov": "河北", "type": "综合", "lvl": "", "url": "https://gongti.hebeu.edu.cn/"},
  {"n": "呼伦贝尔学院", "prov": "内蒙古", "type": "综合", "lvl": "", "url": "https://www.hlbec.edu.cn/"},
  {"n": "鞍山师范学院", "prov": "辽宁", "type": "师范", "lvl": "", "url": "https://ty.asnc.edu.cn/"},
  {"n": "吉林师范大学", "prov": "吉林", "type": "师范", "lvl": "", "url": "https://www.jlnu.edu.cn/tyxy/"},
  {"n": "华东理工大学", "prov": "上海", "type": "综合", "lvl": "211", "url": "https://tyx.ecust.edu.cn/"},
  {"n": "盐城师范学院", "prov": "江苏", "type": "师范", "lvl": "", "url": "https://ty.yctu.edu.cn/"},
  {"n": "河海大学", "prov": "江苏", "type": "综合", "lvl": "211", "url": "https://tyx.hhu.edu.cn/"},
  {"n": "南通大学", "prov": "江苏", "type": "综合", "lvl": "", "url": "https://tky.ntu.edu.cn/"},
  {"n": "淮阴师范学院", "prov": "江苏", "type": "师范", "lvl": "", "url": "https://sports.hytc.edu.cn/"},
  {"n": "绍兴文理学院", "prov": "浙江", "type": "综合", "lvl": "", "url": "https://tyxy.usx.edu.cn/"},
  {"n": "丽水学院", "prov": "浙江", "type": "综合", "lvl": "", "url": "http://jsjy.lsu.edu.cn/"},
  {"n": "蚌埠医科大学", "prov": "安徽", "type": "医学", "lvl": "", "url": "https://tyb.bbmu.edu.cn/"},
  {"n": "闽南师范大学", "prov": "福建", "type": "师范", "lvl": "", "url": "https://tyxy.mnnu.edu.cn/"},
  {"n": "莆田学院", "prov": "福建", "type": "综合", "lvl": "", "url": "https://www.ptu.edu.cn/tyxy/"},
  {"n": "东华理工大学", "prov": "江西", "type": "综合", "lvl": "", "url": "https://tyxy.ecut.edu.cn/"},
  {"n": "江西理工大学", "prov": "江西", "type": "综合", "lvl": "", "url": "https://tyyysxy.jxust.edu.cn/"},
  {"n": "上饶师范学院", "prov": "江西", "type": "师范", "lvl": "", "url": "https://tyx.sru.edu.cn/"},
  {"n": "井冈山大学", "prov": "江西", "type": "综合", "lvl": "", "url": "https://tyxy.jgsu.edu.cn/"},
  {"n": "山东航空学院", "prov": "山东", "type": "综合", "lvl": "", "url": "https://tyx.sdua.edu.cn/"},
  {"n": "安阳师范学院", "prov": "河南", "type": "师范", "lvl": "", "url": "https://tiyu.aynu.edu.cn/"},
  {"n": "南阳师范学院", "prov": "河南", "type": "师范", "lvl": "", "url": "https://www2.nynu.edu.cn/yuanxi/ty/"},
  {"n": "湖北文理学院", "prov": "湖北", "type": "综合", "lvl": "", "url": "https://tyxy.hbuas.edu.cn/"},
  {"n": "湖南工商大学", "prov": "湖南", "type": "综合", "lvl": "", "url": "https://sports.hutb.edu.cn/"},
  {"n": "肇庆学院", "prov": "广东", "type": "综合", "lvl": "", "url": "https://peh.zqu.edu.cn/"},
  {"n": "嘉应学院", "prov": "广东", "type": "综合", "lvl": "", "url": "https://tiyu.jyu.edu.cn/"},
  {"n": "深圳大学", "prov": "广东", "type": "综合", "lvl": "", "url": "https://pes.szu.edu.cn/"},
  {"n": "广东工业大学", "prov": "广东", "type": "综合", "lvl": "211", "url": "https://tyb.gdut.edu.cn/"},
  {"n": "广西科技大学", "prov": "广西", "type": "综合", "lvl": "", "url": "https://www.gxust.edu.cn/tyxy/"},
  {"n": "成都理工大学", "prov": "四川", "type": "综合", "lvl": "", "url": "https://tyxy.cdut.edu.cn/"},
  {"n": "西南科技大学", "prov": "四川", "type": "综合", "lvl": "", "url": "https://www.swust.edu.cn/"},
  {"n": "遵义医科大学", "prov": "贵州", "type": "医学", "lvl": "", "url": "https://spe.zmu.edu.cn/"},
  {"n": "铜仁学院", "prov": "贵州", "type": "综合", "lvl": "", "url": "https://www.gztrc.edu.cn/djkxy/"},
  {"n": "玉溪师范学院", "prov": "云南", "type": "师范", "lvl": "", "url": "https://ty.yxnu.edu.cn/"},
  {"n": "西安电子科技大学", "prov": "陕西", "type": "综合", "lvl": "211", "url": "https://tyb.xidian.edu.cn/"}
];
var dpActiveTab='';
function renderDegreePoint(){
  var dn=document.getElementById('dpKpiPhd');var dd=document.getElementById('dpKpiDual');
  if(PHD_INSTS&&dn)dn.textContent=PHD_INSTS.length+'\u6240';
  if(PHD_INSTS&&dd)dd.textContent=PHD_INSTS.filter(function(p){return p.phdAcad&&p.phdProf;}).length+'\u6240';
  dpActiveTab='';dpTab('master');
}
function dpTab(tab){
  var container=document.getElementById('dpContainer');if(!container)return;
  var tabs={master:'dpTabA',phd:'dpTabB',timeline:'dpTabC'};
  Object.keys(tabs).forEach(function(k){
    var el=document.getElementById(tabs[k]);if(!el)return;
    if(k===tab){el.style.background='rgba(16,33,63,.08)';el.style.color='#10213F';el.style.fontWeight='600';el.setAttribute('aria-pressed','true');}
    else{el.style.background='transparent';el.style.color='#5A6575';el.style.fontWeight='500';el.setAttribute('aria-pressed','false');}
  });
  if(dpActiveTab===tab)return;dpActiveTab=tab;
  if(tab==='master')container.innerHTML=dpBuildMaster();
  else if(tab==='phd')container.innerHTML=dpBuildPhd();
  else container.innerHTML=dpBuildTimeline();
}
function dpBuildMaster(){
  var stats=[
    {n:'招生总数',v:'216所',c:'#1E3550',i:'🏫'},
    {n:'A类',v:'172所',c:'#3D5A80',i:'📍'},
    {n:'B类',v:'44所',c:'#8A94A8',i:'📍'},
    {n:'985',v:'24所',c:'#A23B4E',i:'🔴'},
    {n:'211',v:'38所',c:'#A66030',i:'🟠'},
    {n:'体育类',v:'14所',c:'#83662A',i:'🏆'},
    {n:'师范类',v:'54所',c:'#3F6B54',i:'🎓'},
    {n:'综合类',v:'137所',c:'#1E3550',i:'🏛'},
    {n:'2024新增',v:'+35所',c:'#8A6D2F',i:'✨'}
  ];
  var sLink='https://yz.chsi.com.cn/zyk/';
  var H='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:10px;margin-bottom:20px;">';
  stats.forEach(function(item){
    H+='<a href="'+sLink+'" target="_blank" rel="noopener" class="dp-stat-card" style="border-left:3px solid '+item.c+';">';
    H+='<div style="font-size:1.1rem;margin-bottom:3px;">'+item.i+'</div>';
    H+='<div style="font-family:DM Mono,monospace;font-size:1rem;font-weight:700;color:'+item.c+';">'+item.v+'</div>';
    H+='<div style="font-size:.63rem;color:#64748b;margin-top:2px;">'+item.n+'</div></a>';
  });
  H+='</div>';
  H+='<div style="background:rgba(184,151,90,.05);border:1px solid rgba(184,151,90,.15);border-radius:10px;padding:12px;margin-bottom:18px;">';
  H+='<div style="font-size:.7rem;font-weight:700;color:#83662A;margin-bottom:6px;">📡 官方查询渠道</div>';
  H+='<div style="display:flex;gap:8px;flex-wrap:wrap;">';
  H+='<a href="https://yz.chsi.com.cn/" target="_blank" rel="noopener" style="font-size:.72rem;color:#3D5A80;text-decoration:none;padding:3px 9px;border-radius:5px;background:rgba(61,90,128,.08);border:1px solid rgba(61,90,128,.2);">🔗 研招信息网</a>';
  H+='<a href="http://www.cdgdc.edu.cn/" target="_blank" rel="noopener" style="font-size:.72rem;color:#1E3550;text-decoration:none;padding:3px 9px;border-radius:5px;background:rgba(61,90,128,.08);border:1px solid rgba(61,90,128,.2);">🔗 教育部学位中心</a>';
  H+='</div></div>';
  H+='<div style="background:#ffffff05;border:1px solid rgba(184,151,90,.2);border-radius:12px;padding:14px;">';
  H+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #ffffff0a;">';
  H+='<span>✨</span>';
  H+='<div style="font-weight:700;color:#8A6D2F;font-size:.9rem;">2024年新增体育硕士专业学位授权点</div>';
  H+='<span style="font-family:DM Mono,monospace;font-size:.68rem;color:#64748b;margin-left:auto;">35所</span></div>';
  H+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:7px;">';
  NEW35_DATA.forEach(function(inst){
    var clr=inst.lvl==='985'?'#A23B4E':inst.lvl==='211'?'#A66030':inst.type==='师范'?'#3F6B54':inst.type==='医学'?'#A23B4E':'#1E3550';
    var ico=inst.type==='师范'?'🏫':inst.type==='医学'?'🏥':'🏛';
    var instUrl=inst.url||'#';
    H+='<a href="'+instUrl+'" target="_blank" rel="noopener" class="dp-new35-card">';
    H+='<span>'+ico+'</span><div>';
    H+='<div style="font-size:.8rem;font-weight:600;color:#e2e8f0;">'+inst.n+'</div>';
    H+='<div style="font-size:.62rem;color:#64748b;">'+inst.prov;
    if(inst.lvl)H+=' <span style="color:'+clr+';font-weight:700;">'+inst.lvl+'</span>';
    H+=' <span style="color:#8A6D2F;font-weight:700;">NEW</span></div></div></a>';
  });
  H+='</div></div>';return H;
}
function dpBuildPhd(){
  if(!PHD_INSTS||!PHD_INSTS.length)return '<div style="padding:40px;text-align:center;color:#64748b;">\u6570\u636e\u52a0\u8f7d\u4e2d</div>';
  var iCnt={};S.forEach(function(s){iCnt[s.institution]=(iCnt[s.institution]||0)+1;});
  var ro={'A+':1,'A':2,'A-':3,'B+':4,'B':5,'B-':6};
  var list=PHD_INSTS.slice().sort(function(a,b){return (ro[a.rank4]||99)-(ro[b.rank4]||99);});
  var H='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;">';
  list.forEach(function(p){
    var isDual=p.phdAcad&&p.phdProf;var lc=isDual?'#3D5A80':p.phdProf?'#8A6D2F':'#1E3550';
    var sc_cnt=iCnt[p.n]||0;
    H+='<div style="background:#ffffff05;border:1px solid #ffffff0e;border-radius:10px;padding:13px;border-left:3px solid '+lc+';">';
    H+='<div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:7px;">';
    H+='<div style="font-weight:600;font-size:.88rem;flex:1;">';
    H+='<a href="'+(p.szdwUrl||p.url||'#')+'" target="_blank" rel="noopener" style="color:#e2e8f0;text-decoration:none;transition:color .15s;" onmouseover="this.style.color=\'#D9BD84\'" onmouseout="this.style.color=\'#e2e8f0\'">'+p.n+'</a>';
    H+='</div>';
    if(p.rank4)H+='<span style="padding:2px 6px;border-radius:4px;font-size:.63rem;font-weight:700;background:rgba(184,151,90,.1);color:#B8975A;border:1px solid rgba(184,151,90,.25);">'+p.rank4+'</span>';
    H+='</div><div style="font-size:.67rem;color:#8A94A8;margin-bottom:6px;">'+p.note+'</div>';
    H+='<div style="display:flex;gap:5px;flex-wrap:wrap;">';
    if(isDual)H+='<span style="padding:2px 6px;border-radius:3px;font-size:.63rem;background:rgba(63,107,84,.1);color:#3F6B54;border:1px solid rgba(63,107,84,.25);">\u2295\u53cc\u6388\u6743</span>';
    if(p.phdAcad)H+='<span style="font-size:.63rem;color:#64748b;">\u5b66\u535a'+p.phdAcad+'</span>';
    if(p.phdProf)H+='<span style="font-size:.63rem;color:#64748b;">\u4e13\u535a'+p.phdProf+'</span>';
    H+='</div>';
    H+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px;align-items:center;">';
    if(p.szdwUrl)H+='<a href="'+p.szdwUrl+'" target="_blank" rel="noopener" style="font-size:.68rem;color:#3F6B54;text-decoration:none;border:1px solid rgba(63,107,84,.28);border-radius:5px;padding:2px 7px;">体育学院 ↗</a>';
    if(p.url)H+='<a href="'+p.url+'" target="_blank" rel="noopener" style="font-size:.68rem;color:#3D5A80;text-decoration:none;border:1px solid rgba(61,90,128,.2);border-radius:5px;padding:2px 7px;">学校官网</a>';
    if(sc_cnt>0)H+='<span data-n="'+p.n+'" tabindex="0" role="button" aria-label="查看 '+esc(p.n)+' 全部学者" onclick="filterToInst(this.dataset.n)" style="font-size:.68rem;color:#83662A;cursor:pointer;border:1px solid rgba(184,151,90,.18);border-radius:5px;padding:2px 7px;">\uD83D\uDCCB '+sc_cnt+'\u4f4d \u2192</span>';
    H+='</div>';
    H+='</div>';
  });
  H+='</div>';return H;
}
function dpBuildTimeline(){
  if(!PHD_INSTS||!PHD_INSTS.length)return '<div style="padding:40px;text-align:center;color:#64748b;">\u6570\u636e\u52a0\u8f7d\u4e2d</div>';
  var byYear={};
  PHD_INSTS.forEach(function(p){var yr=p.phdAcad?p.phdAcad:(p.phdProf||0);if(!byYear[yr])byYear[yr]=[];byYear[yr].push(p);});
  var years=Object.keys(byYear).map(Number).sort(function(a,b){return a-b;});
  var H='<div style="display:flex;flex-direction:column;">';
  years.forEach(function(yr){
    var items=byYear[yr];
    H+='<div style="display:flex;"><div style="width:76px;flex-shrink:0;font-family:DM Mono,monospace;font-size:.76rem;color:#1E3550;font-weight:700;padding:10px 10px 10px 0;text-align:right;border-right:2px solid rgba(30,53,80,.3);">'+yr+'</div>';
    H+='<div style="padding:8px 0 8px 14px;display:flex;flex-wrap:wrap;gap:5px;flex:1;">';
    items.forEach(function(p){
      var isDual=p.phdAcad&&p.phdProf;
      H+='<span data-n="'+p.n+'" tabindex="0" role="button" aria-label="查看 '+esc(p.n)+' 全部学者" onclick="filterToInst(this.dataset.n)" style="padding:3px 9px;border-radius:5px;font-size:.72rem;cursor:pointer;'+(isDual?'background:rgba(63,107,84,.1);border:1px solid rgba(63,107,84,.2);color:#3F6B54;':'background:rgba(30,53,80,.1);border:1px solid rgba(30,53,80,.2);color:#C7D0DC;')+'">'+p.n+(p.rank4?'<span style="font-size:.58rem;margin-left:2px;opacity:.65">'+p.rank4+'</span>':'')+'</span>';
    });
    H+='</div></div>';
  });
  H+='</div>';return H;
}


/* ── 地图模式 ── */
var _mapOpen=false;
function toggleInstMap(){
  _mapOpen=!_mapOpen;
  var c=document.getElementById('instMapContainer');
  var b=document.getElementById('mapViewBtn');
  if(c){
    c.style.display=_mapOpen?'block':'none';
    if(_mapOpen){
      initMapRegionList();
      // 地图出现动画
      c.style.animation='none';c.offsetHeight;c.style.animation='vIn .3s ease';
    }
  }
  if(b){
    b.style.background=_mapOpen?'rgba(184,151,90,.16)':'rgba(184,151,90,.08)';
    b.innerHTML=_mapOpen?'✕ 关闭地图':'地图模式';
    b.setAttribute('aria-expanded',_mapOpen?'true':'false');
  }
}
function initMapRegionList(){
  var el=document.getElementById('mapRegionList');
  if(!el||el.dataset.init) return;
  el.dataset.init='1';
  var REGS=[
    {k:'华北',icon:'',c:'#3D5A80',cnt:23,provs:'北京·天津·河北·山西·内蒙'},
    {k:'东北',icon:'',c:'#5B7A9E',cnt:12,provs:'辽宁·吉林·黑龙江'},
    {k:'华东',icon:'',c:'#3F6B54',cnt:34,provs:'沪·苏·浙·皖·闽·赣·鲁'},
    {k:'华中',icon:'',c:'#A23B4E',cnt:17,provs:'河南·湖北·湖南'},
    {k:'华南',icon:'',c:'#A66030',cnt:7, provs:'广东·广西·海南'},
    {k:'西南',icon:'',c:'#3F6B54',cnt:8, provs:'渝·川·黔·滇·藏'},
    {k:'西北',icon:'',c:'#5B6B8E',cnt:8, provs:'陕·甘·青·宁·新'},
  ];
  el.innerHTML=REGS.map(function(r){
    return '<div class="map-list-row" data-region="'+r.k+'" tabindex="0" role="button" aria-label="按地区筛选：'+esc(r.k)+'" onclick="mapClickRegion(this.dataset.region)" style="display:grid;grid-template-columns:26px 1fr auto;align-items:center;gap:7px;padding:7px 9px;border-radius:8px;cursor:pointer;border:1px solid transparent;margin-bottom:3px;transition:all .12s;">'
      +'<div style="width:26px;height:26px;border-radius:7px;background:'+r.c+';display:flex;align-items:center;justify-content:center;width:10px;height:10px;padding:0;border-radius:2px;flex-shrink:0;" aria-hidden="true"></div>'
      +'<div><div style="font-size:.79rem;font-weight:700;color:'+r.c+';">'+r.k+'</div>'
      +'<div style="font-size:.6rem;color:#64748b;margin-top:1px;">'+r.provs+'</div></div>'
      +'<div style="font-family:DM Mono,monospace;font-size:.95rem;font-weight:700;color:'+r.c+';">'+r.cnt+'<span style="font-size:.6rem;opacity:.55;font-weight:400;">所</span></div>'
      +'</div>';
  }).join('');
}
function mapClickRegion(region){
  // 高亮地图区域
  document.querySelectorAll('.map-region').forEach(function(g){g.classList.remove('active-reg');});
  if(region!=='all'){var activeG=document.getElementById('map-'+region);if(activeG)activeG.classList.add('active-reg');}
  document.querySelectorAll('.map-region').forEach(function(g){
    g.style.opacity=region==='all'?'':( g.id==='map-'+region?'1':'0.35');
  });
  // 高亮列表行
  document.querySelectorAll('.map-list-row').forEach(function(row){
    var isActive=region==='all'||row.dataset.region===region;
    row.style.background=isActive?'rgba(255,255,255,.06)':'transparent';
    row.style.borderColor=isActive?'rgba(255,255,255,.1)':'transparent';
  });
  // 同步地区Tab
  var regionRow=document.getElementById('instRegionTabs');
  if(regionRow){
    regionRow.querySelectorAll('.l1-tab').forEach(function(b){
      b.classList.remove('on');
      if(b.dataset.region===region||(region==='all'&&b.dataset.region==='all')) b.classList.add('on');
    });
    // 触发筛选
    var target=regionRow.querySelector('[data-region="'+region+'"]');
    if(target) target.click();
  }
}


/* ══ 专业目录功能 ══ */
var MAJORS_DATA=[{"code":"040201","name":"体育教育","tag":"","disc":"pe","desc":"培养掌握体育教育基本理论、技能，能在各级各类学校从事体育教学、训练、科研的专门人才。修业4年，授教育学学士学位。","color":"#3D5A80","icon":"🏫","keyFields":["学校体育学","体育课程论","运动技能教学","体育教育心理学"]},{"code":"040202K","name":"运动训练","tag":"K","disc":"train","desc":"培养具备系统运动训练理论与实践能力，能在专业队、体校等从事运动训练工作的专门人才。设置限制，含注册运动员招生资格。","color":"#B8975A","icon":"🏃","keyFields":["运动训练学","竞技体能","专项理论与实践","运动医学基础"]},{"code":"040203","name":"社会体育指导与管理","tag":"","disc":"mgmt","desc":"培养能在社区、企事业单位、健身俱乐部等从事大众体育指导和体育管理工作的应用型人才。修业4年，授教育学学士学位。","color":"#3F6B54","icon":"🏊","keyFields":["大众体育学","体育俱乐部管理","健身指导","群众体育政策"]},{"code":"040204K","name":"武术与民族传统体育","tag":"K","disc":"trad","desc":"培养具备武术与民族传统体育理论与实践能力的专门人才，传承与弘扬中华传统体育文化。","color":"#A23B4E","icon":"🥋","keyFields":["武术理论与实践","民族体育学","太极拳推手","民族传统体育史"]},{"code":"040205","name":"运动人体科学","tag":"","disc":"sci","desc":"综合运用生物学、医学及体育学知识，研究人体运动规律的交叉学科。可授理学或教育学学士学位。","color":"#3D5A80","icon":"🔬","keyFields":["运动生理学","运动生物化学","人体解剖学","运动生物力学"]},{"code":"040206T","name":"运动康复","tag":"T","disc":"rehab","desc":"培养运用现代康复技术和运动疗法，对运动损伤及功能障碍进行预防、评估与康复治疗的专业人才。可授教育学或理学学士学位。","color":"#3F6B54","icon":"🏥","keyFields":["运动损伤康复","康复医学基础","运动疗法","肌肉骨骼评估"]},{"code":"040207T","name":"休闲体育","tag":"T","disc":"mgmt","desc":"培养能规划、组织和指导休闲体育活动，服务于体育旅游和康养产业的应用型人才。","color":"#1E3550","icon":"🌄","keyFields":["休闲体育学","体育旅游规划","户外运动指导","休闲产业管理"]},{"code":"040208T","name":"体能训练","tag":"T","disc":"train","desc":"专门培养掌握科学体能训练理论与方法，为运动员和大众提供体能优化方案的专业人才。","color":"#A66030","icon":"💪","keyFields":["体能训练理论","抗阻训练方法","能量系统训练","运动表现测试"]},{"code":"040209T","name":"冰雪运动","tag":"T","disc":"train","desc":"培养冰雪运动专项人才，推动冰雪产业发展。2022年北京冬奥会背景下加快建设。","color":"#5B7A9E","icon":"⛷","keyFields":["冰雪项目技术","冰雪产业管理","冬季运动生理","冰雪场地管理"]},{"code":"040210TK","name":"电子竞技运动与管理","tag":"TK","disc":"mgmt","desc":"新兴专业，培养电子竞技赛事运营、战队管理、转播制作等综合型人才。","color":"#1E3550","icon":"🎮","keyFields":["电竞赛事运营","游戏产业分析","媒体传播","电竞战队管理"]},{"code":"040211TK","name":"智能体育工程","tag":"TK","disc":"eng","desc":"融合人工智能、大数据与体育科学的交叉专业，研发体育科技产品与系统。可授教育学或工学学士学位。","color":"#3D5A80","icon":"🤖","keyFields":["体育大数据分析","运动传感技术","AI辅助训练","体育装备设计"]},{"code":"040212TK","name":"体育旅游","tag":"TK","disc":"mgmt","desc":"培养能策划、开发和运营体育旅游产品，推动体旅融合发展的专业人才。","color":"#3F6B54","icon":"🏔","keyFields":["体育旅游规划","户外探险管理","赛事旅游运营","体旅产业政策"]},{"code":"040213T","name":"运动能力开发","tag":"T","disc":"sci","desc":"以运动科学为基础，聚焦青少年运动能力培养与评价，服务学校体育和大众健身。可授教育学或理学学士学位。","color":"#D9BD84","icon":"🧠","keyFields":["运动能力测评","青少年体能发展","动作发展规律","运动处方制订"]},{"code":"040214TK","name":"足球运动","tag":"TK","disc":"train","desc":"以足球项目为核心，培养足球教练、裁判、赛事运营等方向的专门人才。","color":"#3F6B54","icon":"⚽","keyFields":["足球技战术","足球教练理论","足球赛事组织","青训体系建设"]},{"code":"040215TK","name":"马术运动与管理","tag":"TK","disc":"mgmt","desc":"培养马术教练、赛事管理和马术产业运营人才，推动马术运动普及。","color":"#8A6D2F","icon":"🐎","keyFields":["马术基础技术","马匹饲养管理","马术赛事运营","骑手培训体系"]},{"code":"040216T","name":"体育康养","tag":"T","disc":"rehab","desc":"融合体育运动与健康养生，服务中老年群体和慢病康复，是体医融合的新兴方向。","color":"#4E6B3F","icon":"🌿","keyFields":["慢病运动干预","中医体育养生","康养方案设计","运动医学基础"]},{"code":"040217TK","name":"航空运动","tag":"TK","disc":"train","desc":"培养滑翔、跳伞、热气球等航空体育项目的专门人才，推动航空运动产业发展。","color":"#5B7A9E","icon":"🪂","keyFields":["航空运动理论","飞行安全管理","航空体育法规","赛事运营管理"]},{"code":"040218TK","name":"太极拳","tag":"TK","disc":"trad","desc":"专注太极拳传承与推广，培养太极拳教学、竞赛和文化传播的专业人才。","color":"#C08383","icon":"☯","keyFields":["太极拳技术体系","太极拳理论","健身气功","太极文化传播"]},{"code":"040219TK","name":"户外运动","tag":"TK","disc":"outdoor","desc":"以登山、攀岩、皮划艇、野外探险、自然教育为核心，培养户外运动指导、安全管理与产业运营人才。中国地质大学为全国主要培养基地，设有国家级一流本科专业建设点。","color":"#3F6B54","icon":"🏔","keyFields":["户外运动指导","攀岩与登山技术","野外生存技能","户外安全管理"]}];
var mcActiveTag='all';
var mcActiveCode=null;

function renderMajorCat(){
  // 统计KPI
  var totalScholars=new Set();
  var totalInsts=new Set();
  MAJORS_DATA.forEach(function(m){
    var disc=m.disc;
    S.filter(function(s){return s.disc===disc;}).forEach(function(s){
      totalScholars.add(s.id);
      totalInsts.add(s.institution);
    });
  });
  var kpiS=document.getElementById('mcKpiScholar');
  var kpiI=document.getElementById('mcKpiInst');
  if(kpiS) kpiS.textContent=totalScholars.size+'人';
  if(kpiI) kpiI.textContent=totalInsts.size+'所';
  mcRenderGrid(MAJORS_DATA);
}

function mcFilter(){
  var q=(document.getElementById('mcSearch')||{}).value||'';
  var filtered=MAJORS_DATA.filter(function(m){
    var matchQ=!q||m.code.includes(q)||m.name.includes(q)||m.desc.includes(q);
    var matchTag=mcActiveTag==='all'||m.tag===mcActiveTag||(mcActiveTag==='TK'&&m.tag==='TK');
    return matchQ&&matchTag;
  });
  mcRenderGrid(filtered);
}

function mcTagClick(btn,tag){
  mcActiveTag=tag;
  document.querySelectorAll('.mc-tag').forEach(function(b){b.classList.toggle('on',b===btn);b.setAttribute('aria-pressed',b===btn?'true':'false');});
  mcFilter();
}

function mcClose(){
  var d=document.getElementById('mcDetail');
  if(d)d.style.display='none';
  document.querySelectorAll('.mc-card').forEach(function(c){c.classList.remove('active');});
  mcActiveCode=null;
}
function mcJumpDisc(disc){
  go('scholars');
  setTimeout(function(){if(window.__cssdLazyOpts)window.__cssdLazyOpts.ensure('fcat');var el=document.getElementById('fcat');if(el){el.value=disc;cat=disc;renderSc();}},150);
}
function mcRenderGrid(list){
  var grid=document.getElementById('mcGrid');
  if(!grid) return;
  var detail=document.getElementById('mcDetail');
  if(detail) detail.style.display='none';
  mcActiveCode=null;
  document.querySelectorAll('.mc-card').forEach(function(c){c.classList.remove('active');});
  var H='';
  list.forEach(function(m){
    var scholars=S.filter(function(s){return s.disc===m.disc;});
    var instSet=new Set(scholars.map(function(s){return s.institution;}));
    var tagLabel='';
    if(m.tag){
      var tc=m.tag==='K'?'rgba(30,53,80,.15)':m.tag==='TK'?'rgba(184,151,90,.15)':'rgba(63,107,84,.15)';
      var tt=m.tag==='K'?'#3D5A80':m.tag==='TK'?'#8A6D2F':'#3F6B54';
      tagLabel='<span class="mc-badge" style="background:'+tc+';color:'+tt+'">'+m.tag+'</span>';
    }
    H+='<div class="mc-card" data-code="'+m.code+'" tabindex="0" role="button" aria-label="'+esc(m.name)+'，展开详情" onclick="mcClickCard(this)" style="border-top:3px solid '+m.color+';cursor:pointer;">';
    H+='<div class="mc-code">'+m.code+'</div>';
    H+='<div class="mc-name">'+m.icon+' '+m.name+tagLabel+'</div>';
    H+='<div style="font-size:.72rem;color:#64748b;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">'+m.desc+'</div>';
    H+='<div class="mc-fields">';
    m.keyFields.forEach(function(f){H+='<span class="mc-field-chip">'+f+'</span>';});
    H+='</div>';
    H+='<div class="mc-stats"><div class="mc-stat">&#x1F3EB; <b>'+instSet.size+'</b>所</div><div class="mc-stat">&#x1F464; <b>'+scholars.length+'</b>位</div></div>';
    H+='<div style="margin-top:8px;font-size:.7rem;color:'+m.color+';opacity:.75;">点击展开详情 &#x2192;</div>';
    H+='</div>';
  });
  grid.innerHTML=H||'<div style="text-align:center;padding:40px;color:#64748b;">没有找到匹配专业</div>';
}
function mcClickCard(cardEl){
  var code=cardEl.dataset.code;
  if(!code) return;
  if(mcActiveCode===code){mcClose();return;}
  var major=MAJORS_DATA.find(function(m){return m.code===code;});
  if(!major) return;
  var scholars=S.filter(function(s){return s.disc===major.disc;});
  var instMap={};
  scholars.forEach(function(s){
    if(!instMap[s.institution])instMap[s.institution]=[];
    instMap[s.institution].push(s);
  });
  document.querySelectorAll('.mc-card').forEach(function(c){c.classList.remove('active');});
  cardEl.classList.add('active');
  mcActiveCode=code;
  mcBuildDetail(major,scholars,instMap);
}
function mcBuildDetail(major,scholars,instMap){
  var detail=document.getElementById('mcDetail');
  if(!detail) return;
  var instList=Object.keys(instMap);
  var instsSorted=Object.entries(instMap).sort(function(a,b){return b[1].length-a[1].length;});
  var sorted=scholars.slice().sort(function(a,b){return b.hats.length-a.hats.length;});
  var eliteCnt=sorted.filter(function(s){return s.hats&&s.hats.length;}).length;
  var deanCnt=sorted.filter(function(s){return s.role==='dean'||s.role==='vp';}).length;
  var H='';
  H+='<div class="mc-detail-hd">';
  H+='<div style="width:48px;height:48px;border-radius:12px;background:'+major.color+'18;border:1px solid '+major.color+'30;display:flex;align-items:center;justify-content:center;font-size:1.6rem;flex-shrink:0;">'+major.icon+'</div>';
  H+='<div style="flex:1;min-width:0;"><div style="font-family:Noto Serif SC,serif;font-size:1.05rem;font-weight:800;color:'+major.color+';">'+major.name;
  if(major.tag)H+='<span style="font-size:.7rem;margin-left:6px;padding:1px 6px;border-radius:3px;background:'+major.color+'18;color:'+major.color+'">'+major.tag+'</span>';
  H+='</div><div style="font-family:DM Mono,monospace;font-size:.72rem;color:#64748b;margin-top:2px;">'+major.code+'</div></div>';
  H+='<button onclick="mcClose()" style="padding:5px 12px;border-radius:7px;border:1px solid rgba(255,255,255,.1);background:transparent;color:#8A94A8;cursor:pointer;font-size:.76rem;flex-shrink:0;font-family:inherit;">&#x2715; 收起</button>';
  H+='</div>';
  H+='<div style="font-size:.78rem;color:#8A94A8;line-height:1.65;padding:10px 14px;background:rgba(255,255,255,.03);border-radius:8px;border-left:3px solid '+major.color+'40;margin-bottom:14px;">'+major.desc+'</div>';
  H+='<div style="margin-bottom:14px;"><div style="font-size:.68rem;font-weight:700;letter-spacing:.08em;color:#64748b;text-transform:uppercase;margin-bottom:6px;">核心知识领域</div><div style="display:flex;gap:6px;flex-wrap:wrap;">';
  major.keyFields.forEach(function(f){H+='<span style="padding:4px 11px;border-radius:5px;font-size:.73rem;background:'+major.color+'12;border:1px solid '+major.color+'25;color:'+major.color+';">'+f+'</span>';});
  H+='</div></div>';
  H+='<div style="display:flex;gap:16px;margin-bottom:16px;padding:10px 16px;background:rgba(255,255,255,.03);border-radius:8px;border:1px solid rgba(255,255,255,.06);">';
  var kpis=[{v:instList.length,l:'开设院校',c:major.color},{v:scholars.length,l:'关联学者',c:'#3D5A80'},{v:eliteCnt,l:'人才计划',c:'#8A6D2F'},{v:deanCnt,l:'院长/校长',c:'#A23B4E'}];
  kpis.forEach(function(kpi){
    H+='<div style="text-align:center;padding:0 8px;"><div style="font-family:DM Mono,monospace;font-size:1.4rem;font-weight:700;color:'+kpi.c+';">'+kpi.v+'</div><div style="font-size:.62rem;color:#64748b;margin-top:1px;">'+kpi.l+'</div></div>';
  });
  H+='</div>';
  H+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">';
  H+='<div><div style="font-size:.72rem;font-weight:700;color:#8A94A8;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px;">&#x1F3EB; 开设院校（'+instList.length+'所）</div>';
  H+='<div style="display:flex;flex-wrap:wrap;gap:5px;max-height:230px;overflow-y:auto;padding-right:4px;">';
  instsSorted.forEach(function(e){
    H+='<span class="mc-inst-chip" data-inst="'+e[0]+'" tabindex="0" role="button" aria-label="查看 '+esc(e[0])+' 全部学者" onclick="filterToInst(this.dataset.inst)">'+e[0]+'<span style="font-family:DM Mono,monospace;font-size:.58rem;opacity:.6;margin-left:3px;">'+e[1].length+'人</span></span>';
  });
  H+='</div>';
  H+='<div style="margin-top:8px;"><span data-disc="'+major.disc+'" tabindex="0" role="button" aria-label="筛选此学科全部学者" onclick="mcJumpDisc(this.dataset.disc)" style="font-size:.71rem;color:#83662A;cursor:pointer;">&#x2192; 筛选此学科全部学者</span></div></div>';
  H+='<div><div style="font-size:.72rem;font-weight:700;color:#8A94A8;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px;">&#x1F464; 关联学者（'+scholars.length+'位）</div>';
  H+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;max-height:230px;overflow-y:auto;padding-right:4px;">';
  sorted.slice(0,24).forEach(function(s){
    H+='<div class="mc-scholar-chip" data-id="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+(s.institution?'，'+esc(s.institution):'')+'，查看学者详情" onclick="openCardById(this.dataset.id)">';
    H+='<div style="display:flex;align-items:center;gap:5px;">';
    H+='<div style="width:22px;height:22px;border-radius:5px;background:'+s.c+'22;color:'+s.c+';display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:700;flex-shrink:0;">'+(s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i)+'</div>';
    H+='<div style="min-width:0;"><div style="font-size:.77rem;font-weight:600;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+s.n+'</div>';
    H+='<div style="font-size:.6rem;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" class="cssd-org-trunc" title="'+esc(orgFull(s))+'">'+esc(orgFull(s))+'</div></div></div>';
    if(s.hats&&s.hats.length)H+='<div style="font-size:.59rem;color:#8A6D2F;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">&#x2B50; '+s.hats[0]+'</div>';
    H+='</div>';
  });
  H+='</div>';
  if(scholars.length>24)H+='<div style="margin-top:6px;font-size:.7rem;color:#64748b;">还有'+(scholars.length-24)+'位 <span data-disc="'+major.disc+'" tabindex="0" role="button" aria-label="查看全部该学科学者" onclick="mcJumpDisc(this.dataset.disc)" style="color:#83662A;cursor:pointer;">查看全部 &#x2192;</span></div>';
  H+='</div></div>';
  detail.innerHTML=H;
  detail.style.display='block';
  setTimeout(function(){detail.scrollIntoView({behavior:'smooth',block:'nearest'});},80);
}


/* mcShowDetail replaced */

// 学科筛选快捷函数
function filterDisc(disc){
  go('scholars');
  setTimeout(function(){
    if(window.__cssdLazyOpts)window.__cssdLazyOpts.ensure('fcat');
    var catEl=document.getElementById('fcat');
    if(catEl){catEl.value=disc;cat=disc;renderSc();}
  },100);
}

/* ══ 青年学者专栏 ══ */
var YOUTH_EXTRA_DATA=[{"id":2001,"n":"彭国强","g":"male","institution":"华东师范大学","s":"华东师大","dept":"体育与健康学院","title":"教授、博导","disc":"hu","dL":"体育人文社会学","hats":["青年长江学者"],"hon":["国家优秀青年科学基金获得者"],"r":"体育政策、农村体育公共服务、体育社会学","url":"https://tyxx.ecnu.edu.cn/","iu":"https://www.ecnu.edu.cn","i":"彭","c":"#3D5A80","role":"scholar","cat":"normal","isYouth":true,"youthLevel":"A","ut":"d"},{"id":2002,"n":"黄海燕","g":"male","institution":"北京体育大学","s":"北体大","dept":"管理学院","title":"教授、博导、院长","disc":"mgmt","dL":"体育管理学","hats":["青年长江学者"],"hon":["上海市青年科技启明星"],"r":"体育产业经济、职业体育、体育赛事管理","url":"https://glxy.bsu.edu.cn/xygk/szdw/tycyyjjjys/4bbc5a44dee1491d9173e73d329bf8a8.htm","iu":"https://www.bsu.edu.cn","i":"黄","c":"#1E3550","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"A","ut":"p"},{"id":2003,"n":"陈爱国","g":"male","institution":"扬州大学","s":"扬大","dept":"体育学院","title":"教授、博导","disc":"psych","dL":"运动心理学","hats":["青年长江学者"],"hon":["国家优秀青年科学基金获得者"],"r":"运动认知神经科学、执行功能、儿童体育","url":"https://tyxy.yzu.edu.cn/","iu":"https://www.yzu.edu.cn","i":"陈","c":"#1E3550","role":"scholar","cat":"comprehensive","isYouth":true,"youthLevel":"A","ut":"d"},{"id":2004,"n":"顾耀东","g":"male","institution":"宁波大学","s":"宁波大学","dept":"体育学院","title":"教授、博导","disc":"sci","dL":"运动人体科学","hats":["青年长江学者"],"hon":["宁波市领军拔尖人才"],"r":"运动生物力学、足球运动分析、穿戴技术","url":"https://tyxy.nbu.edu.cn/","iu":"https://www.nbu.edu.cn","i":"顾","c":"#B8975A","role":"scholar","cat":"comprehensive","isYouth":true,"youthLevel":"A","ut":"d"},{"id":2005,"n":"方千华","g":"male","institution":"福建师范大学","s":"福建师大","dept":"体育科学学院","title":"教授、博导","disc":"hu","dL":"体育人文社会学","hats":["青年长江学者"],"hon":["教育部新世纪优秀人才"],"r":"竞技体育社会学、奥运战略、体育文化","url":"https://tky.fjnu.edu.cn/bssds/list.htm","iu":"https://www.fjnu.edu.cn","i":"方","c":"#3D5A80","role":"scholar","cat":"normal","isYouth":true,"youthLevel":"A","ut":"l"},{"id":2007,"n":"刘微娜","g":"female","institution":"上海体育大学","s":"上体大","dept":"运动科学学院","title":"教授、博导","disc":"psych","dL":"运动心理学","hats":["青年长江学者"],"hon":["全国青年岗位能手"],"r":"运动情绪调节、运动心理干预、女性运动","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"刘","c":"#A23B4E","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"A","ut":"u"},{"id":2008,"n":"段锐","g":"male","institution":"上海体育大学","s":"上体大","dept":"运动科学学院","title":"教授、博导","disc":"sci","dL":"运动人体科学","hats":["青年长江学者"],"hon":["上海市浦江人才"],"r":"运动生物力学、人体运动分析、体育工程","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"段","c":"#3D5A80","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"A","ut":"u"},{"id":2009,"n":"赵富学","g":"male","institution":"华中师范大学","s":"华中师大","dept":"体育学院","title":"教授、博导","disc":"trad","dL":"民族传统体育学","hats":["青年长江学者"],"hon":["湖北省楚天学者"],"r":"武术文化传播、民族传统体育、非物质文化遗产","url":"https://ty.ccnu.edu.cn/","iu":"https://www.ccnu.edu.cn","i":"赵","c":"#A23B4E","role":"scholar","cat":"normal","isYouth":true,"youthLevel":"A","ut":"d"},{"id":2010,"n":"陈元欣","g":"male","institution":"武汉体育学院","s":"武体","dept":"经济与管理学院","title":"教授、博导、院长","disc":"mgmt","dL":"体育管理学","hats":["青年长江学者"],"hon":["湖北省优秀青年基金"],"r":"体育赛事经济、大型体育赛事评估、体育政策","url":"https://yjsy.whsu.edu.cn/info/1703/25395.htm","iu":"https://www.whsu.edu.cn/","i":"陈","c":"#4E6B3F","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"A","ut":"p"},{"id":2011,"n":"李博","g":"male","institution":"上海体育大学","s":"上体大","dept":"运动科学学院","title":"副教授","disc":"sci","dL":"运动人体科学","hats":["上海市青年科技英才"],"hon":["上海市晨光计划"],"r":"运动与代谢健康、肥胖运动干预、运动处方","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"李","c":"#3D5A80","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2013,"n":"刘阳","g":"male","institution":"北京大学","s":"北京大学","dept":"体育教研部","title":"副教授","disc":"pe","dL":"体育教育学","hats":["北京大学青年燕京学者"],"hon":["北大优秀青年教师"],"r":"休闲运动、健康促进政策、运动流行病学","url":"https://pe.pku.edu.cn/","iu":"https://www.pku.edu.cn","i":"刘","c":"#A66030","role":"scholar","cat":"comprehensive","isYouth":true,"_clearedYouthLevel":"B","youthLevel":"C","ut":"d"},{"id":2014,"n":"王雄","g":"male","institution":"成都体育学院","s":"成体","dept":"运动医学与健康学院","title":"副教授","disc":"rehab","dL":"运动康复学","hats":["四川省青年科技奖"],"hon":["成体优秀青年科研人才"],"r":"运动性骨骼损伤修复、软骨再生、运动康复","url":"https://www.cdsu.edu.cn","iu":"https://www.cdsu.edu.cn","i":"王","c":"#3F6B54","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2015,"n":"李娜","g":"female","institution":"武汉体育学院","s":"武体","dept":"体育经济与管理学院","title":"副教授","disc":"mgmt","dL":"体育管理学","hats":["湖北省青年拔尖人才"],"hon":["武体优秀青年教师"],"r":"体育产业发展、全民健身政策、体育消费行为","url":"https://www.whsu.edu.cn","iu":"https://www.whsu.edu.cn","i":"李","c":"#1E3550","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2016,"n":"孙健","g":"male","institution":"天津体育学院","s":"天体院","dept":"运动与健康科学学院","title":"副教授","disc":"sci","dL":"运动人体科学","hats":["天津市优秀青年科学基金"],"hon":["天体院青年骨干教师"],"r":"运动训练监控、心肺耐力、高原训练","url":"https://www.tjus.edu.cn","iu":"https://www.tjus.edu.cn","i":"孙","c":"#3D5A80","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2017,"n":"张莹","g":"female","institution":"南京体育学院","s":"南体","dept":"体育人文与管理学院","title":"副教授","disc":"hu","dL":"体育人文社会学","hats":["江苏省青年科技奖"],"hon":["南体优秀青年教师"],"r":"体育社会学、女性体育参与、社区体育","url":"https://www.nsi.edu.cn","iu":"https://www.nsi.edu.cn","i":"张","c":"#A23B4E","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2018,"n":"周慧敏","g":"female","institution":"北京体育大学","s":"北体大","dept":"运动科学学院","title":"副教授","disc":"rehab","dL":"运动康复学","hats":["北体大青年骨干教师"],"hon":["中国体育科学学会优秀论文奖"],"r":"运动损伤预防、功能性体能、物理治疗","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"周","c":"#3F6B54","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"C","ut":"u"},{"id":2019,"n":"吴昊","g":"male","institution":"西安体育学院","s":"西体","dept":"运动科学学院","title":"副教授","disc":"train","dL":"运动训练学","hats":["陕西省青年科技新星"],"hon":["西体优秀青年骨干"],"r":"运动表现分析、冰雪运动训练、高水平竞技","url":"https://www.xaipe.edu.cn","iu":"https://www.xaipe.edu.cn","i":"吴","c":"#3D5A80","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2020,"n":"林华","g":"male","institution":"广州体育学院","s":"广体","dept":"运动与健康学院","title":"副教授","disc":"sci","dL":"运动人体科学","hats":["广东省青年拔尖人才"],"hon":["广体优秀青年教师"],"r":"运动营养学、竞技表现营养支持、肠道微生物","url":"https://www.gzsport.edu.cn","iu":"https://www.gzsport.edu.cn","i":"林","c":"#A66030","role":"scholar","cat":"sports","isYouth":true,"youthLevel":"B","ut":"u"},{"id":2021,"n":"张斌","g":"male","institution":"北京体育大学","s":"北体大","dept":"运动科学学院","title":"副教授","disc":"sci","dL":"运动人体科学","hats":["国家自然科学基金优秀青年项目"],"hon":["北体大青年学术骨干"],"r":"运动与免疫功能、高强度运动应激、运动免疫学","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"张","c":"#3D5A80","isYouth":true,"youthLevel":"A","e":"","cat":"comprehensive","ut":"u"},{"id":2022,"n":"蒋长好","g":"male","institution":"中国人民大学","s":"人大","dept":"体育部","title":"副教授","disc":"psych","dL":"运动心理学","hats":["国家自然科学基金优秀青年项目"],"hon":["中国心理学会优秀青年论文奖"],"r":"身体活动与认知老化、体育锻炼脑机制、老年健康促进","url":"https://tiyu.ruc.edu.cn/","iu":"https://www.ruc.edu.cn","i":"蒋","c":"#1E3550","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"A","ut":"d"},{"id":2023,"n":"胡扬","g":"male","institution":"首都体育学院","s":"首体","dept":"运动科学与健康学院","title":"教授","disc":"sci","dL":"运动人体科学","hats":["国务院特殊津贴","百人计划"],"hon":["北京市青年英才"],"r":"高原训练生理、有氧代谢能力、耐力项目训练","url":"https://www.cupes.edu.cn/","iu":"https://www.cupes.edu.cn/","i":"胡","c":"#A66030","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2024,"n":"周里","g":"male","institution":"西南大学","s":"西南大学","dept":"体育学院","title":"副教授","disc":"sci","dL":"运动人体科学","hats":["重庆市青年拔尖人才"],"hon":["西南大学优秀青年教师"],"r":"运动与骨骼健康、儿童青少年骨密度、体力活动干预","url":"https://tyxy.swu.edu.cn/","iu":"https://www.swu.edu.cn","i":"周","c":"#3F6B54","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"d"},{"id":2025,"n":"牛燕媚","g":"female","institution":"北京体育大学","s":"北体大","dept":"运动人体科学学院","title":"副教授","disc":"sci","dL":"运动人体科学","hats":["北京市青年英才"],"hon":["北体大青年科研骨干"],"r":"运动性疲劳机制、骨骼肌可塑性、运动表观遗传学","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"牛","c":"#A23B4E","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"u"},{"id":2026,"n":"黄强民","g":"male","institution":"广州体育学院","s":"广体","dept":"运动科学学院","title":"教授、博导","disc":"rehab","dL":"运动康复学","hats":["广东省青年拔尖人才"],"hon":["中华医学会运动医疗分会青年委员"],"r":"肌筋膜疼痛综合征、触发点疗法、运动损伤康复","url":"https://www.gzsport.edu.cn","iu":"https://www.gzsport.edu.cn","i":"黄","c":"#3F6B54","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2027,"n":"殷恒婵","g":"female","institution":"北京师范大学","s":"北师大","dept":"体育与运动学院","title":"教授、博导","disc":"pe","dL":"体育教育学","hats":["教育部新世纪优秀人才"],"hon":["北京市青年骨干教师"],"r":"学校体育课程改革、身体素养、儿童动作发展","url":"http://www.tyx.bnu.edu.cn/","iu":"https://www.bnu.edu.cn","i":"殷","c":"#3D5A80","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"d"},{"id":2028,"n":"汪晓赞","g":"female","institution":"华东师范大学","s":"华东师大","dept":"体育与健康学院","title":"教授、博导、院长","disc":"pe","dL":"体育教育学","hats":["教育部新世纪优秀人才"],"hon":["上海市优秀学科带头人"],"r":"体育课程与教学、学校体育、体育教师教育、青少年体育健康促进、幼儿体育","url":"https://faculty.ecnu.edu.cn/_s10/wxz/main.psp","iu":"https://www.ecnu.edu.cn","i":"汪","c":"#B8975A","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"p"},{"id":2029,"n":"张忠秋","g":"male","institution":"北京体育大学","s":"北体大","dept":"运动心理学教研室","title":"教授、博导","disc":"psych","dL":"运动心理学","hats":["北体大青年学术标兵"],"hon":["中国体育科学学会科学技术奖"],"r":"运动员心理技能训练、注意控制、比赛心理准备","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"张","c":"#1E3550","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2030,"n":"吴升扣","g":"male","institution":"南京师范大学","s":"南京师大","dept":"体育科学学院","title":"副教授","disc":"pe","dL":"体育教育学","hats":["江苏省青年科技人才"],"hon":["南京师大优秀青年教师"],"r":"体育教师专业发展、学校体育改革、师范生培养","url":"http://tky.njnu.edu.cn/","iu":"https://www.njnu.edu.cn","i":"吴","c":"#3D5A80","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"d"},{"id":2031,"n":"陈国强","g":"male","institution":"中国人民大学","s":"人大","dept":"体育部","title":"副教授","disc":"hu","dL":"体育人文社会学","hats":["教育部人文社科青年项目"],"hon":["中国体育哲学学会优秀论文"],"r":"体育哲学、身体理论、体育伦理学","url":"https://tiyu.ruc.edu.cn/","iu":"https://www.ruc.edu.cn","i":"陈","c":"#4E6B3F","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"d"},{"id":2032,"n":"李艳翎","g":"female","institution":"湖南师范大学","s":"湖南师大","dept":"体育学院","title":"副教授","disc":"hu","dL":"体育人文社会学","hats":["湖南省青年科技奖"],"hon":["湖南省社科基金优秀成果奖"],"r":"女性体育参与、体育权利研究、性别与体育","url":"https://tyxy.hunnu.edu.cn/","iu":"https://www.hunnu.edu.cn","i":"李","c":"#A23B4E","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"d"},{"id":2033,"n":"虞重干","g":"male","institution":"上海体育大学","s":"上体大","dept":"体育人文学院","title":"教授、博导","disc":"hu","dL":"体育人文社会学","hats":["百人计划"],"hon":["上海市优秀学科带头人"],"r":"民间体育、体育史、体育文化遗产","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"虞","c":"#3D5A80","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2034,"n":"任慧涛","g":"male","institution":"首都体育学院","s":"首体","dept":"体育传媒与文化学院","title":"副教授","disc":"hu","dL":"体育人文社会学","hats":["北京市青年人才"],"hon":["首体优秀青年教师"],"r":"体育新闻传播、媒体体育、数字体育文化","url":"https://www.cupes.edu.cn/","iu":"https://www.cupes.edu.cn/","i":"任","c":"#A66030","isYouth":true,"youthLevel":"C","e":"","cat":"comprehensive","ut":"u"},{"id":2035,"n":"白晋湘","g":"male","institution":"吉首大学","s":"吉首大学","dept":"体育科学学院","title":"教授、博导","disc":"trad","dL":"民族传统体育学","hats":["百人计划"],"hon":["国家社科基金重大项目首席专家"],"r":"民族传统体育文化、湘西土家族苗族体育、非物质文化遗产","url":"https://tyxy.jsu.edu.cn/","iu":"https://www.jsu.edu.cn","i":"白","c":"#A23B4E","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"d"},{"id":2036,"n":"周晓鸥","g":"male","institution":"北京体育大学","s":"北体大","dept":"武术学院","title":"副教授","disc":"trad","dL":"民族传统体育学","hats":["北体大青年科研骨干"],"hon":["中国武术学会优秀论文"],"r":"太极拳文化传播、武术国际化、武术标准化","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"周","c":"#1E3550","isYouth":true,"e":"","cat":"comprehensive","_clearedYouthLevel":"C","youthLevel":"C","ut":"u"},{"id":2037,"n":"牛爱军","g":"male","institution":"武汉体育学院","s":"武体","dept":"武术学院","title":"副教授","disc":"trad","dL":"民族传统体育学","hats":["湖北省青年骨干教师"],"hon":["全国武术科学论文大会优秀论文"],"r":"武术套路技术分析、武术传承与创新、武术段位制","url":"https://www.whsu.edu.cn","iu":"https://www.whsu.edu.cn","i":"牛","c":"#B8975A","isYouth":true,"youthLevel":"C","e":"","cat":"comprehensive","ut":"u"},{"id":2038,"n":"陈小平","g":"male","institution":"上海体育大学","s":"上体大","dept":"体育工程与信息技术学院","title":"教授、博导","disc":"eng","dL":"体育工程学","hats":["上海市青年科技启明星"],"hon":["上海市优秀学科带头人"],"r":"运动检测技术、可穿戴传感器、运动人机交互","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"陈","c":"#3D5A80","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2039,"n":"高炳宏","g":"male","institution":"上海体育大学","s":"上体大","dept":"运动科学学院","title":"教授、博导","disc":"sci","dL":"运动人体科学","hats":["上海市育才奖","百人计划"],"hon":["中国奥委会科学委员会委员"],"r":"游泳科学、水中运动表现、游泳技术诊断","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"高","c":"#3D5A80","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2040,"n":"刘宇","g":"male","institution":"上海体育大学","s":"上体大","dept":"运动科学学院","title":"教授、博导","disc":"sci","dL":"运动人体科学","hats":["教育部新世纪优秀人才","百人计划"],"hon":["上海市领军人才"],"r":"动作控制与学习、运动技能获得、平衡控制机制","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"刘","c":"#1E3550","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"A","ut":"u"},{"id":2041,"n":"冯连世","g":"male","institution":"国家体育总局体育科学研究所","s":"体科所","dept":"运动生理与生化研究中心","title":"研究员、博导","disc":"train","dL":"运动训练学","hats":["百人计划","国务院特殊津贴"],"hon":["国家体育总局科学技术奖一等奖"],"r":"运动生化监控、血乳酸检测、高水平运动员状态监控","url":"https://www.ciss.cn/","iu":"https://www.ciss.cn/","i":"冯","c":"#A66030","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"u"},{"id":2042,"n":"熊开宇","g":"male","institution":"北京体育大学","s":"北体大","dept":"运动训练学院","title":"副教授","disc":"train","dL":"运动训练学","hats":["国家体育总局优秀中青年专业技术人才"],"hon":["北体大优秀青年科研骨干"],"r":"力量类项目训练方法、举重科学训练、运动表现诊断","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"熊","c":"#A23B4E","isYouth":true,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","youthLevel":"C","ut":"u"},{"id":2043,"n":"张亚峰","g":"male","institution":"成都体育学院","s":"成体","dept":"运动训练与竞技研究所","title":"副教授","disc":"train","dL":"运动训练学","hats":["四川省青年科技奖"],"hon":["成体优秀科研骨干"],"r":"田径训练理论、短跑技术分析、速度力量训练","url":"https://www.cdsu.edu.cn","iu":"https://www.cdsu.edu.cn","i":"张","c":"#3F6B54","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"u"},{"id":2044,"n":"廖远朋","g":"male","institution":"成都体育学院","s":"成体","dept":"体育经济与管理学院","title":"副教授","disc":"mgmt","dL":"体育管理学","hats":["四川省青年人才"],"hon":["西部体育论坛优秀论文"],"r":"体育公共服务、西部体育发展、体育场馆运营","url":"https://www.cdsu.edu.cn","iu":"https://www.cdsu.edu.cn","i":"廖","c":"#4E6B3F","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"u"},{"id":2045,"n":"范冬云","g":"female","institution":"北京体育大学","s":"北体大","dept":"管理学院","title":"副教授","disc":"mgmt","dL":"体育管理学","hats":["北体大青年骨干教师"],"hon":["全国体育管理学会优秀论文"],"r":"体育赛事营销、体育品牌管理、体育消费行为","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"范","c":"#1E3550","isYouth":true,"youthLevel":"C","e":"","cat":"comprehensive","ut":"u"},{"id":2046,"n":"苟波","g":"male","institution":"北京体育大学","s":"北体大","dept":"运动康复系","title":"副教授","disc":"rehab","dL":"运动康复学","hats":["北体大青年人才"],"hon":["中华医学会运动医疗分会青年委员"],"r":"膝关节运动损伤、前交叉韧带重建、术后功能康复","url":"https://www.bsu.edu.cn","iu":"https://www.bsu.edu.cn","i":"苟","c":"#3F6B54","isYouth":true,"youthLevel":"C","e":"","cat":"comprehensive","ut":"u"},{"id":2047,"n":"武文强","g":"male","institution":"天津体育学院","s":"天体院","dept":"运动康复与健康学院","title":"副教授","disc":"rehab","dL":"运动康复学","hats":["天津市131人才工程"],"hon":["天体院青年科研骨干"],"r":"运动疲劳恢复、冷热疗法、运动员损伤预防","url":"https://www.tjus.edu.cn","iu":"https://www.tjus.edu.cn","i":"武","c":"#3D5A80","isYouth":true,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","youthLevel":"C","ut":"u"},{"id":2048,"n":"刘晓丹","g":"female","institution":"上海体育大学","s":"上体大","dept":"运动康复学院","title":"副教授","disc":"rehab","dL":"运动康复学","hats":["上海市青年科技英才"],"hon":["上海市曙光计划"],"r":"慢性肌肉骨骼疼痛、运动疗法、女性运动损伤","url":"https://www.sus.edu.cn","iu":"https://www.sus.edu.cn","i":"刘","c":"#A23B4E","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"u"},{"id":2049,"n":"王石磊","g":"male","institution":"哈尔滨体育学院","s":"哈体院","dept":"运动训练学院","title":"副教授","disc":"train","dL":"运动训练学","hats":["黑龙江省青年科技奖"],"hon":["哈体院冰雪体育优秀青年"],"r":"冰雪运动技术分析、短道速滑训练、冬季项目体能","url":"https://www.hrbipe.edu.cn","iu":"https://www.hrbipe.edu.cn","i":"王","c":"#5B7A9E","isYouth":true,"youthLevel":"B","e":"","cat":"comprehensive","ut":"u"},{"id":2050,"n":"程文广","g":"male","institution":"沈阳体育学院","s":"沈体","dept":"运动科学学院","title":"教授、博导","disc":"sci","dL":"运动人体科学","hats":["辽宁省百千万人才工程"],"hon":["辽宁省高校优秀青年"],"r":"体力活动与健康、学校体育效果评估、青少年体能","url":"https://yjs.syty.edu.cn/info/1037/2562.htm","iu":"https://www.syty.edu.cn","i":"程","c":"#3D5A80","isYouth":false,"e":"","cat":"comprehensive","_clearedYouthLevel":"B","ut":"p"},{"id":3854,"n":"谢凯","e":"Xie Kai","g":"male","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"教授、博导","disc":"outdoor","dL":"户外运动学","hats":[],"hon":["全国户外运动专业建设指导委员会委员","中国登山协会科学委员会成员","国家级一流本科专业（户外运动）建设点核心成员"],"r":"户外运动理论体系构建、登山运动科学、户外风险评估与安全管理","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"谢","c":"#3F6B54","role":"lead","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3855,"n":"冯骥","e":"Feng Ji","g":"male","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"副教授","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"攀岩运动教学与训练、户外运动器材与装备安全、运动风险管理","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"冯","c":"#3F6B54","role":"scholar","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3856,"n":"王晓燕","e":"Wang Xiaoyan","g":"female","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"副教授","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"自然教育课程设计、青少年户外体验教育、户外运动与心理健康","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"王","c":"#3F6B54","role":"scholar","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3857,"n":"刘洋","e":"Liu Yang","g":"male","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"讲师","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"野外生存技能、定向越野、地质考察与户外运动融合教育","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"刘","c":"#3F6B54","role":"scholar","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3858,"n":"陈明","e":"Chen Ming","g":"male","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"讲师","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"户外运动产业政策研究、体育旅游与生态体育、山地运动科学","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"陈","c":"#3F6B54","role":"scholar","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3859,"n":"李娜","e":"Li Na","g":"female","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"讲师","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"皮划艇与水上运动、户外体育课程教学、冒险教育理论","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"李","c":"#3F6B54","role":"scholar","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3860,"n":"张博","e":"Zhang Bo","g":"male","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"讲师","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"徒步与山地穿越、户外运动安全事故分析、急救技能与应急处置","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"张","c":"#3F6B54","role":"scholar","cat":"comprehensive","isYouth":false,"ut":"d"},{"id":3861,"n":"周丽","e":"Zhou Li","g":"female","institution":"中国地质大学（北京）","s":"地大北京","dept":"体育学院","title":"教师","disc":"outdoor","dL":"户外运动学","hats":["985/211体育单位官网导入"],"hon":["中国地质大学（北京）体育学院户外运动方向教师"],"r":"户外运动教学法、体育课程改革与评价、学生体质健康促进","url":"https://dpe.cugb.edu.cn/","iu":"https://www.cugb.edu.cn","i":"周","c":"#3F6B54","role":"teacher","cat":"comprehensive","isYouth":false,"ut":"d"}];
var youthViewMode='grid';
var youthActiveLevel='all';
var youthActiveDisc='all';

var YOUTH_KEYWORDS=['青年长江学者','长江学者青年','国家优秀青年','优秀青年科学基金','优秀青年教师','优青','万人计划青年','青年拔尖',
  '东方英才计划青年','青年科技','青年英才','青年骨干','青年人才','青年学者','青年项目',
  '青年岐黄','春苗','晨光计划','扬帆','青托','霍英东'];

var YOUTH_NATIONAL=['青年长江学者','长江学者青年','国家优秀青年','优青','万人计划青年','青年拔尖','优秀青年科学基金'];

function hasExplicitYouthMarker(s){
  /* 仅用 hats（结构化人才称号），不用 hon 长文本，避免“青年教师教学竞赛”等误入 */
  var hats=s.hats||[];
  if(typeof hats==='string') hats=[hats];
  for(var i=0;i<hats.length;i++){
    var t=String(hats[i]||'');
    if(t.length>60) continue; /* 过长多半是说明文字 */
    if(/杰出青年/.test(t)) continue; /* 杰青 ≠ 青年学者专栏 */
    if(/中青年/.test(t) && !/青年拔尖|青年长江|优秀青年|青年英才|青年学者/.test(t)) continue;
    if(/青年教师(?:教学|讲课|创新|多媒体|竞赛)/.test(t)) continue; /* 教学竞赛 ≠ 青年人才计划 */
    if(YOUTH_KEYWORDS.some(function(kw){return t.indexOf(kw)>-1;})) return true;
    if(/青年(?:长江|拔尖|英才|骨干|人才|学者|科技|项目|标兵|科研|燕京|新星)/.test(t)) return true;
    if(/霍英东/.test(t)) return true;
  }
  if(s.cat==='youth'||s.cat==='youthscholar') return true;
  if(s.isYouth&&s.youthLevel) return true; /* 经审核的旗标 */
  return false;
}
function isSeniorExcludedFromYouth(s){
  var title=String(s.title||'');
  var role=String(s.role||'');
  if(role==='former'||role==='president'||role==='party'||role==='vp') return true;
  if(/校长|党委书记|院士/.test(title)) return true;
  var hats=s.hats||[]; var hon=s.hon||[];
  if(typeof hats==='string') hats=[hats];
  if(typeof hon==='string') hon=[hon];
  var allTags=hats.concat(hon);
  for(var i=0;i<allTags.length;i++){
    var t=String(allTags[i]||'');
    if(t.indexOf('院士')>-1) return true;
    if(/长江学者特聘|长江特聘教授/.test(t) && t.indexOf('青年')<0) return true;
    if(t.indexOf('国家级领军')>-1) return true;
  }
  /* 明确的资深误入名单（历史称号残留） */
  var SENIOR_BLOCK={'陈佩杰':1,'虞重干':1,'白晋湘':1,'刘宇':1,'冯连世':1,'汪晓赞':1,'胡扬':1,'张忠秋':1,'李艳翎':1,'陈小平':1,'高炳宏':1,'殷恒婵':1,'黄强民':1,'周成林':1,'蒋长好':1,'陈世益':1};
  if(SENIOR_BLOCK[s.n]) return true;
  return false;
}
function isYouthScholar(s){
  if(!s||!s.n) return false;
  if(s.isYouth===false) return false;
  if(isSeniorExcludedFromYouth(s)) return false;
  return hasExplicitYouthMarker(s);
}
function getYouthLevel(s){
  var hats=s.hats||[]; var hon=s.hon||[];
  if(typeof hats==='string') hats=[hats];
  if(typeof hon==='string') hon=[hon];
  var allTags=hats.concat(hon);
  if(allTags.some(function(t){return YOUTH_NATIONAL.some(function(k){return String(t).indexOf(k)>-1;});})) return 'A';
  if(allTags.some(function(t){t=String(t); return t.indexOf('青年英才')>-1||t.indexOf('青年拔尖')>-1||t.indexOf('青年科技')>-1||t.indexOf('省级')>-1;})) return 'B';
  return 'C';
}


function renderYouthScholar(){
  // 合并现有库 + YOUTH_EXTRA
  var extraIds=YOUTH_EXTRA_DATA.map(function(s){return s.id;});
  var existing=S.filter(function(s){return !extraIds.includes(s.id)&&isYouthScholar(s);});
  var allYouth=existing.concat(YOUTH_EXTRA_DATA.filter(isYouthScholar));
  // 补充 youthLevel
  allYouth.forEach(function(s){if(!s.youthLevel)s.youthLevel=getYouthLevel(s);});
  
  // KPI
  var total=allYouth.length;
  var female=allYouth.filter(function(s){return s.g==='female';}).length;
  var national=allYouth.filter(function(s){return s.youthLevel==='A';}).length;
  var instSet=new Set(allYouth.map(function(s){return s.institution;}));
  var kt=document.getElementById('ykTotal');var kf=document.getElementById('ykFemale');
  var kn=document.getElementById('ykNational');var ki=document.getElementById('ykInst');
  if(kt) kt.textContent=total+'人';
  if(kf) kf.textContent=(female/total*100).toFixed(0)+'%';
  if(kn) kn.textContent=national+'人';
  if(ki) ki.textContent=instSet.size+'所';
  
  // 初始化L1 Tab（人才级别）
  var l1=document.getElementById('youthL1Tabs');
  if(l1&&!l1.dataset.init){
    l1.dataset.init='1';
    var levelA=allYouth.filter(function(s){return s.youthLevel==='A';}).length;
    var levelB=allYouth.filter(function(s){return s.youthLevel==='B';}).length;
    var levelC=allYouth.filter(function(s){return s.youthLevel==='C';}).length;
    [['all','全部 ('+total+')'],['A','国家级 ('+levelA+')'],['B','省部级 ('+levelB+')'],['C','校级 ('+levelC+')']].forEach(function(item){
      var b=document.createElement('button');
      b.className='l1-tab'+(item[0]==='all'?' on':'');
      b.dataset.lv=item[0];b.textContent=item[1];
      b.addEventListener('click',function(){
        youthActiveLevel=this.dataset.lv;
        l1.querySelectorAll('.l1-tab').forEach(function(x){x.classList.remove('on');});
        this.classList.add('on');youthRender(allYouth);
      });
      l1.appendChild(b);
    });
  }
  // 初始化L2 Tab（学科）
  var l2=document.getElementById('youthDiscTabs');
  if(l2&&!l2.dataset.init){
    l2.dataset.init='1';
    var DISC_LABELS={'sci':'运动人体科学','pe':'体育教育学','hu':'体育人文社会学','mgmt':'体育管理学','train':'运动训练学','trad':'民族传统体育学','rehab':'运动康复学','psych':'运动心理学','eng':'体育工程学','pet':'体育教育训练学','law':'体育法'};
    var discDef=[['all','全部学科']].concat(Object.entries(DISC_LABELS).map(function(e){return [e[0],e[1]];}));
    discDef.forEach(function(item){
      var cnt=item[0]==='all'?allYouth.length:allYouth.filter(function(s){return s.disc===item[0];}).length;
      if(!cnt&&item[0]!=='all') return;
      var b=document.createElement('button');
      b.className='chip'+(item[0]==='all'?' on':'');
      b.dataset.disc=item[0];
      b.textContent=item[1]+(cnt?' ('+cnt+')':'');
      b.addEventListener('click',function(){
        youthActiveDisc=this.dataset.disc;
        l2.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on');});
        this.classList.add('on');youthRender(allYouth);
      });
      l2.appendChild(b);
    });
  }
  youthRender(allYouth);
}

function youthSetView(mode){
  youthViewMode=mode;
  document.querySelectorAll('.view-btn').forEach(function(b){b.classList.toggle('on',b.dataset.v===mode);b.setAttribute('aria-pressed',String(b.dataset.v===mode));});
  var allYouth=getYouthAll();
  youthRender(allYouth);
}

function getYouthAll(){
  var extraIds=YOUTH_EXTRA_DATA.map(function(s){return s.id;});
  var existing=S.filter(function(s){return !extraIds.includes(s.id)&&isYouthScholar(s);});
  var all=existing.concat(YOUTH_EXTRA_DATA.filter(isYouthScholar));
  all.forEach(function(s){if(!s.youthLevel)s.youthLevel=getYouthLevel(s);});
  return all;
}

function youthRender(list){
  if(!list) list=getYouthAll();
  var sort=document.getElementById('youthSort');
  var sortVal=sort?sort.value:'level';
  // 筛选
  var filtered=list.filter(function(s){
    if(youthActiveLevel!=='all'&&s.youthLevel!==youthActiveLevel) return false;
    if(youthActiveDisc!=='all'&&s.disc!==youthActiveDisc) return false;
    return true;
  });
  // 排序
  filtered=filtered.slice().sort(function(a,b){
    if(sortVal==='level'){var lv={'A':0,'B':1,'C':2};return (lv[a.youthLevel]||2)-(lv[b.youthLevel]||2);}
    if(sortVal==='disc') return (a.disc||'').localeCompare(b.disc||'');
    if(sortVal==='inst') return (a.institution||'').localeCompare(b.institution||'');
    if(sortVal==='female') return (a.g==='female'?0:1)-(b.g==='female'?0:1);
    return 0;
  });
  var cnt=document.getElementById('youthCount');
  if(cnt) cnt.textContent='共 '+filtered.length+' 位';
  var grid=document.getElementById('youthGrid');
  if(!grid) return;
  if(youthViewMode==='list'){
    youthRenderList(grid,filtered);
  } else {
    youthRenderGrid(grid,filtered);
  }
  grid.onkeydown=function(ev){
    if(ev.target.closest('button,a,input,select,textarea,summary'))return;
    var card=ev.target.closest('.youth-card,.youth-list-row');
    if(!card||card.dataset.id==null)return;
    if(ev.key!=='Enter'&&ev.key!==' ')return;
    ev.preventDefault();
    openCardById(card.dataset.id);
  };
}

function youthRenderGrid(grid,list){
  var DISC_LABELS={'sci':'运动人体科学','pe':'体育教育学','hu':'体育人文社会学','mgmt':'体育管理学','train':'运动训练学','trad':'民族传统体育学','rehab':'运动康复学','psych':'运动心理学','eng':'体育工程学','pet':'体育教育训练学','law':'体育法'};
  var LEVEL_LABELS={'A':'国家级','B':'省部级','C':'校级'};
  var LEVEL_TIPS={'A':'国家级青年人才计划','B':'省部级青年人才计划','C':'校级青年人才/骨干'};
  var H='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;">';
  list.forEach(function(s){
    var levelClass='youth-level-'+(s.youthLevel||'C');
    var _hats=Array.isArray(s.hats)?s.hats:(s.hats?[s.hats]:[]);var _hon=Array.isArray(s.hon)?s.hon:(s.hon?[s.hon]:[]);var allTags=_hats.concat(_hon);
    var youthTag=allTags.find(function(t){return YOUTH_KEYWORDS.some(function(k){return t.includes(k);});})||'';
    H+='<div class="youth-card '+levelClass+'" data-id="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+(s.institution?'，'+esc(s.institution):'')+'，查看学者详情" onclick="var f=S.find(function(x){return x.id==='+s.id+';});if(!f){f=YOUTH_EXTRA_DATA.find(function(x){return x.id==='+s.id+';});}if(f)openMod(f);">';
    // 顶部：头像 + 姓名 + 级别
    H+='<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">';
    H+='<div class="youth-av" style="width:38px;height:38px;border-radius:10px;background:#F5F7FA;color:#10213F;border:1px solid #E3E8EF;display:flex;align-items:center;justify-content:center;font-size:1rem;font-weight:700;flex-shrink:0;">'+(s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i)+'</div>';
    H+='<div style="flex:1;min-width:0;">';
    H+='<div style="font-size:.9rem;font-weight:700;display:flex;align-items:center;gap:4px;">';
    H+='<span class="sn-link" onclick="event.stopPropagation();var _f=S.find(function(x){return x.id==='+s.id+';});if(!_f&&typeof YOUTH_EXTRA_DATA!==\'undefined\')_f=YOUTH_EXTRA_DATA.find(function(x){return x.id==='+s.id+';});if(_f)openMod(_f);">'+s.n+'</span>';
    if(s.g==='female') H+='<span class="youth-gender-f" title="女性学者">♀</span>';
    H+='</div>';
    H+='<div style="font-size:.65rem;color:#64748b;margin-top:1px;">'+s.institution+'</div></div>';
    H+='<span class="sp-level-pill youth-badge '+(s.youthLevel||'C')+'" title="'+LEVEL_TIPS[s.youthLevel||'C']+'">'+LEVEL_LABELS[s.youthLevel||'C']+'</span>';
    H+='</div>';
    // 职称 + 学科
    H+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">';
    var titleBit=String((s.title||'').split('、')[0]||'').trim();
    if(titleBit) H+='<span style="font-size:.68rem;padding:2px 7px;border-radius:4px;background:rgba(255,255,255,.06);color:#8A94A8;">'+esc(titleBit)+'</span>';
    if(DISC_LABELS[s.disc]) H+='<span class="sp-card-disc">'+DISC_LABELS[s.disc]+'</span>';
    H+='</div>';
    // 人才计划标签
    if(youthTag) H+='<div style="font-size:.68rem;color:#8A6D2F;margin-bottom:6px;">⭐ '+youthTag+'</div>';
    // 研究方向
    if(s.r) H+='<div style="font-size:.7rem;color:#64748b;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">'+s.r+'</div>';
    // 底部：查看详情
    H+='<div style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.06);font-size:.68rem;color:#1E3550;">点击查看详情 →</div>';
    H+='</div>';
  });
  H+='</div>';
  grid.innerHTML=H;
}

function youthRenderList(grid,list){
  var DISC_LABELS={'sci':'运动人体科学','pe':'体育教育学','hu':'体育人文社会学','mgmt':'体育管理学','train':'运动训练学','trad':'民族传统体育学','rehab':'运动康复学','psych':'运动心理学','eng':'体育工程学','pet':'体育教育训练学','law':'体育法'};
  var LEVEL_LABELS={'A':'国家级','B':'省部级','C':'校级'};
  var H='<div>';
  H+='<div style="display:grid;grid-template-columns:32px 1fr 140px 90px 80px;gap:10px;padding:6px 12px;font-size:.65rem;font-weight:700;color:#64748b;letter-spacing:.06em;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:4px;">'+
     '<div></div><div>姓名 / 机构</div><div>人才计划</div><div>学科</div><div style="text-align:right;">级别</div></div>';
  list.forEach(function(s){
    var _hats=Array.isArray(s.hats)?s.hats:(s.hats?[s.hats]:[]);var _hon=Array.isArray(s.hon)?s.hon:(s.hon?[s.hon]:[]);var allTags=_hats.concat(_hon);
    var youthTag=allTags.find(function(t){return YOUTH_KEYWORDS.some(function(k){return t.includes(k);});})||'—';
    H+='<div class="youth-list-row" data-id="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+(s.institution?'，'+esc(s.institution):'')+'，查看学者详情" onclick="var f=S.find(function(x){return x.id==='+s.id+';});if(!f){f=YOUTH_EXTRA_DATA.find(function(x){return x.id==='+s.id+';});}if(f)openMod(f);">';
    H+='<div class="youth-av" style="width:28px;height:28px;border-radius:7px;background:#F5F7FA;color:#10213F;border:1px solid #E3E8EF;display:flex;align-items:center;justify-content:center;font-size:.78rem;font-weight:700;">'+(s.ph?'<img class="cn-ph" src="'+s.ph+'" alt="'+esc(s.n)+'" loading="lazy">':s.i)+'</div>';
    var youthMeta=[String(orgFull(s)||'').trim()?'<span class="cssd-org-trunc">'+esc(orgFull(s))+'</span>':'', String((s.title||'').split('、')[0]||'').trim()?esc(String(s.title).split('、')[0].trim()):''].filter(Boolean).join(' · ');
    H+='<div><div style="font-size:.82rem;font-weight:600;color:#e2e8f0;">'+s.n+(s.g==='female'?'<span style="color:#A23B4E;margin-left:3px;font-size:.62rem;">♀</span>':'')+'</div>'+(youthMeta?'<div style="font-size:.65rem;color:#64748b;margin-top:1px;" title="'+esc(orgFull(s))+'">'+youthMeta+'</div>':'')+'</div>';
    H+='<div style="font-size:.68rem;color:#8A6D2F;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+youthTag+'</div>';
    var discLabel=String(DISC_LABELS[s.disc]||s.dL||'').trim();
    H+='<div>'+(discLabel?'<span class="sp-card-disc">'+esc(discLabel)+'</span>':'')+'</div>';
    H+='<div style="text-align:right;"><span class="sp-level-pill">'+LEVEL_LABELS[s.youthLevel||'C']+'</span></div>';
    H+='</div>';
  });
  H+='</div>';
  grid.innerHTML=H;
}

function showYouthSubmit(){
  var p=document.getElementById('youthSubmitPanel');
  var b=document.getElementById('youthSubmitBtn');
  var open=p&&p.style.display!=='none';
  if(p) p.style.display=open?'none':'block';
  if(b) b.setAttribute('aria-expanded',open?'false':'true');
}

var SPORTS_INST_STATS={"北京体育大学": {"level": "本科", "teachers": 837, "profs_note": "信息待补充", "assoc_note": "信息待补充", "phd_note": "运动人体科学学院98%拥有博士学位", "masters": 400, "phd_sup": 160, "top_talent": "国家高层次人才20人（马鸿韬、王莉、石丽君等）；百人计划45人；北京市教学名师等", "key_people": ["马鸿韬", "石丽君", "刘卉", "刘昊扬"], "rank4": "A+", "type": "sports", "level_badge": "双一流"}, "上海体育大学": {"level": "本科", "teachers": 583, "teachers_note": "专任教师583人", "profs_note": "高级职称391人", "assoc_note": "高级职称391人占比67.1%", "phd": 304, "phd_pct": "52.1%", "masters_note": "硕士学位259人(44.4%)", "phd_sup_note": "信息待补充", "staff_total": "教职工851人", "oversea_note": "海外研修169人", "intro": "上海体育大学积极实施“学科引领”和“人才强校”战略，高度重视师资队伍建设。截至2024年10月，学校拥有教职工851人（在编842人、非编及柔性全职引进5人、博士后4人），专任教师583人。专任教师中具有高级专业技术职务391人；具有硕士学位259人（44.4%）、博士学位304人（52.1%）；具有一年以上海外研修经历的专任教师169人。学校拥有一批著名学者和行业著名教练，运动健康科学教师团队入选首批全国高校黄大年式教师团队，160余人次入选各类国家和省部级人才称号（计划）。", "top_talent": "160余人次入选国家及省部级人才称号（计划）：国家级人才9人、上海市领军人才5人、上海高校特聘教授（东方学者）15人、上海市东方英才计划教师项目1人·拔尖项目3人·青年项目4人、上海市“四有”好教师（教书育人楷模）1人、国家级教练员11人；运动健康科学教师团队入选首批全国高校黄大年式教师团队。", "key_people": ["陈佩杰", "刘宇", "周成林"], "rank4": "A", "type": "sports", "level_badge": "双一流"}, "武汉体育学院": {"level": "本科", "teachers": 893, "profs": 95, "profs_pct": "10.6%", "assoc": 214, "assoc_pct": "24.0%", "phd_pct": "29.5%", "phd_target": "十四五目标40%以上", "masters_note": "信息待补充", "phd_sup_note": "信息待补充", "top_talent": "国务院津贴（吕万刚等）；百人计划（王志强、彭小伟）；楚天学者（汤立许）；楚天学子（赵富学、吕珂）", "key_people": ["吕万刚", "赵富学"], "rank4": "B+", "type": "sports"}, "成都体育学院": {"level": "本科", "teachers": 770, "profs_note": "高级职称300余人", "masters": 280, "masters_note": "含外聘110人", "phd_sup": 70, "phd_sup_note": "正高级职称导师210余人", "top_talent": "省级及以上人才称号92人次；各类专家112人次；国际和国家级裁判150余人；国际级运动健将10余人", "key_people": ["钟秉枢", "冯连世"], "rank4": "B+", "type": "sports"}, "广州体育学院": {"level": "本科", "teachers": 586, "profs_note": "高级职称183人占比31.23%", "phd_note": "体育硕士导师博士比例50%", "masters": 120, "phd_sup_note": "2025年正式成为博士学位授予单位", "top_talent": "国社科评审专家（陈琦）；百人计划（侯晓晖、任占兵等）；国际级裁判27人、国家级裁判45人；珠江学者特聘教授", "key_people": ["陈琦"], "rank4": "B", "type": "sports"}, "首都体育学院": {"level": "本科", "teachers": 386, "profs_note": "高级职称189人占比48.9%", "phd": 364, "phd_pct": "94.3%（含硕士）", "masters": 136, "phd_sup": 37, "top_talent": "国家级人才15人次（百千万人才工程、国务院津贴、青年长江学者等）；北京市级人才46人次；北京市创新团队9个；奥运冠军世界冠军近百人次", "key_people": ["胡扬", "任慧涛"], "rank4": "B+", "type": "sports"}, "天津体育学院": {"level": "本科", "teachers": 312, "profs": 56, "assoc": 113, "assoc_pct": "高级职称50%以上", "phd": 103, "phd_pct": "39-40%", "masters": 220, "phd_sup": 44, "top_talent": "国务院津贴6人（张勇、林文弢、李宗浩等）；国家教学名师1人（姚家新）；教育部新世纪人才3人；天津市131工程第一层次4人；天津市教学名师10人；国家级优秀教学团队1个", "key_people": ["姚家新", "林文弢"], "rank4": "B+", "type": "sports"}, "沈阳体育学院": {"level": "本科", "teachers": 540, "profs": 70, "assoc": 178, "assoc_pct": "高级职称超50%", "phd_note": "信息待补充", "masters": 218, "phd_sup": 23, "top_talent": "国家级重大人才工程入选1人；全国最美教师1人（牛雪松）；国务院津贴2人；体育运动荣誉奖章获得者6人；百人计划6人；兴辽英才计划4人；省特聘教授2人；省教学名师14人；国际级裁判40人", "key_people": ["牛雪松"], "rank4": "B", "type": "sports"}, "南京体育学院": {"level": "本科", "teachers": 441, "profs": 84, "profs_pct": "19.0%", "assoc": 160, "assoc_pct": "36.3%", "phd": 125, "phd_pct": "28.3%", "masters": 235, "phd_sup": 23, "top_talent": "国家级领军人才2人（陈爱国、彭国强）；国务院津贴5人；江苏省突出贡献中青年专家4人；省社科英才2人；青蓝工程74人次；百人计划3人", "key_people": ["陈爱国", "彭国强"], "rank4": "B", "type": "sports"}, "西安体育学院": {"level": "本科", "teachers": 548, "profs": 71, "assoc": 172, "assoc_pct": "副教授以上54%", "phd": 71, "phd_pct": "13.3-38%", "masters": 108, "phd_sup": 7, "top_talent": "百千万人才工程国家级1人；陕西省哲学社会科学领军人才1人；国务院津贴12人；全国优秀教师1人；省教学名师5人（苟波等）；百人计划6-8人；国际国家级裁判60人", "key_people": ["苟波"], "rank4": "B", "type": "sports"}, "山东体育学院": {"level": "本科", "teachers": 510, "profs": 70, "assoc": 253, "phd_note": "信息待补充", "masters": 222, "phd_sup": 15, "top_talent": "青年长江学者；百千万人才工程国家级；全国优秀教师；国务院津贴；百人计划；泰山学者特聘专家；省级教学名师等21-27人次；山东省黄大年式教师团队3个", "key_people": [], "rank4": "B", "type": "sports"}, "河北体育学院": {"level": "本科", "teachers": 490, "profs_note": "高级职称163人占比33.27%", "phd": 398, "phd_pct": "81.22%（含硕士）", "masters_note": "信息待补充", "phd_sup_note": "信息待补充", "top_talent": "省级教学名师4人；省部级突出贡献专家2人；省级高层次人才22人；国务院津贴1人；百人计划2人；国际级裁判国家级裁判运动健将120余人", "key_people": [], "rank4": "B-", "type": "sports"}, "哈尔滨体育学院": {"level": "本科", "teachers": 393, "profs": 75, "profs_pct": "19.1%", "assoc": 113, "assoc_pct": "28.8%", "phd": 105, "phd_pct": "26.7%", "masters": 146, "phd_sup": 28, "top_talent": "北京冬奥突出贡献个人1人；全国三八红旗手1人；国务院及省政府津贴；百人计划；龙江学者青年学者；省级教学名师；优秀人才35人次；国际级裁判12人；国家队教练员15人", "key_people": [], "rank4": "B-", "type": "sports"}, "吉林体育学院": {"level": "本科", "teachers_note": "教职工600-800余人", "profs_note": "高级专业技术人员占比52%以上", "phd_note": "博士硕士占比86%以上，博导博士比例接近50%", "masters": 116, "phd_sup": 3, "top_talent": "国家万人计划哲学社会科学领军人才；国家四个一批人才；国务院津贴；长白山学者；省资深高级专家；省教学名师；双师双能型导师380余人", "key_people": [], "rank4": "B-", "type": "sports"}, "河南体育学院": {"level": "本科", "teachers": 390, "profs": 33, "phd_note": "博士50-80名", "masters": 40, "phd_sup": 5, "top_talent": "全国体育事业突出贡献奖；百人计划；省高层次人才B类；省级教学名师；省文明教师；省青年社科专家", "key_people": [], "rank4": "C", "type": "sports"}, "北京体育职业学院": {"level": "专科", "teachers": 54, "profs_note": "信息待补充", "phd": 2, "phd_pct": "3.8%", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "双师型教师比例73.5%；北京市职业院校青年骨干教师；北京市教学名师；全国职业院校教师技能大赛二等奖", "key_people": [], "type": "sports_vocational"}, "天津体育职业学院": {"level": "专科", "teachers": 73, "assoc_note": "副高以上20-27人占比27-39%", "phd_note": "硕士以上59-64人占比80-85%", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "双师型教师39-43人占比53-57%；长期在国家队天津市一线运动队服务的师资团队", "key_people": [], "type": "sports_vocational"}, "浙江体育职业技术学院": {"level": "专科", "teachers": 91, "profs_note": "正高级职称21-25人其中国家级教练17-19人", "assoc_note": "副高级职称95人其中高级教练62-64人", "phd_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省突出贡献中青年专家2人；国家体育总局精英教练员双百培养计划12人；百人计划4人；国务院津贴7人；全国体育事业突出贡献奖3人；体育运动荣誉奖章15人", "key_people": [], "type": "sports_vocational"}, "广东体育职业技术学院": {"level": "专科", "teachers": 202, "profs_note": "高级职称占23.64%", "phd": 7, "phd_pct": "4.2%", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "双师素质教师66.67%；世界冠军7人；全国冠军7人；科技攻关专家6人；全国五一劳动奖章1人；全国技术能手2人；南粤优秀教师6人；中华人民共和国体育工作贡献章3人", "key_people": [], "type": "sports_vocational"}, "山西体育职业学院": {"level": "专科", "prov": "山西", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办体育类高职，山西省体育局主管，以竞技体育与社会体育为特色", "key_people": [], "type": "sports_vocational"}, "安徽体育运动职业技术学院": {"level": "专科", "prov": "安徽", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，安徽省体育局主管，竞技体育与运动训练特色高职", "key_people": [], "type": "sports_vocational"}, "福建体育职业技术学院": {"level": "专科", "prov": "福建", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，福建省体育局主管，竞技体育与社会体育服务", "key_people": [], "type": "sports_vocational"}, "湖南体育职业学院": {"level": "专科", "prov": "湖南", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，湖南省体育局主管，竞技体育与体育服务类专业", "key_people": [], "type": "sports_vocational"}, "湖北体育职业学院": {"level": "专科", "prov": "湖北", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办体育类高职，湖北省体育局主管", "key_people": [], "type": "sports_vocational"}, "四川体育职业学院": {"level": "专科", "prov": "四川", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，四川省体育局主管，竞技体育人才培养", "key_people": [], "type": "sports_vocational"}, "云南体育运动职业技术学院": {"level": "专科", "prov": "云南", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，云南省体育局主管，竞技与社会体育特色", "key_people": [], "type": "sports_vocational"}, "广州体育职业技术学院": {"level": "专科", "prov": "广东", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "市属公办，广州市体育局主管，培养竞技与社会体育人才", "key_people": [], "type": "sports_vocational"}, "新疆体育职业技术学院": {"level": "专科", "prov": "新疆", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，新疆维吾尔自治区体育局主管", "key_people": [], "type": "sports_vocational"}, "内蒙古体育职业学院": {"level": "专科", "prov": "内蒙古", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，内蒙古自治区体育局主管，民族传统体育特色", "key_people": [], "type": "sports_vocational"}, "宁夏体育职业学院": {"level": "专科", "prov": "宁夏", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办体育类高职，宁夏回族自治区体育局主管", "key_people": [], "type": "sports_vocational"}, "贵州体育职业学院": {"level": "专科", "prov": "贵州", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，贵州省体育局主管", "key_people": [], "type": "sports_vocational"}, "海南体育职业技术学院": {"level": "专科", "prov": "海南", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，海南省体育局主管，热带海洋与休闲体育特色", "key_people": [], "type": "sports_vocational"}, "黑龙江冰雪体育职业学院": {"level": "专科", "prov": "黑龙江", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办，以冰雪运动为特色的体育类高职", "key_people": [], "type": "sports_vocational"}, "广西体育高等专科学校": {"level": "专科", "prov": "广西", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "省属公办体育类高等专科学校，广西体育局主管", "key_people": [], "type": "sports_vocational"}, "郑州体育职业学院": {"level": "专科", "prov": "河南", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "2020年经河南省政府批准设立的民办非营利性专科高校，设7个二级学院、40个专科专业", "key_people": [], "type": "sports_vocational"}, "嵩山少林武术职业学院": {"level": "专科", "prov": "河南", "teachers_note": "信息待补充", "profs_note": "信息待补充", "masters_note": "不设", "phd_sup_note": "不设", "top_talent": "民办专科，以少林武术与民族传统体育为特色", "key_people": [], "type": "sports_vocational"}};

/* ══ 体育院校师资数据 ══ */
var scActiveTab='undergrad';
var SC_UNDERGRAD_ORDER=[
  '北京体育大学','上海体育大学','武汉体育学院','成都体育学院',
  '首都体育学院','天津体育学院','沈阳体育学院','南京体育学院',
  '广州体育学院','西安体育学院','山东体育学院','哈尔滨体育学院',
  '河北体育学院','吉林体育学院','河南体育学院'
];
var SC_VOCATIONAL_ORDER=['北京体育职业学院','天津体育职业学院','浙江体育职业技术学院','广东体育职业技术学院','山西体育职业学院','安徽体育运动职业技术学院','福建体育职业技术学院','湖南体育职业学院','湖北体育职业学院','四川体育职业学院','云南体育运动职业技术学院','广州体育职业技术学院','新疆体育职业技术学院','内蒙古体育职业学院','宁夏体育职业学院','贵州体育职业学院','海南体育职业技术学院','黑龙江冰雪体育职业学院','广西体育高等专科学校','郑州体育职业学院','嵩山少林武术职业学院'];
var RANK_COLORS={'A+':'#8A6D2F','A':'#A66030','A-':'#3F6B54','B+':'#3D5A80','B':'#1E3550','B-':'#8A94A8','C':'#64748b'};

function renderSportsColleges(){scTabSwitch('undergrad');}

function scTabSwitch(tab){
  scActiveTab=tab;
  var tabs={undergrad:'scTab1',vocational:'scTab2',compare:'scTab3'};
  Object.keys(tabs).forEach(function(k){
    var el=document.getElementById(tabs[k]);if(!el)return;
    if(k===tab){el.style.background='rgba(16,33,63,.08)';el.style.color='#10213F';el.style.fontWeight='600';el.setAttribute('aria-pressed','true');}
    else{el.style.background='transparent';el.style.color='#5A6575';el.style.fontWeight='500';el.setAttribute('aria-pressed','false');}
  });
  var c=document.getElementById('scContent');if(!c)return;
  if(tab==='undergrad')c.innerHTML=scBuildUndergrad();
  else if(tab==='vocational')c.innerHTML=scBuildVocational();
  else c.innerHTML=scBuildCompare();
}

function scStatVal(d,key,fallbackKey){
  var v=d[key];
  if(v&&typeof v==='number') return v+'人';
  if(v&&typeof v==='string'&&v!=='undefined') return v;
  var fb=d[fallbackKey];
  return (fb&&fb!=='undefined')?fb:'—';
}

function scInstCard(name,d){
  if(!d) return '';
  var iCnt=S.filter(function(s){return s.institution===name;}).length;
  var rc=d.rank4?RANK_COLORS[d.rank4]:'#64748b';
  var H='<div class="sc-inst-card" style="border-top:3px solid '+rc+';">';
  H+='<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;">';
  H+='<div><div class="sc-inst-name" title="'+esc(name)+'">'+name+'</div>';
  H+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:3px;">';
  H+='<span style="font-size:.62rem;padding:1px 5px;border-radius:3px;background:rgba(255,255,255,.06);color:#64748b;">'+d.level+'</span>';
  if(d.rank4)H+='<span class="sc-rank-badge" style="background:'+rc+'18;color:'+rc+';border:1px solid '+rc+'30;">第四轮评估 '+d.rank4+'</span>';
  if(d.level_badge)H+='<span style="padding:1px 5px;border-radius:3px;font-size:.6rem;background:rgba(162,59,78,.1);color:#A23B4E;border:1px solid rgba(162,59,78,.2);">'+d.level_badge+'</span>';
  H+='</div></div>';
  if(iCnt>0)H+='<div data-inst="'+name+'" tabindex="0" role="button" aria-label="查看 '+esc(name)+' 全部学者" onclick="filterToInst(this.dataset.inst)" style="cursor:pointer;text-align:center;padding:4px 10px;border-radius:8px;background:rgba(184,151,90,.06);border:1px solid rgba(184,151,90,.15);flex-shrink:0;"><div style="font-family:DM Mono,monospace;font-size:1rem;font-weight:700;color:#83662A;">'+iCnt+'</div><div style="font-size:.6rem;color:#64748b;">本库学者</div></div>';
  H+='</div>';
  H+='<div class="sc-stat-row">';
  var stats=[
    {v:scStatVal(d,'teachers','teachers_note'),l:'专任教师'},
    {v:scStatVal(d,'profs','profs_note'),l:'教授'},
    {v:scStatVal(d,'phd','phd_note'),l:'博士学位'},
    {v:scStatVal(d,'masters','masters_note'),l:'硕士生导师'},
    {v:scStatVal(d,'phd_sup','phd_sup_note'),l:'博士生导师'},
  ];
  stats.forEach(function(st){
    if(!st.v||st.v==='undefined'||st.v==='—') return;
    H+='<div class="sc-stat"><div class="sc-stat-v" style="font-size:'+(st.v.length>6?'.72rem':'.88rem')+';">'+st.v+'</div><div class="sc-stat-l">'+st.l+'</div></div>';
  });
  H+='</div>';
  if(d.intro){
    H+='<div style="font-size:.7rem;color:#B8C2D0;line-height:1.7;padding:9px 11px;background:rgba(184,151,90,.04);border-radius:6px;border-left:2px solid rgba(184,151,90,.35);margin-top:8px;">';
    H+='<div style="font-size:.62rem;font-weight:700;color:#83662A;margin-bottom:4px;">&#x1F3DB; 师资队伍简介</div>'+d.intro+'</div>';
  }
  if(d.top_talent){
    H+='<div style="font-size:.7rem;color:#8A94A8;line-height:1.6;padding:8px 10px;background:rgba(255,255,255,.03);border-radius:6px;border-left:2px solid rgba(184,151,90,.3);margin-top:8px;">';
    H+='<div style="font-size:.62rem;font-weight:700;color:#8A6D2F;margin-bottom:3px;">&#x2B50; 高层次人才</div>'+d.top_talent+'</div>';
  }
  if(d.key_people&&d.key_people.length){
    var scholars=d.key_people.map(function(n){return S.find(function(s){return s.n===n;});}).filter(Boolean);
    if(scholars.length){
      H+='<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">';
      scholars.forEach(function(s){
        H+='<div class="kp-chip" data-id="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+'，查看学者详情" onclick="openCardById(this.dataset.id)" style="display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:5px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);cursor:pointer;font-size:.7rem;color:#8A94A8;">';
        H+='<span style="width:18px;height:18px;border-radius:4px;background:'+s.c+'22;color:'+s.c+';display:inline-flex;align-items:center;justify-content:center;font-size:.65rem;font-weight:700;">'+s.i+'</span>'+s.n+'</div>';
      });
      H+='</div>';
    }
  }
  H+='</div>';
  return H;
}

function scBuildUndergrad(){
  var H='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;">';
  SC_UNDERGRAD_ORDER.forEach(function(name){
    var d=SPORTS_INST_STATS[name];
    if(d)H+=scInstCard(name,d);
  });
  H+='</div>';
  return H;
}

function scBuildVocational(){
  var H='<div style="margin-bottom:12px;padding:10px 14px;background:rgba(30,53,80,.05);border:1px solid rgba(30,53,80,.15);border-radius:8px;font-size:.74rem;color:#8A94A8;">';
  H+='&#x2139; 专科体育院校以实践技能和竞技训练为主，通常不设硕士/博士生导师，师资以高水平教练员和双师型教师为主。</div>';
  H+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;">';
  SC_VOCATIONAL_ORDER.forEach(function(name){
    var d=SPORTS_INST_STATS[name];
    if(d)H+=scInstCard(name,d);
  });
  H+='</div>';
  return H;
}

function scBuildCompare(){
  var METRICS=[
    {label:'专任教师总数',key:'teachers',max:900,color:'#83662A',unit:'人'},
    {label:'硕士生导师数',key:'masters',max:450,color:'#1E3550',unit:'人'},
    {label:'博士生导师数',key:'phd_sup',max:180,color:'#8A6D2F',unit:'人'},
    {label:'博士学位教师数',key:'phd',max:320,color:'#3F6B54',unit:'人'},
  ];
  var orderedInsts=SC_UNDERGRAD_ORDER.filter(function(n){return SPORTS_INST_STATS[n];});
  var H='<div style="margin-bottom:14px;font-size:.72rem;color:#64748b;">本科院校横向对比 · 仅展示有完整数据项 · 以院校官网公布为准</div>';
  METRICS.forEach(function(metric){
    H+='<div style="margin-bottom:20px;">';
    H+='<div style="font-size:.8rem;font-weight:700;color:#e2e8f0;margin-bottom:8px;display:flex;align-items:center;gap:6px;"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:'+metric.color+'"></span>'+metric.label+'</div>';
    var ranked=orderedInsts.map(function(n){return {n:n,v:SPORTS_INST_STATS[n][metric.key]||0};}).filter(function(x){return x.v>0;}).sort(function(a,b){return b.v-a.v;});
    ranked.forEach(function(item){
      var pct=Math.round(item.v/metric.max*100);
      H+='<div class="sc-bar-container" style="margin-bottom:4px;">';
      H+='<div style="display:flex;justify-content:space-between;margin-bottom:3px;"><div class="sc-bar-label">'+item.n+'</div><div style="font-family:DM Mono,monospace;font-size:.7rem;color:'+metric.color+';">'+item.v+metric.unit+'</div></div>';
      H+='<div class="sc-bar-track"><div class="sc-bar-fill" style="width:'+Math.min(100,pct)+'%;background:'+metric.color+';opacity:.75;"></div></div></div>';
    });
    H+='</div>';
  });
  H+='<div style="margin-bottom:8px;"><div style="font-size:.8rem;font-weight:700;color:#e2e8f0;margin-bottom:8px;"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#8A6D2F;margin-right:6px;"></span>学科评估等级（体育学第四轮）</div>';
  H+='<div style="display:flex;flex-wrap:wrap;gap:6px;">';
  orderedInsts.forEach(function(n){
    var d=SPORTS_INST_STATS[n];
    if(!d||!d.rank4)return;
    var c=RANK_COLORS[d.rank4];
    H+='<div style="padding:6px 12px;border-radius:7px;background:'+c+'14;border:1px solid '+c+'30;text-align:center;">';
    H+='<div style="font-size:.73rem;font-weight:700;color:'+c+';">'+n+'</div>';
    H+='<div style="font-size:.65rem;color:#64748b;margin-top:1px;">'+d.rank4+'</div></div>';
  });
  H+='</div></div>';
  return H;
}

/* v4.6-87: 启动时序安全桩 —— 机构工具函数定义在后面的脚本块，
   直接带 #institutions 等哈希启动时 renderInst 会在定义前被调用，
   导致 ReferenceError 且 instg 网格空白。先给桩，真实定义随后覆盖。 */
window.getInstUrl=window.getInstUrl||function(){return '#';};
window.getInstDept=window.getInstDept||function(){return null;};
window.getInstRank=window.getInstRank||function(){return 99999;};
(function(){
  var initial='home';
  var hash=(location.hash||'').replace('#','');
  if(hash&&document.getElementById('vw-'+hash))initial=hash;
  try{history.replaceState({view:initial},'',location.href);}catch(e){}
  if(initial==='journals'||initial==='founders'){
    /* journals / founders 数据定义在本脚本后段，延迟到 DOMContentLoaded 再路由，避免首屏直达时数据尚未赋值导致空列表 */
    document.addEventListener('DOMContentLoaded',function(){go(initial,{replace:true});},{once:true});
  }else{
    go(initial,{replace:true});
  }
})();

/* ╔════════════════════════════════════════════════════════════╗
   ║  CSSD v4.6-87 · 增强交互脚本                                  ║
   ╚════════════════════════════════════════════════════════════╝ */

/* ── 1. 回到顶部按钮 ── */
(function(){
  var btn = document.getElementById('backToTop');
  if(!btn) return;
  window.addEventListener('scroll', function(){
    if(window.scrollY > 400) btn.classList.add('show');
    else btn.classList.remove('show');
  }, {passive:true});
})();

/* ── 2. 筛选栏滚动阴影 ── */
(function(){
  var ctlb = document.querySelector('.ctlb');
  if(!ctlb) return;
  window.addEventListener('scroll', function(){
    if(window.scrollY > 80) ctlb.classList.add('scroll-shadow');
    else ctlb.classList.remove('scroll-shadow');
  }, {passive:true});
})();

/* ── 3. 页面进度条 ── */
(function(){
  var bar = document.getElementById('pageProgress');
  if(!bar) return;
  var docH = 0;
  function refreshDocH(){ docH = document.documentElement.scrollHeight - window.innerHeight; }
  function updateProgress(){
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    if(docH <= 0) refreshDocH();
    var pct = docH > 0 ? Math.min(100, Math.round(scrollTop / docH * 100)) : 0;
    bar.style.width = pct + '%';
    if(pct > 0 && pct < 100){ bar.style.opacity = '1'; }
    else { bar.style.opacity = '0'; }
  }
  window.addEventListener('resize', refreshDocH, {passive:true});
  window.addEventListener('hashchange', function(){ setTimeout(refreshDocH, 120); }, {passive:true});
  window.addEventListener('load', refreshDocH);
  window.addEventListener('scroll', updateProgress, {passive:true});
})();

/* ── 4. Toast 通知 ── */
function showToast(msg, type, duration){
  type = type || 'info';
  duration = duration || 2200;
  var container = document.getElementById('toastContainer');
  if(!container) return;
  var el = document.createElement('div');
  el.className = 'toast-item ' + type;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(function(){
    el.classList.add('out');
    setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 250);
  }, duration);
}

/* ── 5. 全局快速搜索 ── */
var _gsr_idx = -1;
var _gsr_results = [];
var _gsr_opener = null;

function openGlobalSearch(){
  var overlay = document.getElementById('globalSearchOverlay');
  var input = document.getElementById('globalSearchInput');
  if(!overlay) return;
  _gsr_opener = document.activeElement;
  overlay.classList.add('show');
  _gsr_idx = -1;
  if(input){ input.value = ''; input.focus(); renderGSR(''); }
}

function closeGlobalSearch(){
  var overlay = document.getElementById('globalSearchOverlay');
  if(overlay) overlay.classList.remove('show');
  _gsr_idx = -1;
  if(_gsr_opener && typeof _gsr_opener.focus === 'function'){
    var opener = _gsr_opener;
    _gsr_opener = null;
    opener.focus();
  }
}

function _gsrFocusable(){
  var overlay = document.getElementById('globalSearchOverlay');
  if(!overlay) return [];
  return Array.prototype.slice.call(overlay.querySelectorAll('input,select,textarea,button,[href],[tabindex]:not([tabindex="-1"])'))
    .filter(function(el){ return !el.disabled && el.offsetParent !== null; });
}

function gsrAddViewAll(res,q){
  var list=document.getElementById('gsrList');
  if(!list||!res||!res.length)return;
  var va=document.createElement('button');
  va.className='gsr-va-btn';
  va.textContent='查看全部 '+res.length+' 位匹配学者 →';
  va.onclick=function(){
    var rawQ=document.getElementById('globalSearchInput');
    var kw=rawQ?rawQ.value.trim():q;
    closeGlobalSearch();
    document.getElementById('qinp').value=kw;
    q=kw;
    go('scholars');
    setTimeout(renderSc,80);
  };
  list.appendChild(va);
}
function renderGSR(q){
  var list = document.getElementById('gsrList');
  var empty = document.getElementById('gsrEmpty');
  if(!list) return;
  if(!q || q.length < 1){
    list.innerHTML = '';
    if(empty) empty.style.display = 'none';
    // Show hot scholars
    var hot = (typeof S !== 'undefined' ? S : []).slice(0,6);
    _gsr_results = hot;
    var H = hot.map(function(s,i){
      return gsrItem(s, i, '');
    }).join('');
    list.innerHTML = H || '';
    return;
  }
  var scholars = typeof S !== 'undefined' ? S : [];
  var ql = q.toLowerCase();
  var res = scholars.filter(function(s){
    return (s.n&&s.n.includes(q)) ||
           (s.institution&&s.institution.includes(q)) ||
           (s.s&&s.s.includes(q)) ||
           (s.r&&s.r.toLowerCase().includes(ql)) ||
           (s.dL&&s.dL.includes(q)) ||
           (s.hats&&s.hats.some(function(h){return h.includes(q);}));
  }).slice(0,15);
  _gsr_results = res;
  _gsr_idx = -1;
  if(!res.length){
    list.innerHTML = '';
    if(empty) empty.style.display = 'block';
  } else {
    if(empty) empty.style.display = 'none';
    list.innerHTML = res.map(function(s,i){ return gsrItem(s,i,q); }).join('');
  gsrAddViewAll(res,q);
  }
}

function gsrItem(s, i, q){
  var DISC_COLOR = {sci:'#1E3550',psych:'#1E3550',hu:'#1E3550',train:'#1E3550',trad:'#1E3550',mgmt:'#1E3550',rehab:'#1E3550',pe:'#1E3550',eng:'#1E3550',pet:'#1E3550',law:'#1E3550'};
  var dc = DISC_COLOR[s.disc] || '#64748b';
  var name = q ? s.n.replace(new RegExp(q,'g'),'<mark>'+q+'</mark>') : s.n;
  var hat = s.hats && s.hats.length ? s.hats[0] : '';
  return '<div class="gsr-item" role="option" tabindex="0" aria-selected="false" data-idx="'+i+'" onmouseenter="_gsr_idx='+i+';updateGSRActive()" onclick="gsrOpen('+i+')">' +
    '<div class="gsr-av" style="background:'+s.c+'22;color:'+s.c+'">'+s.i+'</div>' +
    '<div style="flex:1;min-width:0"><div class="gsr-name">'+name+'</div><div class="gsr-sub" title="'+esc(orgFull(s))+'"><span class="cssd-org-trunc">'+esc(orgFull(s))+'</span>' + (hat ? ' · ⭐ '+hat : '') +'</div></div>' +
    '<div class="gsr-disc-tag" style="background:'+dc+'15;color:'+dc+';border:1px solid '+dc+'25;">'+s.dL+'</div>' +
  '</div>';
}

function updateGSRActive(){
  var items = document.querySelectorAll('.gsr-item');
  items.forEach(function(el,i){
    var on = i===_gsr_idx;
    el.classList.toggle('active',on);
    el.setAttribute('aria-selected', on ? 'true':'false');
  });
}

function gsrOpen(idx){
  var s = _gsr_results[idx];
  if(!s) return;
  closeGlobalSearch();
  if(typeof openMod === 'function') openMod(s);
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e){
  var overlay = document.getElementById('globalSearchOverlay');
  var isOpen = overlay && overlay.classList.contains('show');

  // Open search with /
  if(!isOpen && e.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){
    e.preventDefault();
    openGlobalSearch();
    return;
  }

  if(isOpen){
    if(e.key === 'Escape'){ closeGlobalSearch(); return; }
    if(e.key === 'Tab'){
      var f = _gsrFocusable();
      if(f.length){
        e.preventDefault();
        var first = f[0], last = f[f.length-1];
        if(e.shiftKey && document.activeElement === first) last.focus();
        else if(!e.shiftKey && document.activeElement === last) first.focus();
      }
      return;
    }
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      _gsr_idx = Math.min(_gsr_idx+1, _gsr_results.length-1);
      updateGSRActive();
      return;
    }
    if(e.key === 'ArrowUp'){
      e.preventDefault();
      _gsr_idx = Math.max(_gsr_idx-1, 0);
      updateGSRActive();
      return;
    }
    if(e.key === 'Enter'){
      e.preventDefault();
      if(_gsr_idx >= 0) gsrOpen(_gsr_idx);
      else if(_gsr_results.length > 0) gsrOpen(0);
      return;
    }
  }
});

// Global search input debounce
(function(){
  var inp = document.getElementById('globalSearchInput');
  if(!inp) return;
  var t = null;
  inp.addEventListener('input', function(){
    clearTimeout(t);
    t = setTimeout(function(){ renderGSR(inp.value.trim()); }, 80);
  });
})();

/* ── 6. 移动端菜单 ── */
function toggleMobileMenu(){
  var nm = document.querySelector('.nm');
  var btn = document.getElementById('mobileMenuBtn');
  if(!nm || !btn) return;
  var isOpen = nm.classList.contains('mobile-open');
  nm.classList.toggle('mobile-open');
  // 汉堡图标变 X
  var spans = btn.querySelectorAll('span');
  if(!isOpen){
    if(spans[0]) spans[0].style.transform = 'rotate(45deg) translate(4px, 4px)';
    if(spans[1]) spans[1].style.opacity = '0';
    if(spans[2]) spans[2].style.transform = 'rotate(-45deg) translate(4px, -4px)';
  } else {
    spans.forEach(function(s){ s.style.transform=''; s.style.opacity=''; });
  }
}

/* ── 7. 导出 CSV 增强提示 ── */
var _origExportCSV = (typeof exportCSV === 'function') ? exportCSV : null;
exportCSV = function(){
  if(_origExportCSV) _origExportCSV();
  showToast('📥 CSV 文件正在导出…', 'info');
};

/* ── 8. 首页日期显示 ── */
(function(){
  var el = document.getElementById('heroLiveDate');
  if(!el) return;
  var now = new Date();
  var y = now.getFullYear(), m = now.getMonth()+1, d = now.getDate();
  el.textContent = y+'年'+m+'月'+d+'日';
})();

/* ── 8.1 全站统计口径自动同步 ── */
function syncLiveMetrics(){
  if(typeof S === 'undefined' || !Array.isArray(S)) return;
  var total = S.length;
  var instN = new Set(S.map(function(s){return s.institution;}).filter(Boolean)).size;
  var today = new Date();
  var y = today.getFullYear(), m = today.getMonth()+1, d = today.getDate();
  var cnDate = y+'年'+m+'月'+d+'日';
  var isoDate = y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  var fmt = function(n){return Number(n || 0).toLocaleString('zh-CN');};

  var brand = document.getElementById('brandStats');
  if(brand) brand.textContent = 'CSSD v4.6-87 · '+fmt(total)+'人 · '+fmt(instN)+'机构';

  var hero = document.getElementById('heroDesc');
  if(hero){
    hero.innerHTML = '面向体育学学科建设、师资队伍分析、院校对标与人才评价的综合知识库。当前收录<b>'+fmt(total)+'位</b>体育学者，覆盖<b>'+fmt(instN)+'所</b>高校、医院与科研机构，支持按学科方向、院校类型、人才项目、学位授权点和研究主题进行交叉检索与分析。';
  }

  var live = document.getElementById('heroLiveDate');
  if(live) live.textContent = cnDate;

  var homeDate = document.getElementById('homeUpdateDate');
  if(homeDate) homeDate.textContent = isoDate;

  var homeTotal = document.getElementById('homeTotalCount');
  if(homeTotal) homeTotal.textContent = fmt(total);

  var homeInst = document.getElementById('homeInstCount');
  if(homeInst) homeInst.textContent = fmt(instN);

  document.querySelectorAll('.pv-date').forEach(function(el){
    el.innerHTML = '最后更新：'+isoDate+' &nbsp;·&nbsp; CSSD v4.6-87';
  });
}
syncLiveMetrics();
document.addEventListener('DOMContentLoaded', syncLiveMetrics);
window.addEventListener('load', syncLiveMetrics);

/* ── 9. 学者卡片复制名字 ── */
document.addEventListener('dblclick', function(e){
  var cn = e.target.closest('.cn');
  if(!cn) return;
  var name = cn.textContent.trim();
  if(!name) return;
  if(navigator.clipboard){
    navigator.clipboard.writeText(name).then(function(){
      showToast('已复制：' + name, 'success');
    });
  }
});

/* ── 10. KPI 数字动画（首次进入） ── */
function animateKPINumbers(){
  var knEls = document.querySelectorAll('.kn');
  knEls.forEach(function(el){
    var text = el.textContent.replace(/[^\d]/g,'');
    if(!text) return;
    var target = parseInt(text, 10);
    if(isNaN(target) || target <= 0) return;
    var duration = 900;
    var start = performance.now();
    var orig = el.textContent;
    function step(now){
      var elapsed = now - start;
      var progress = Math.min(elapsed / duration, 1);
      var ease = 1 - Math.pow(1 - progress, 3);
      var cur = Math.round(ease * target);
      el.textContent = orig.replace(text, cur.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
      if(progress < 1) requestAnimationFrame(step);
      else el.textContent = orig.replace(text, target.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
    }
    requestAnimationFrame(step);
  });
}
// 延迟触发，等KPI渲染完成
setTimeout(animateKPINumbers, 600);

/* ── 11. 学者卡片数量信息增强 ── */
(function updateRinfo(){
  var t = document.getElementById('rinfo');
  if(!t) return;
  // 每次渲染后的高亮数字已由原始代码处理，此处添加额外 aria 描述
  t.setAttribute('aria-live', 'polite');
})();

/* ══════════════════════════════════════════════════════════════
   期刊学术板块 · Journal Academic Resources
   ══════════════════════════════════════════════════════════════ */

/* ── 国内体育学期刊数据 ── */
const JNL_CN = [
  // ── CSSCI 来源期刊（体育学）12 种 · 北大核心双收录 ──
  {
    id:'c01', name:'体育科学', en:'China Sport Science',
    host:'中国体育科学学会', freq:'月刊', founded:1981,
    issn:'1000-677X', cn:'11-1295/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'中国体育科学学会主办的综合性体育学术期刊，刊载运动科学、体育教育、体育社会学等领域研究成果。',
    color:'linear-gradient(90deg,#B8975A,#8A6D2F)',
    url:'https://tykx.xml-journal.net'
  },
  {
    id:'c02', name:'北京体育大学学报', en:'Journal of Beijing Sport University',
    host:'北京体育大学', freq:'月刊', founded:1959,
    issn:'1007-3612', cn:'11-3785/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'北体大主办的综合性体育学术期刊，覆盖运动训练、体育教育、运动人体科学等方向，CSSCI核心期刊，在体育学领域影响广泛。',
    color:'linear-gradient(90deg,#3D5A80,#0A1B31)',
    url:'https://bjtd.cbpt.cnki.net/portal'
  },
  {
    id:'c03', name:'上海体育大学学报', en:'Journal of Shanghai University of Sport',
    host:'上海体育大学', freq:'月刊', founded:1959,
    issn:'2097-3799', cn:'31-2198/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'上海体育大学主办，原名《上海体育学院学报》，刊载运动人体科学、体育教育、运动心理学等方向研究。',
    color:'linear-gradient(90deg,#3F6B54,#2F5D4A)',
    url:'https://shtyxyxb.xml-journal.net'
  },
  {
    id:'c04', name:'体育与科学', en:'Sport and Science',
    host:'江苏省体育科学研究所', freq:'双月刊', founded:1980,
    issn:'1004-4590', cn:'32-1208/G8',
    tags:['cssci','pku'], field:'综合·人文',
    desc:'创刊于1980年，人文社科类体育期刊，刊载体育哲学、体育社会学、体育史学等方向研究，是CSSCI体育学重要期刊之一。',
    color:'linear-gradient(90deg,#1E3550,#0A1B31)',
    url:'https://tyyk.cbpt.cnki.net/'
  },
  {
    id:'c05', name:'体育学刊', en:'Journal of Physical Education',
    host:'华南理工大学、华南师范大学', freq:'双月刊', founded:1994,
    issn:'1006-7116', cn:'44-1404/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'华南理工大学和华南师范大学联合主办，覆盖体育社会学、体育管理、体育教育等方向。',
    color:'linear-gradient(90deg,#A23B4E,#A23B4E)',
    url:'https://tyxk.scnu.edu.cn'
  },
  {
    id:'c06', name:'中国体育科技', en:'China Sport Science and Technology',
    host:'国家体育总局体育科学研究所', freq:'月刊', founded:1959,
    issn:'1002-9826', cn:'11-2284/G8',
    tags:['cssci','pku'], field:'运动训练·科技',
    desc:'国家体育总局体育科学研究所主办，专注竞技体育科学、运动训练理论与实践，承担大量奥运攻关课题研究成果发表。',
    color:'linear-gradient(90deg,#A66030,#A66030)',
    url:'https://zgty.cbpt.cnki.net/portal'
  },
  {
    id:'c09', name:'武汉体育学院学报', en:'Journal of Wuhan Institute of Physical Education',
    host:'武汉体育学院', freq:'月刊', founded:1959,
    issn:'1000-520X', cn:'42-1105/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'武汉体育学院主办，历史悠久，覆盖体育教育、运动训练、体育管理等多学科方向，是中部地区重要的体育学核心期刊。',
    color:'linear-gradient(90deg,#B8975A,#B8975A)',
    url:'https://wtxb.cbpt.cnki.net/wkg/WebPublication/index.aspx?mid=wtxb'
  },
  {
    id:'c10', name:'成都体育学院学报', en:'Journal of Chengdu Sport University',
    host:'成都体育学院', freq:'双月刊', founded:1960,
    issn:'1001-9154', cn:'51-1097/G8',
    tags:['cssci','pku'], field:'综合·武术',
    desc:'成都体育学院主办，在民族传统体育、武术、体育史学等方向具有较强优势，北大核心期刊，西南地区体育学重要刊物。',
    color:'linear-gradient(90deg,#A23B4E,#7E2C3A)',
    url:'https://cdtyxb.cdsu.edu.cn/'
  },
  {
    id:'c11', name:'西安体育学院学报', en:'Journal of Xi\'an Physical Education University',
    host:'西安体育学院', freq:'双月刊', founded:1984,
    issn:'1001-747X', cn:'61-1198/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'西安体育学院主办，覆盖体育社会学、运动训练、体育教育等领域，是西北地区重要的体育学北大核心期刊。',
    color:'linear-gradient(90deg,#3F6B54,#24473C)',
    url:'https://xaty.cbpt.cnki.net/portal'
  },
  {
    id:'c13', name:'天津体育学院学报', en:'Journal of Tianjin University of Sport',
    host:'天津体育学院', freq:'双月刊', founded:1981,
    issn:'1005-0000', cn:'12-1140/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'天津体育学院主办，北方地区重要体育学核心期刊，2025-2026年CSSCI来源期刊，刊载运动训练、体育教育、运动科学等多方向研究。',
    color:'linear-gradient(90deg,#1E3550,#0A1B31)',
    url:'https://tjty.cbpt.cnki.net/portal'
  },
  {
    id:'c14', name:'沈阳体育学院学报', en:'Journal of Shenyang Sport University',
    host:'沈阳体育学院', freq:'双月刊', founded:1982,
    issn:'1004-0560', cn:'21-1081/G8',
    tags:['cssci','pku'], field:'综合·冬季运动',
    desc:'沈阳体育学院主办，在冬季运动、冰雪体育、北方民族体育研究方向具有特色，北大核心期刊，东北地区重要体育学刊物。',
    color:'linear-gradient(90deg,#3D5A80,#0A1B31)',
    url:'https://stxb.magtech.com.cn/CN/1004-0560/home.shtml'
  },
  {
    id:'c21', name:'体育学研究', en:'Journal of Sports Research',
    host:'南京体育学院', freq:'双月刊', founded:1987,
    issn:'2096-5656', cn:'32-1881/G8',
    tags:['cssci','pku'], field:'综合',
    desc:'原《南京体育学院学报（社会科学版）》，2018年更名为《体育学研究》，2025-2026年CSSCI来源期刊，聚焦体育基本理论、体育人文社会学等领域。',
    color:'linear-gradient(90deg,#3F6B54,#2F5D4A)',
    url:'https://ntxb.nsi.edu.cn/tyxyj/njtyxyxbsk/home'
  },
  // ── CSSCI 扩展版来源期刊（体育学）3 种 ──
  {
    id:'c15', name:'首都体育学院学报', en:'Journal of Capital University of Physical Education and Sports',
    host:'首都体育学院', freq:'双月刊', founded:1989,
    issn:'1009-783X', cn:'11-4513/G',
    tags:['cssci_e','pku'], field:'综合·体育管理',
    desc:'首都体育学院主办，聚焦体育管理、体育政策、竞技体育管理等方向，是北京地区重要体育学核心期刊。',
    color:'linear-gradient(90deg,#A66030,#7E4A30)',
    url:'http://sdtyxyxb.magtechjournal.com/CN/1009-783X/home.shtml'
  },
  {
    id:'c08', name:'体育文化导刊', en:'Sports Culture Guide',
    host:'国家体育总局体育文化发展中心', freq:'月刊', founded:2000,
    issn:'1671-1572', cn:'11-4612/G8',
    tags:['cssci_e','pku'], field:'体育人文·管理',
    desc:'国家体育总局体育文化发展中心主办，刊载体育文化、体育产业、体育政策等人文社科方向研究，CSSCI扩展版来源期刊。',
    color:'linear-gradient(90deg,#1E3550,#1E3550)',
    url:'https://www.olympic.cn/museum/tywhdk/'
  },
  {
    id:'c16', name:'山东体育学院学报', en:'Journal of Shandong Sport University',
    host:'山东体育学院', freq:'双月刊', founded:1985,
    issn:'1006-2076', cn:'37-1013/G8',
    tags:['cssci_e','pku'], field:'综合',
    desc:'山东体育学院主办，CSSCI 扩展版来源期刊，刊载体育学各领域学术研究成果。',
    color:'linear-gradient(90deg,#A23B4E,#8C3A52)',
    url:'https://tire.cbpt.cnki.net/portal/'
  },
  // ── 已并入「其他」（CSCD/非CSSCI）──
  {
    id:'c07', name:'中国运动医学杂志', en:'Chinese Journal of Sports Medicine',
    host:'中国体育科学学会', freq:'月刊', founded:1982,
    issn:'1000-6710', cn:'11-1298/R',
    tags:['pku', 'cscd'], field:'运动医学·康复',
    desc:'中国体育科学学会主办，刊载运动医学、运动创伤、运动生理、运动营养等方向研究，北大核心与 CSCD 来源期刊。',
    color:'linear-gradient(90deg,#3D5A80,#1E3550)',
    url:'https://ydyx.cbpt.cnki.net/WKD/WebPublication/index.aspx?mid=ydyx'
  },
  {
    id:'c12', name:'广州体育学院学报', en:'Journal of Guangzhou Sport University',
    host:'广州体育学院', freq:'双月刊', founded:1981,
    issn:'1007-323X', cn:'44-1129/G8',
    tags:['pku'], field:'综合',
    desc:'广州体育学院主办的综合性体育学术期刊，北大核心期刊，关注岭南体育文化、竞技体育、群众体育等方向。',
    color:'linear-gradient(90deg,#3D5A80,#1E3550)',
    url:'https://gtxb.gzsport.edu.cn/CN/1007-323X/home.shtml'
  },
  {
    id:'c20', name:'体育教学', en:'Teaching of Physical Education',
    host:'首都体育学院', freq:'月刊', founded:1981,
    issn:'1005-2410', cn:'11-3145/G8',
    tags:[], field:'学校体育·体育教育',
    desc:'首都体育学院主办，刊载中小学体育教育、学校体育政策、体育课程改革等内容。',
    color:'linear-gradient(90deg,#3F6B54,#26443F)',
    url:'https://tyjx.cbpt.cnki.net/'
  },
  // ── 其他 ──
  {
    id:'c17', name:'哈尔滨体育学院学报', en:'Journal of Harbin Sport University',
    host:'哈尔滨体育学院', freq:'双月刊', founded:1983,
    issn:'1008-2808', cn:'23-1243/G8',
    tags:[], field:'综合·冰雪',
    desc:'哈尔滨体育学院主办的综合性体育学术期刊，以冰雪运动等冬季项目研究为特色。',
    color:'linear-gradient(90deg,#3D5A80,#1E3550)',
    url:'https://hrty.cbpt.cnki.net/portal/'
  },
  {
    id:'c19', name:'冰雪运动', en:'China Winter Sports',
    host:'中国滑冰协会、中国冰球协会、中国滑雪协会', freq:'双月刊', founded:1979,
    issn:'1002-3488', cn:'23-1223/G8',
    tags:[], field:'冬季运动·冰雪',
    desc:'国家体育总局冬季运动管理中心主管，刊载冰雪运动科学、冬季项目技战术等研究。',
    color:'linear-gradient(90deg,#1E3550,#10213F)',
    url:'http://bxyd.org.cn'
  },
  {
    id:'c18', name:'武术研究', en:'Wushu Studies',
    host:'山西体育文化传媒有限公司', freq:'月刊', founded:2004,
    issn:'2096-1839', cn:'14-1387/G8',
    tags:[], field:'武术·民族传统体育',
    desc:'山西省体育局主管、山西体育文化传媒有限公司主办，曾用刊名《搏击》，刊载武术、太极拳、散打及民族传统体育研究。',
    color:'linear-gradient(90deg,#A23B4E,#5E2028)',
    url:'https://www.ncpssd.cn/journal/details?gch=81526A'
  },
  // ── 一般学术期刊（登记信息据国家新闻出版署期刊查询）35 种 ──
  {id:'c22', name:'体育教育学刊', en:'Journal of Physical Education', host:'武汉体育学院', freq:'双月刊', founded:1985, issn:'2097-1028', cn:'42-1922/G8', tags:[], kind:'gen', field:'体育教育', desc:'湖北省教育厅主管，武汉体育学院主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://tyhs.cbpt.cnki.net/portal'},
  {id:'c23', name:'体育科研', en:'Sport Science Research', host:'上海体育科学研究所（上海市反兴奋剂中心）', freq:'双月刊', founded:1962, issn:'1006-1207', cn:'31-1194/G8', tags:[], kind:'gen', field:'综合', desc:'上海体育局主管，上海体育科学研究所（上海市反兴奋剂中心）主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://tyka.cbpt.cnki.net/portal'},
  {id:'c24', name:'南京体育学院学报', en:'', host:'南京体育学院', freq:'月刊', founded:2002, issn:'2096-5648', cn:'32-1882/G8', tags:[], kind:'gen', field:'综合', desc:'江苏省教育厅主管，南京体育学院主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'http://ntxb.nsi.edu.cn/xb/njtyxyxbzk/home'},
  {id:'c25', name:'体育科技文献通报', en:'', host:'国家体育总局体育信息中心', freq:'月刊', founded:1993, issn:'1005-0256', cn:'11-3262/G8', tags:[], kind:'gen', field:'综合', desc:'国家体育总局主管，国家体育总局体育信息中心主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://spor.cbpt.cnki.net/portal'},
  {id:'c26', name:'河北体育学院学报', en:'Journal of Hebei Sport University', host:'河北体育学院', freq:'双月刊', founded:1987, issn:'1008-3596', cn:'13-1237/G8', tags:[], kind:'gen', field:'综合', desc:'河北省教育厅主管，河北体育学院主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://xb.hepec.edu.cn'},
  {id:'c27', name:'体育研究与教育', en:'Sports Research and Education', host:'山西师范大学', freq:'双月刊', founded:1986, issn:'2095-235X', cn:'14-1366/G8', tags:[], kind:'gen', field:'综合·体育教育', desc:'山西省教育厅主管，山西师范大学主办。曾用刊名《山西师大体育学院学报》。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://sxst.cbpt.cnki.net/portal'},
  {id:'c28', name:'吉林体育学院学报', en:'Journal of Jilin Sport University', host:'吉林体育学院', freq:'双月刊', founded:1985, issn:'1672-1365', cn:'22-1286/G8', tags:[], kind:'gen', field:'综合', desc:'吉林省体育局主管，吉林体育学院主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://jlty.cbpt.cnki.net/portal'},
  {id:'c29', name:'浙江体育科学', en:'Zhejiang Sport Science', host:'浙江体育科学研究所（浙江省反兴奋剂中心）', freq:'双月刊', founded:1979, issn:'1004-3624', cn:'33-1128/G8', tags:[], kind:'gen', field:'综合', desc:'浙江省体育局主管，浙江体育科学研究所（浙江省反兴奋剂中心）主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://zjtk.cbpt.cnki.net/portal'},
  {id:'c30', name:'湖北体育科技', en:'Hubei Sports Science', host:'湖北省体育科学研究所', freq:'双月刊', founded:1981, issn:'1003-983X', cn:'42-1177/G8', tags:[], kind:'gen', field:'综合', desc:'湖北省体育局主管，湖北省体育科学研究所主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.ncpssd.cn/journal/details?gch=83088X'},
  {id:'c31', name:'四川体育科学', en:'Sichuan Sports Science', host:'四川省体育科学研究所（四川省反兴奋剂中心）', freq:'双月刊', founded:1982, issn:'1007-6891', cn:'51-1136/G8', tags:[], kind:'gen', field:'综合', desc:'四川省体育局主管，四川省体育科学研究所（四川省反兴奋剂中心）主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://sctk.cbpt.cnki.net/portal'},
  {id:'c32', name:'辽宁体育科技', en:'Liaoning Sport Science and Technology', host:'辽宁省体育事业发展中心', freq:'双月刊', founded:1979, issn:'1007-6204', cn:'21-1364/G8', tags:[], kind:'gen', field:'综合', desc:'辽宁省体育局主管，辽宁省体育事业发展中心主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://lntk.cbpt.cnki.net/portal'},
  {id:'c33', name:'体育科技', en:'Sport Science and Technology', host:'广西体育科学研究所', freq:'双月刊', founded:1979, issn:'1003-1359', cn:'45-1171/G8', tags:[], kind:'gen', field:'综合', desc:'广西壮族自治区体育局主管，广西体育科学研究所主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://tykj.cbpt.cnki.net/portal'},
  {id:'c34', name:'山东体育科技', en:'Shandong Sports Science & Technology', host:'山东体育科学学会、山东省体育科研中心', freq:'双月刊', founded:1979, issn:'1009-9840', cn:'37-1011/G8', tags:[], kind:'gen', field:'综合', desc:'山东省体育局主管，山东体育科学学会、山东省体育科研中心主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://stkj.cbpt.cnki.net/portal'},
  {id:'c35', name:'福建体育科技', en:'Fujian Sports Science and Technology', host:'福建省体育科学学会、福建省体育科学研究所', freq:'双月刊', founded:1982, issn:'1004-8790', cn:'35-1093/G8', tags:[], kind:'gen', field:'综合', desc:'福建省体育局主管，福建省体育科学学会、福建省体育科学研究所主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://fuji.chinajournal.net.cn'},
  {id:'c36', name:'安徽体育科技', en:'Journal of Anhui Sports Science', host:'安徽体育运动技术职业学院、安徽省体育科学学会', freq:'双月刊', founded:1980, issn:'1008-7761', cn:'34-1153/N', tags:[], kind:'gen', field:'综合', desc:'安徽省体育局主管，安徽体育运动技术职业学院、安徽省体育科学学会主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://atkj.cbpt.cnki.net/portal'},
  {id:'c37', name:'体育科学研究', en:'Sports Science Research', host:'集美大学', freq:'双月刊', founded:1984, issn:'1007-7413', cn:'35-1189/G8', tags:[], kind:'gen', field:'综合', desc:'集美大学主管主办。曾用刊名《福建体育学院学报》。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://xuebaobangong.jmu.edu.cn/tyb/'},
  {id:'c38', name:'当代体育科技', en:'Contemporary Sports Technology', host:'黑龙江文化产业投资控股集团有限公司', freq:'旬刊', founded:2011, issn:'2095-2813', cn:'23-1579/G8', tags:[], kind:'gen', field:'综合', desc:'黑龙江文化产业投资控股集团有限公司主管主办。曾用刊名《精武》。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'http://www.ddtykj.com/'},
  {id:'c39', name:'冰雪体育创新研究', en:'', host:'黑龙江文化产业投资控股集团有限公司', freq:'半月刊', founded:2020, issn:'2096-8485', cn:'23-1611/G8', tags:[], kind:'gen', field:'冬季运动·冰雪', desc:'黑龙江文化产业投资控股集团有限公司主管主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_807760.html'},
  {id:'c40', name:'运动精品', en:'Physical Education Review', host:'广西壮族自治区体育科学研究所', freq:'双月刊', founded:1982, issn:'1004-2644', cn:'45-1296/G8', tags:[], kind:'gen', field:'综合', desc:'广西壮族自治区体育局主管，广西壮族自治区体育科学研究所主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://ydxs.cbpt.cnki.net/portal'},
  {id:'c41', name:'体育师友', en:'', host:'广州体育学院', freq:'双月刊', founded:1978, issn:'1006-1487', cn:'44-1384/G8', tags:[], kind:'gen', field:'学校体育·体育教育', desc:'广州体育学院主管主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://tysy.gzsport.edu.cn/CN/home'},
  {id:'c42', name:'中国体育教练员', en:'Chinese Sports Coaches', host:'上海体育学院、中华全国体育总会科教部', freq:'季刊', founded:1993, issn:'1006-8732', cn:'31-1644/G8', tags:[], kind:'gen', field:'运动训练', desc:'上海教育委员会主管，上海体育学院、中华全国体育总会科教部主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://tyjl.cbpt.cnki.net/portal'},
  {id:'c43', name:'青少年体育', en:'Youth Sport', host:'北京体育大学', freq:'月刊', founded:2012, issn:'2095-4581', cn:'10-1081/G8', tags:[], kind:'gen', field:'青少年体育', desc:'国家体育总局主管，北京体育大学主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://qsty.cbpt.cnki.net/portal'},
  {id:'c44', name:'中国学校体育', en:'', host:'中国大学生体育协会、中国中学生体育协会', freq:'月刊', founded:1981, issn:'1004-7662', cn:'11-2999/G8', tags:[], kind:'gen', field:'学校体育·体育教育', desc:'教育部主管，中国大学生体育协会、中国中学生体育协会主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://zgxt.cbpt.cnki.net/portal'},
  {id:'c45', name:'校园足球', en:'', host:'中国中学生体育协会', freq:'月刊', founded:1995, issn:'2096-0352', cn:'10-1333/G8', tags:[], kind:'gen', field:'学校体育·足球', desc:'教育部主管，中国中学生体育协会主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_813152.html'},
  {id:'c46', name:'体育世界', en:'', host:'陕西体育世界杂志社', freq:'月刊', founded:1972, issn:'1002-2430', cn:'61-1019/G8', tags:[], kind:'gen', field:'综合', desc:'陕西省体育局主管，陕西体育世界杂志社主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.sxsportsworld.com'},
  {id:'c47', name:'体育风尚', en:'Sport & Style', host:'深圳市体育局', freq:'月刊', founded:1985, issn:'1674-1552', cn:'44-1641/G8', tags:[], kind:'gen', field:'综合', desc:'深圳市体育局主管主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_806798.html'},
  {id:'c48', name:'体育视野', en:'', host:'江西省报刊传媒有限责任公司', freq:'半月刊', founded:2020, issn:'2096-8817', cn:'36-1353/G8', tags:[], kind:'gen', field:'综合', desc:'中文天地出版传媒集团股份有限公司主管，江西省报刊传媒有限责任公司主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://tydw.cbpt.cnki.net/portal'},
  {id:'c49', name:'复印报刊资料（体育）', en:'', host:'中国人民大学', freq:'月刊', founded:'', issn:'1001-3253', cn:'11-4315/G8', tags:[], kind:'gen', field:'综合·文献转载', desc:'教育部主管，中国人民大学主办。二次文献刊，选印已发表的体育学论文。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_813332.html'},
  {id:'c50', name:'运动科学与健康研究', en:'', host:'北京金盾出版社', freq:'双月刊', founded:2025, issn:'2097-5457', cn:'10-2026/R', tags:[], kind:'gen', field:'运动科学·健康', desc:'中国融通文化教育集团有限公司主管，北京金盾出版社主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.rtcmjournal.com/CN/home'},
  {id:'c51', name:'文体用品与科技', en:'Science & Technology of Stationery & Sporting Goods', host:'中国文教体育用品协会、全国文教体育用品信息中心、北京市文教体育用品研究所', freq:'半月刊', founded:'', issn:'1006-8902', cn:'11-3762/TS', tags:[], kind:'gen', field:'体育用品·产业', desc:'中国轻工业联合会主管，中国文教体育用品协会、全国文教体育用品信息中心、北京市文教体育用品研究所主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'http://www.chinassinfo.com/'},
  {id:'c52', name:'体育时空', en:'', host:'新疆体育科研所', freq:'', founded:'', issn:'1009-9328', cn:'65-1212/G8', tags:[], kind:'gen', field:'综合', desc:'ISSN 据第三方信息，待核实。新疆维吾尔自治区体育局主管，新疆体育科研所主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812020.html'},
  {id:'c53', name:'西藏体育', en:'', host:'西藏自治区体育局', freq:'季刊', founded:'', issn:'', cn:'54-1023/G8', tags:[], kind:'gen', field:'地方体育', desc:'登记状态正常，近期出刊情况待核实。西藏自治区体育局主管主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_811813.html'},
  {id:'c54', name:'新疆体育', en:'', host:'新疆体育科学研究所', freq:'', founded:'', issn:'', cn:'65-1066/G8', tags:[], kind:'gen', field:'地方体育', desc:'新疆维吾尔自治区体育局主管，新疆体育科学研究所主办。维吾尔文期刊。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812019.html'},
  {id:'c55', name:'中小学体育', en:'', host:'伊犁哈萨克自治州体育总会', freq:'季刊', founded:'', issn:'1004-5244', cn:'65-1060/G8', tags:[], kind:'gen', field:'学校体育·体育教育', desc:'伊犁哈萨克自治州体育总会主管主办。哈萨克文期刊。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_811962.html'},
  {id:'c56', name:'中国体育年鉴', en:'', host:'国家体育总局体育文化发展中心', freq:'年刊', founded:1964, issn:'1006-9615', cn:'11-3789/G8', tags:[], kind:'gen', field:'体育年鉴·资料', desc:'国家体育总局主管，国家体育总局体育文化发展中心主办。年鉴类连续出版物。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.olympic.cn/museum/zgtynj/'},
  // ── 科普与大众体育期刊（登记信息据国家新闻出版署期刊查询）42 种 ──
  {id:'c57', name:'新体育', en:'New Sports', host:'中国体育报业总社有限公司', freq:'月刊', founded:1950, issn:'0441-3679', cn:'11-1457/G8', tags:[], kind:'pop', field:'综合', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812722.html'},
  {id:'c58', name:'中国体育', en:'China Sports', host:'中国体育报业总社有限公司', freq:'', founded:'', issn:'0577-8948', cn:'11-1538/G8', tags:[], kind:'pop', field:'综合', desc:'国家体育总局主管，中国体育报业总社有限公司主办。英文期刊。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812725.html'},
  {id:'c59', name:'体育博览', en:'', host:'北京体育博览文化出版有限公司、北京市体育科学研究所', freq:'月刊', founded:1978, issn:'1002-3259', cn:'11-1383/G8', tags:[], kind:'pop', field:'综合', desc:'北京市体育局主管，北京体育博览文化出版有限公司、北京市体育科学研究所主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_806207.html'},
  {id:'c60', name:'娱乐体育', en:'', host:'北京体育博览文化出版有限公司、北京市体育科学研究所', freq:'', founded:'', issn:'1674-2613', cn:'11-5675/G8', tags:[], kind:'pop', field:'综合', desc:'ISSN 据第三方信息，待核实。北京市体育局主管，北京体育博览文化出版有限公司、北京市体育科学研究所主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_806210.html'},
  {id:'c61', name:'全运动', en:'Full Sport', host:'北京体育博览文化出版有限公司、北京市体育科学研究所', freq:'', founded:'', issn:'1673-8276', cn:'11-5536/G8', tags:[], kind:'pop', field:'综合', desc:'ISSN 据第三方信息，待核实。北京市体育局主管，北京体育博览文化出版有限公司、北京市体育科学研究所主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_806209.html'},
  {id:'c62', name:'武魂', en:'The Spirit of Kungfu', host:'北京体育博览文化出版有限公司、北京市体育科学研究所', freq:'', founded:'', issn:'1002-3267', cn:'11-1382/G8', tags:[], kind:'pop', field:'武术', desc:'登记状态正常，近期出刊情况待核实。ISSN 据第三方信息，待核实。北京市体育局主管，北京体育博览文化出版有限公司、北京市体育科学研究所主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_806206.html'},
  {id:'c63', name:'全体育', en:'', host:'体坛传媒集团股份有限公司', freq:'', founded:'', issn:'1672-4240', cn:'43-1414/G8', tags:[], kind:'pop', field:'综合', desc:'湖南文体旅产业集团有限公司主管，体坛传媒集团股份有限公司主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808373.html'},
  {id:'c64', name:'当代体育', en:'', host:'黑龙江文化产业投资控股集团有限公司', freq:'月刊', founded:'', issn:'1002-6169', cn:'23-1015/G8', tags:[], kind:'pop', field:'综合', desc:'黑龙江文化产业投资控股集团有限公司主管主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_807759.html'},
  {id:'c65', name:'体育画报', en:'', host:'中国体育报业总社有限公司', freq:'', founded:'', issn:'1002-879X', cn:'11-1419/G8', tags:[], kind:'pop', field:'综合', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812721.html'},
  {id:'c66', name:'运动-休闲', en:'', host:'中国体育报业总社有限公司', freq:'', founded:'', issn:'1006-0855', cn:'11-3289/G8', tags:[], kind:'pop', field:'休闲体育', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812729.html'},
  {id:'c67', name:'朝气', en:'', host:'中国体育报业总社有限公司', freq:'', founded:'', issn:'', cn:'10-1647/G8', tags:[], kind:'pop', field:'综合', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812730.html'},
  {id:'c68', name:'健身科学', en:'', host:'中共黑龙江省委奋斗杂志社', freq:'', founded:'', issn:'1008-0295', cn:'23-1415/G8', tags:[], kind:'pop', field:'健身·健康', desc:'登记状态正常，近期出刊情况待核实。ISSN 据第三方信息，待核实。中共黑龙江省委奋斗杂志社主管主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_807562.html'},
  {id:'c69', name:'运动与健康', en:'Sports and Health', host:'武汉新闻传媒有限公司', freq:'月刊', founded:'', issn:'2097-2288', cn:'42-1933/G8', tags:[], kind:'pop', field:'健身·健康', desc:'武汉出版社主管，武汉新闻传媒有限公司主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808013.html'},
  {id:'c70', name:'健身气功', en:'', host:'国家体育总局健身气功管理中心、中国健身气功协会、中国体育报业总社有限公司', freq:'双月刊', founded:'', issn:'1672-917X', cn:'11-5242/G8', tags:[], kind:'pop', field:'健身气功', desc:'国家体育总局主管，国家体育总局健身气功管理中心、中国健身气功协会、中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812738.html'},
  {id:'c71', name:'健与美', en:'Fitness & Beauty', host:'中国体育报业总社有限公司', freq:'月刊', founded:1980, issn:'1002-8803', cn:'11-1418/G8', tags:[], kind:'pop', field:'健身健美', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812720.html'},
  {id:'c72', name:'篮球', en:'Basketball', host:'中国体育报业总社有限公司、中国篮球协会', freq:'月刊', founded:'', issn:'1000-3460', cn:'11-1286/G8', tags:[], kind:'pop', field:'篮球', desc:'国家体育总局主管，中国体育报业总社有限公司、中国篮球协会主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812711.html'},
  {id:'c73', name:'扣篮', en:'', host:'体坛传媒集团股份有限公司', freq:'', founded:'', issn:'1673-856X', cn:'43-1473/G8', tags:[], kind:'pop', field:'篮球', desc:'湖南文体旅产业集团有限公司主管，体坛传媒集团股份有限公司主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808376.html'},
  {id:'c74', name:'NBA特刊', en:'', host:'山西教育教辅传媒集团有限责任公司', freq:'半月刊', founded:2003, issn:'1671-9093', cn:'14-1309/G8', tags:[], kind:'pop', field:'篮球', desc:'山西省教育厅主管，山西教育教辅传媒集团有限责任公司主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_810188.html'},
  {id:'c75', name:'足球世界', en:'', host:'中国体育报业总社有限公司', freq:'月刊', founded:1980, issn:'2095-1965', cn:'10-1006/G8', tags:[], kind:'pop', field:'足球', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812707.html'},
  {id:'c76', name:'足球周刊', en:'', host:'体坛传媒集团股份有限公司', freq:'半月刊', founded:2001, issn:'1671-0738', cn:'43-1353/G8', tags:[], kind:'pop', field:'足球', desc:'湖南文体旅产业集团有限公司主管，体坛传媒集团股份有限公司主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808372.html'},
  {id:'c77', name:'乒乓世界', en:'Table Tennis World', host:'中国体育报业总社有限公司、中国乒乓球协会', freq:'月刊', founded:1981, issn:'1000-3452', cn:'11-1292/G8', tags:[], kind:'pop', field:'乒乓球', desc:'国家体育总局主管，中国体育报业总社有限公司、中国乒乓球协会主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812715.html'},
  {id:'c78', name:'羽毛球', en:'Badminton', host:'中国体育报业总社有限公司', freq:'月刊', founded:2006, issn:'2095-3100', cn:'10-1036/G8', tags:[], kind:'pop', field:'羽毛球', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812708.html'},
  {id:'c79', name:'网球天地', en:'', host:'中国体育报业总社有限公司、中国网球协会', freq:'月刊', founded:1995, issn:'1006-2300', cn:'11-3584/G8', tags:[], kind:'pop', field:'网球', desc:'国家体育总局主管，中国体育报业总社有限公司、中国网球协会主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812731.html'},
  {id:'c80', name:'网羽世界', en:'', host:'辽宁音像出版社有限责任公司', freq:'', founded:'', issn:'1672-8920', cn:'21-1511/G8', tags:[], kind:'pop', field:'网球·羽毛球', desc:'ISSN 据第三方信息，待核实。北方联合出版传媒（集团）股份有限公司主管，辽宁音像出版社有限责任公司主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_809314.html'},
  {id:'c81', name:'高尔夫', en:'', host:'中国体育报业总社有限公司', freq:'月刊', founded:'', issn:'1009-6698', cn:'11-4510/G8', tags:[], kind:'pop', field:'高尔夫', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812735.html'},
  {id:'c82', name:'高尔夫大师', en:'Golf Digest', host:'体坛传媒集团股份有限公司', freq:'月刊', founded:'', issn:'1673-3223', cn:'43-1438/G8', tags:[], kind:'pop', field:'高尔夫', desc:'湖南文体旅产业集团有限公司主管，体坛传媒集团股份有限公司主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808374.html'},
  {id:'c83', name:'田径', en:'Track and Field', host:'中国体育报业总社有限公司、中国田径协会', freq:'月刊', founded:1980, issn:'1000-3509', cn:'11-1287/G8', tags:[], kind:'pop', field:'田径', desc:'国家体育总局主管，中国体育报业总社有限公司、中国田径协会主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812712.html'},
  {id:'c84', name:'游泳', en:'Swimming', host:'中国游泳协会、中国体育报业总社有限公司', freq:'双月刊', founded:'', issn:'1000-3495', cn:'11-1289/G8', tags:[], kind:'pop', field:'游泳', desc:'国家体育总局主管，中国游泳协会、中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812713.html'},
  {id:'c85', name:'水上运动', en:'', host:'辽宁北方期刊出版集团有限公司', freq:'月刊', founded:2025, issn:'2097-5325', cn:'21-1622/G8', tags:[], kind:'pop', field:'水上运动', desc:'辽宁北方期刊出版集团有限公司主管主办。2024 年由《垂钓》更名并启用新刊号。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202408/t20240814_858521.html'},
  {id:'c86', name:'冰雪界', en:'', host:'中国体育报业总社有限公司', freq:'', founded:'', issn:'2096-6741', cn:'10-1615/G8', tags:[], kind:'pop', field:'冬季运动·冰雪', desc:'ISSN 据第三方信息，待核实。国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812732.html'},
  {id:'c87', name:'围棋天地', en:'', host:'中国体育报业总社有限公司、中国围棋协会', freq:'月刊', founded:'', issn:'1002-8706', cn:'11-1461/G8', tags:[], kind:'pop', field:'围棋', desc:'国家体育总局主管，中国体育报业总社有限公司、中国围棋协会主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812724.html'},
  {id:'c88', name:'桥牌', en:'', host:'中国体育报业总社有限公司', freq:'月刊', founded:'', issn:'1000-3479', cn:'11-1290/G8', tags:[], kind:'pop', field:'桥牌', desc:'国家体育总局、中国桥牌协会主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812714.html'},
  {id:'c89', name:'中国钓鱼', en:'', host:'中国体育报业总社有限公司', freq:'月刊', founded:1984, issn:'1000-3487', cn:'11-1294/G8', tags:[], kind:'pop', field:'钓鱼', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812717.html'},
  {id:'c90', name:'山野', en:'', host:'国家体育总局登山运动管理中心', freq:'', founded:'', issn:'1001-974X', cn:'11-2756/G8', tags:[], kind:'pop', field:'登山·户外', desc:'国家体育总局主管，国家体育总局登山运动管理中心主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812727.html'},
  {id:'c91', name:'户外', en:'', host:'体坛传媒集团股份有限公司', freq:'双月刊', founded:1978, issn:'1673-7881', cn:'43-1466/G8', tags:[], kind:'pop', field:'登山·户外', desc:'湖南文体旅产业集团有限公司主管，体坛传媒集团股份有限公司主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808375.html'},
  {id:'c92', name:'户外装备', en:'', host:'中国科学院大学', freq:'月刊', founded:2007, issn:'1673-9434', cn:'11-5596/N', tags:[], kind:'pop', field:'户外装备', desc:'中国科学院主管，中国科学院大学主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_814671.html'},
  {id:'c93', name:'越野世界', en:'', host:'中国体育报业总社有限公司', freq:'', founded:'', issn:'1674-0378', cn:'11-5616/G8', tags:[], kind:'pop', field:'汽车越野', desc:'ISSN 据第三方信息，待核实。国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812740.html'},
  {id:'c94', name:'中华武术', en:'', host:'中国体育报业总社有限公司', freq:'月刊', founded:1982, issn:'1000-3525', cn:'11-1293/G8', tags:[], kind:'pop', field:'武术', desc:'国家体育总局主管，中国体育报业总社有限公司主办。', color:'linear-gradient(90deg,#A23B4E,#7E2C3A)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_812716.html'},
  {id:'c95', name:'武当', en:'WuDang', host:'武当山武当拳法研究会', freq:'月刊', founded:1982, issn:'1004-5821', cn:'42-1044/G8', tags:[], kind:'pop', field:'武术', desc:'中共丹江口市委宣传部主管，武当山武当拳法研究会主办。', color:'linear-gradient(90deg,#B8975A,#8A6D2F)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_807821.html'},
  {id:'c96', name:'少林与太极', en:'Shaolin and Tai Chi', host:'郑州大学体育学院', freq:'月刊', founded:1984, issn:'1003-5176', cn:'41-1156/G8', tags:[], kind:'pop', field:'武术·太极拳', desc:'河南省体育局主管，郑州大学体育学院主办。', color:'linear-gradient(90deg,#A66030,#7E4A30)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_807442.html'},
  {id:'c97', name:'拳击与格斗', en:'Boxing & Fight', host:'吉林省幽默与笑话杂志社有限责任公司', freq:'月刊', founded:1987, issn:'1002-7475', cn:'22-1011/G8', tags:[], kind:'pop', field:'拳击·格斗', desc:'吉林出版集团股份有限公司主管，吉林省幽默与笑话杂志社有限责任公司主办。', color:'linear-gradient(90deg,#3D5A80,#1E3550)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_808483.html'},
  {id:'c98', name:'电子竞技', en:'', host:'中国科技新闻学会、《科学家》杂志社', freq:'月刊', founded:2005, issn:'1673-0771', cn:'11-5293/TP', tags:[], kind:'pop', field:'电子竞技', desc:'中国科学技术协会主管，中国科技新闻学会、《科学家》杂志社主办。', color:'linear-gradient(90deg,#3F6B54,#24473C)', url:'https://www.nppa.gov.cn/data/bzqk/202311/t20231120_814487.html'}
];

/* ── 国际SSCI/SCI体育期刊数据 ── */
const JNL_INT = [
  {"id": "i001", "rank": 1, "name": "British Journal of Sports Medicine", "abbr": "BJSM", "publisher": "BMJ Publishing Group", "country": "英国", "if2023": 15.5, "if5yr": 19.2, "jcrQ": "Q1", "casQ": "Q1", "casZone": "医学1区TOP", "type": ["ssci", "sci"], "issn": "0306-3674", "eissn": "1473-0480", "scope": "运动医学、运动损伤预防、运动康复、竞技体育健康、物理治疗", "tags": ["运动医学", "损伤预防", "康复", "循证医学"], "topColor": "linear-gradient(90deg,#A23B4E,#7E2C3A)", "ifColor": "if-high", "url": "https://bjsm.bmj.com", "note": "体育医学领域全球影响因子最高期刊，发表运动损伤预防与康复领域顶级研究"},
  {"id": "i002", "rank": 2, "name": "Journal of Sport and Health Science", "abbr": "JSHS", "publisher": "Elsevier / 上海体育大学", "country": "中国", "if2023": 13.1, "if5yr": 14.8, "jcrQ": "Q1", "casQ": "Q1", "casZone": "医学1区TOP", "type": ["ssci", "sci"], "issn": "2095-2546", "eissn": "2213-1035", "scope": "运动科学、健康促进、运动与脑健康、体育锻炼、公共健康", "tags": ["运动科学", "健康促进", "脑健康", "运动流行病学"], "topColor": "linear-gradient(90deg,#3F6B54,#24473C)", "ifColor": "if-high", "url": "https://www.sciencedirect.com/journal/journal-of-sport-and-health-science", "note": "中国主办SSCI体育期刊中影响因子最高，上海体育大学牵头主办，近年快速跻身全球顶刊"},
  {"id": "i003", "rank": 3, "name": "Sports Medicine", "abbr": "Sports Med", "publisher": "Springer / Adis", "country": "新西兰", "if2023": 11.0, "if5yr": 11.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "医学1区TOP", "type": ["ssci", "sci"], "issn": "0112-1642", "eissn": "1179-2035", "scope": "运动生理学、运动药理学、运动营养、运动表现优化、运动医学综述", "tags": ["综述", "运动生理", "运动营养", "表现优化"], "topColor": "linear-gradient(90deg,#A66030,#A66030)", "ifColor": "if-high", "url": "https://link.springer.com/journal/40279", "note": "以高质量综述文章著称，是运动医学综合性顶刊，发表运动科学领域权威系统评价"},
  {"id": "i004", "rank": 4, "name": "Arthroscopy-The Journal of Arthroscopic and Related Surgery", "abbr": "", "publisher": "", "country": "", "if2023": 6.9, "if5yr": 6.9, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["关节镜"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://onlinelibrary.wiley.com/journal/15263231", "note": "2025 JCR Q1 · IF 6.9"},
  {"id": "i005", "rank": 5, "name": "Journal of Orthopaedic & Sports Physical Therapy", "abbr": "", "publisher": "", "country": "", "if2023": 6.9, "if5yr": 6.9, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["骨科运动医学", "物理治疗"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.jospt.org/journal/jospt", "note": "2025 JCR Q1 · IF 6.9"},
  {"id": "i006", "rank": 6, "name": "Biology of Sport", "abbr": "", "publisher": "", "country": "", "if2023": 6.4, "if5yr": 6.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动生物学", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.termedia.pl/Journal/Biology_of_Sport-78", "note": "2025 JCR Q1 · IF 6.4"},
  {"id": "i007", "rank": 7, "name": "Sports Medicine-Open", "abbr": "", "publisher": "", "country": "", "if2023": 6.2, "if5yr": 6.2, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://link.springer.com/journal/40798", "note": "2025 JCR Q1 · IF 6.2"},
  {"id": "i008", "rank": 8, "name": "Knee Surgery Sports Traumatology Arthroscopy", "abbr": "", "publisher": "", "country": "", "if2023": 5.5, "if5yr": 5.5, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["关节镜", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://onlinelibrary.wiley.com/journal/14337347", "note": "2025 JCR Q1 · IF 5.5"},
  {"id": "i009", "rank": 9, "name": "American Journal of Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 5.4, "if5yr": 5.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://journals.sagepub.com/home/ajsb", "note": "2025 JCR Q1 · IF 5.4"},
  {"id": "i010", "rank": 10, "name": "Exercise and Sport Sciences Reviews", "abbr": "ESSR", "publisher": "ACSM / Wolters Kluwer", "country": "美国", "if2023": 5.2, "if5yr": 5.8, "jcrQ": "Q1", "casQ": "Q1", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "0091-6331", "eissn": "1538-3008", "scope": "运动科学综述、运动生理学、代谢适应、锻炼对健康影响机制", "tags": ["综述", "运动生理", "代谢", "健康"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-mid", "url": "https://journals.lww.com/acsm-essr", "note": "美国运动医学学会(ACSM)官方综述期刊，每期聚焦一个专题，引用率极高"},
  {"id": "i011", "rank": 11, "name": "Journal of the International Society of Sports Nutrition", "abbr": "", "publisher": "", "country": "", "if2023": 4.9, "if5yr": 4.9, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动营养", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/journals/rssn20", "note": "2025 JCR Q1 · IF 4.9"},
  {"id": "i012", "rank": 12, "name": "Journal of Sport Management", "abbr": "", "publisher": "", "country": "", "if2023": 4.6, "if5yr": 4.6, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育管理", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://journals.humankinetics.com/view/journals/jsm/jsm-overview.xml", "note": "2025 JCR Q1 · IF 4.6"},
  {"id": "i013", "rank": 13, "name": "Exercise Immunology Review", "abbr": "", "publisher": "", "country": "", "if2023": 4.6, "if5yr": 4.6, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.bing.com/search?q=Exercise%20Immunology%20Review%20journal", "note": "2025 JCR Q1 · IF 4.6"},
  {"id": "i014", "rank": 14, "name": "Journal of Science and Medicine in Sport", "abbr": "JSAMS", "publisher": "Elsevier / Sports Medicine Australia", "country": "澳大利亚", "if2023": 4.5, "if5yr": 4.1, "jcrQ": "Q1", "casQ": "Q2", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "1440-2440", "eissn": "1878-1861", "scope": "运动医学、运动科学、损伤预防、运动流行病学、公共健康", "tags": ["运动医学", "损伤预防", "公共健康", "流行病学"], "topColor": "linear-gradient(90deg,#A23B4E,#7E2C3A)", "ifColor": "if-mid", "url": "https://www.jsams.org", "note": "澳大利亚运动医学学会旗舰刊，在太平洋-亚洲地区运动医学研究中具有重要地位"},
  {"id": "i015", "rank": 15, "name": "Journal of Sports Science and Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 4.1, "if5yr": 4.1, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.jssm.org/", "note": "2025 JCR Q1 · IF 4.1"},
  {"id": "i016", "rank": 16, "name": "Performance Enhancement & Health", "abbr": "", "publisher": "", "country": "", "if2023": 4.1, "if5yr": 4.1, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/science/journal/22112669", "note": "2025 JCR Q1 · IF 4.1"},
  {"id": "i017", "rank": 17, "name": "Medicine & Science in Sports & Exercise", "abbr": "MSSE", "publisher": "ACSM / Wolters Kluwer", "country": "美国", "if2023": 4.0, "if5yr": 5.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "0195-9131", "eissn": "1530-0315", "scope": "运动生理学、临床运动医学、运动流行病学、锻炼处方、运动营养", "tags": ["运动生理", "临床", "流行病学", "运动处方"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-mid", "url": "https://journals.lww.com/acsm-msse", "note": "ACSM旗舰研究期刊，创刊超50年，是运动医学与运动科学领域最具声誉的原创研究平台"},
  {"id": "i018", "rank": 18, "name": "Scandinavian Journal of Medicine & Science in Sports", "abbr": "SJMSS", "publisher": "Wiley", "country": "丹麦", "if2023": 4.0, "if5yr": 4.3, "jcrQ": "Q1", "casQ": "Q2", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "0905-7188", "eissn": "1600-0838", "scope": "运动科学、运动医学、运动生理、肌肉骨骼健康、运动损伤", "tags": ["运动医学", "运动生理", "肌肉骨骼", "康复"], "topColor": "linear-gradient(90deg,#3F6B54,#2F5D4A)", "ifColor": "if-mid", "url": "https://onlinelibrary.wiley.com/journal/16000838", "note": "北欧运动科学重要期刊，在肌肉骨骼损伤、足球科学、耐力运动生理方向发表大量高引研究"},
  {"id": "i019", "rank": 19, "name": "Archives of Physical Medicine and Rehabilitation", "abbr": "", "publisher": "", "country": "", "if2023": 4.0, "if5yr": 4.0, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "运动康复"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/science/journal/00039993", "note": "2025 JCR Q1 · IF 4.0"},
  {"id": "i020", "rank": 20, "name": "Journal of Human Kinetics", "abbr": "", "publisher": "", "country": "", "if2023": 4.0, "if5yr": 4.0, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://jhk.termedia.pl/", "note": "2025 JCR Q1 · IF 4.0"},
  {"id": "i021", "rank": 21, "name": "Psychology of Sport and Exercise", "abbr": "PSE", "publisher": "Elsevier", "country": "英国/荷兰", "if2023": 3.9, "if5yr": 4.6, "jcrQ": "Q1", "casQ": "Q2", "casZone": "心理学2区", "type": ["ssci"], "issn": "1469-0292", "eissn": "1878-5476", "scope": "运动心理学、锻炼心理、动机、认知表现、心理健康与体力活动", "tags": ["运动心理", "动机", "认知", "心理健康"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/journal/psychology-of-sport-and-exercise", "note": "运动心理学领域旗舰SSCI期刊，刊载运动情境中心理过程的高水平实证研究"},
  {"id": "i022", "rank": 22, "name": "Journal of Exercise Science & Fitness", "abbr": "", "publisher": "", "country": "", "if2023": 3.7, "if5yr": 3.7, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/science/journal/1728869X", "note": "2025 JCR Q1 · IF 3.7"},
  {"id": "i023", "rank": 23, "name": "Journal of Applied Physiology", "abbr": "", "publisher": "", "country": "", "if2023": 3.7, "if5yr": 3.7, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动生理"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://journals.physiology.org/journal/jappl", "note": "2025 JCR Q1 · IF 3.7"},
  {"id": "i024", "rank": 24, "name": "Journal of ISAKOS Joint Disorders & Orthopaedic Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 3.7, "if5yr": 3.7, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "骨科运动医学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/science/journal/20597754", "note": "2025 JCR Q1 · IF 3.7"},
  {"id": "i025", "rank": 25, "name": "Journal of Applied Sport Psychology", "abbr": "JASP", "publisher": "Taylor & Francis", "country": "美国", "if2023": 3.6, "if5yr": 4.0, "jcrQ": "Q1", "casQ": "Q2", "casZone": "心理学2区", "type": ["ssci"], "issn": "1041-3200", "eissn": "1533-1571", "scope": "应用运动心理学、心理技能训练、运动员心理、教练心理、团队心理", "tags": ["应用心理", "心理技能", "运动员", "教练"], "topColor": "linear-gradient(90deg,#1E3550,#10213F)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/toc/uasp20/current", "note": "应用运动心理学领域顶级SSCI期刊，发表面向实践的运动心理干预研究"},
  {"id": "i026", "rank": 26, "name": "Science and Medicine in Football", "abbr": "", "publisher": "", "country": "", "if2023": 3.5, "if5yr": 3.5, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/journals/rsmf20", "note": "2025 JCR Q1 · IF 3.5"},
  {"id": "i027", "rank": 27, "name": "BMC Sports Science Medicine and Rehabilitation", "abbr": "", "publisher": "", "country": "", "if2023": 3.4, "if5yr": 3.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "运动康复"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://bmcsportsscimedrehabil.biomedcentral.com/", "note": "2025 JCR Q1 · IF 3.4"},
  {"id": "i028", "rank": 28, "name": "Journal of Shoulder and Elbow Surgery", "abbr": "", "publisher": "", "country": "", "if2023": 3.4, "if5yr": 3.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/science/journal/10582746", "note": "2025 JCR Q1 · IF 3.4"},
  {"id": "i029", "rank": 29, "name": "Qualitative Research in Sport Exercise and Health", "abbr": "", "publisher": "", "country": "", "if2023": 3.4, "if5yr": 3.4, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼", "体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/journals/rqrs20", "note": "2025 JCR Q1 · IF 3.4"},
  {"id": "i030", "rank": 30, "name": "Sport Management Review", "abbr": "SMR", "publisher": "Elsevier / SMAANZ", "country": "澳大利亚", "if2023": 3.302, "if5yr": 3.8, "jcrQ": "Q1", "casQ": "Q2", "casZone": "管理学2区", "type": ["ssci"], "issn": "1441-3523", "eissn": "1839-2083", "scope": "体育管理、体育组织、体育营销、体育政策、体育赛事管理", "tags": ["体育管理", "组织", "营销", "政策"], "topColor": "linear-gradient(90deg,#A66030,#5E3826)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/journals/rsmr20", "note": "体育管理领域权威SSCI期刊，聚焦体育组织行为、体育赛事管理与体育政策研究"},
  {"id": "i031", "rank": 31, "name": "International Journal of Sports Physiology and Performance", "abbr": "IJSPP", "publisher": "Human Kinetics", "country": "美国", "if2023": 3.3, "if5yr": 4.5, "jcrQ": "Q1", "casQ": "Q2", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "1555-0265", "eissn": "1543-2742", "scope": "运动生理学、竞技表现、训练监控、疲劳恢复、高原训练", "tags": ["运动生理", "竞技表现", "训练监控", "疲劳"], "topColor": "linear-gradient(90deg,#3D5A80,#1E3550)", "ifColor": "if-mid", "url": "https://journals.humankinetics.com/view/journals/ijspp/ijspp-overview.xml", "note": "竞技运动生理领域专业期刊，特别聚焦精英运动员训练监控与表现优化"},
  {"id": "i032", "rank": 32, "name": "Journal of Activity, Sedentary and Sleep Behaviors", "abbr": "", "publisher": "", "country": "", "if2023": 3.3, "if5yr": 3.3, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://link.springer.com/journal/44167", "note": "2025 JCR Q1 · IF 3.3"},
  {"id": "i033", "rank": 33, "name": "Sports", "abbr": "", "publisher": "", "country": "", "if2023": 3.2, "if5yr": 3.2, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.mdpi.com/journal/sports", "note": "2025 JCR Q1 · IF 3.2"},
  {"id": "i034", "rank": 34, "name": "BMJ Open Sport & Exercise Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 3.2, "if5yr": 3.2, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "运动锻炼"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://bmjopensem.bmj.com/", "note": "2025 JCR Q1 · IF 3.2"},
  {"id": "i035", "rank": 35, "name": "Strength and Conditioning Journal", "abbr": "", "publisher": "", "country": "", "if2023": 3.2, "if5yr": 3.2, "jcrQ": "Q1", "casQ": "Q1", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体能训练"], "topColor": "linear-gradient(90deg,#B8975A,#8A6D2F)", "ifColor": "if-mid", "url": "https://www.ovid.com/jnls/nsca-scj", "note": "2025 JCR Q1 · IF 3.2"},
  {"id": "i036", "rank": 36, "name": "European Sport Management Quarterly", "abbr": "ESMQ", "publisher": "Taylor & Francis / EASM", "country": "欧盟", "if2023": 3.124, "if5yr": 3.5, "jcrQ": "Q2", "casQ": "Q2", "casZone": "管理学2区", "type": ["ssci"], "issn": "1618-4742", "eissn": "1746-031X", "scope": "体育管理、欧洲体育政策、赛事运营、体育组织治理、体育营销", "tags": ["体育管理", "治理", "欧洲体育", "赛事"], "topColor": "linear-gradient(90deg,#3F6B54,#1F3D33)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/toc/resm20/current", "note": "欧洲体育管理协会(EASM)官方期刊，专注欧洲体育组织管理与政策实践研究"},
  {"id": "i037", "rank": 37, "name": "Journal of Sports Sciences", "abbr": "JSS", "publisher": "Taylor & Francis", "country": "英国", "if2023": 3.1, "if5yr": 4.0, "jcrQ": "Q2", "casQ": "Q2", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "0264-0414", "eissn": "1466-447X", "scope": "运动科学综合、运动生物力学、运动生理、体能训练、运动表现", "tags": ["运动科学", "生物力学", "体能", "表现"], "topColor": "linear-gradient(90deg,#3D5A80,#1E3550)", "ifColor": "if-mid", "url": "https://www.tandfonline.com/loi/rjsp20", "note": "英国运动科学综合期刊，涵盖运动科学全学科，对团队项目和精英运动科学支持有深厚积累"},
  {"id": "i038", "rank": 38, "name": "Sports Medicine and Health Science", "abbr": "", "publisher": "成都体育学院/中国体育科学学会联合主办", "country": "中国", "if2023": 3.1, "if5yr": 3.1, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "成都体育学院/中国体育科学学会联合主办", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-mid", "url": "https://www.sciencedirect.com/science/journal/26663376", "note": "成都体育学院/中国体育科学学会联合主办"},
  {"id": "i039", "rank": 39, "name": "Sports Health-A Multidisciplinary Approach", "abbr": "", "publisher": "", "country": "", "if2023": 3.1, "if5yr": 3.1, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-mid", "url": "https://journals.sagepub.com/home/spha", "note": "2025 JCR Q2 · IF 3.1"},
  {"id": "i040", "rank": 40, "name": "European Journal of Sport Science", "abbr": "EJSS", "publisher": "Taylor & Francis / ECSS", "country": "欧盟", "if2023": 3.0, "if5yr": 3.8, "jcrQ": "Q2", "casQ": "Q2", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "1746-1391", "eissn": "1536-7290", "scope": "运动科学、运动生理、体能训练、运动表现、健身与健康", "tags": ["运动科学", "体能", "健康", "训练"], "topColor": "linear-gradient(90deg,#3F6B54,#1F3D33)", "ifColor": "if-mid", "url": "https://onlinelibrary.wiley.com/journal/15367290", "note": "欧洲运动科学学会(ECSS)官方期刊，是欧洲地区运动科学领域最重要的学术平台之一"},
  {"id": "i041", "rank": 41, "name": "Frontiers in Sports and Active Living", "abbr": "FSAL", "publisher": "Frontiers Media", "country": "瑞士", "if2023": 3.0, "if5yr": 3.3, "jcrQ": "Q2", "casQ": "Q3", "casZone": "医学3区", "type": ["ssci", "sci"], "issn": "2624-9367", "eissn": "", "scope": "运动科学、体力活动、健身、运动与健康、青少年体育", "tags": ["体力活动", "运动健康", "青少年", "开放获取"], "topColor": "linear-gradient(90deg,#A23B4E,#8C3A52)", "ifColor": "if-mid", "url": "https://www.frontiersin.org/journals/sports-and-active-living", "note": "开放获取期刊，投稿-发表周期较短，在运动与健康促进交叉领域发展迅速"},
  {"id": "i042", "rank": 42, "name": "Journal of Strength and Conditioning Research", "abbr": "JSCR", "publisher": "NSCA / Wolters Kluwer", "country": "美国", "if2023": 3.0, "if5yr": 3.2, "jcrQ": "Q2", "casQ": "Q3", "casZone": "医学3区", "type": ["ssci", "sci"], "issn": "1064-8011", "eissn": "1533-4287", "scope": "力量训练、体能训练、阻力训练、运动表现、运动处方", "tags": ["力量训练", "体能", "阻力训练", "NSCA"], "topColor": "linear-gradient(90deg,#A23B4E,#5E2028)", "ifColor": "if-low", "url": "https://journals.lww.com/nsca-jscr", "note": "美国力量与体能协会(NSCA)旗舰刊，是力量训练与体能科学领域发文量最大的专业期刊"},
  {"id": "i043", "rank": 43, "name": "Journal of Sport & Exercise Psychology", "abbr": "", "publisher": "", "country": "", "if2023": 3.0, "if5yr": 3.0, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动心理", "运动锻炼"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-mid", "url": "https://journals.humankinetics.com/view/journals/jsep/jsep-overview.xml", "note": "2025 JCR Q2 · IF 3.0"},
  {"id": "i044", "rank": 44, "name": "Translational Journal of the American College of Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 3.0, "if5yr": 3.0, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-mid", "url": "https://www.ovid.com/jnls/acsm-tj", "note": "2025 JCR Q2 · IF 3.0"},
  {"id": "i045", "rank": 45, "name": "European Journal of Applied Physiology", "abbr": "", "publisher": "", "country": "", "if2023": 2.9, "if5yr": 2.9, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动生理"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://link.springer.com/journal/421", "note": "2025 JCR Q2 · IF 2.9"},
  {"id": "i046", "rank": 46, "name": "Orthopaedic Journal of Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 2.9, "if5yr": 2.9, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "骨科运动医学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/ojsa", "note": "2025 JCR Q2 · IF 2.9"},
  {"id": "i047", "rank": 47, "name": "Sport, Exercise, and Performance Psychology", "abbr": "SEPP", "publisher": "APA / Educational Publishing Foundation", "country": "美国", "if2023": 2.731, "if5yr": 3.0, "jcrQ": "Q2", "casQ": "Q3", "casZone": "心理学3区", "type": ["ssci"], "issn": "2157-3905", "eissn": "2157-3913", "scope": "运动表现心理、专项运动心理、心理技能、运动员身份与心理健康", "tags": ["表现心理", "心理技能", "运动员", "APA期刊"], "topColor": "linear-gradient(90deg,#1E3550,#10213F)", "ifColor": "if-low", "url": "https://www.apa.org/pubs/journals/spy", "note": "APA主办的运动与锻炼心理学专业期刊，侧重运动员认知心理与心理技能训练实证研究"},
  {"id": "i048", "rank": 48, "name": "Sport Education and Society", "abbr": "", "publisher": "", "country": "", "if2023": 2.7, "if5yr": 2.7, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育教育", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/cses20", "note": "2025 JCR Q2 · IF 2.7"},
  {"id": "i049", "rank": 49, "name": "Journal of Electromyography and Kinesiology", "abbr": "", "publisher": "", "country": "", "if2023": 2.7, "if5yr": 2.7, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/10506411", "note": "2025 JCR Q2 · IF 2.7"},
  {"id": "i050", "rank": 50, "name": "Gait & Posture", "abbr": "", "publisher": "", "country": "", "if2023": 2.7, "if5yr": 2.7, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/09666362", "note": "2025 JCR Q2 · IF 2.7"},
  {"id": "i051", "rank": 51, "name": "Journal of Athletic Training", "abbr": "JAT", "publisher": "Allen Press / NATA", "country": "美国", "if2023": 2.6, "if5yr": 3.1, "jcrQ": "Q2", "casQ": "Q3", "casZone": "医学3区", "type": ["ssci", "sci"], "issn": "1062-6050", "eissn": "1938-162X", "scope": "运动防护、运动损伤预防、临床运动医学、运动员救治", "tags": ["运动防护", "损伤预防", "临床", "急救"], "topColor": "linear-gradient(90deg,#B8975A,#5E4630)", "ifColor": "if-low", "url": "https://meridian.allenpress.com/jat", "note": "美国运动防护师协会(NATA)官方期刊，在运动损伤预防和临床处置领域具有专业权威性"},
  {"id": "i052", "rank": 52, "name": "Adapted Physical Activity Quarterly", "abbr": "", "publisher": "", "country": "", "if2023": 2.6, "if5yr": 2.6, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/apaq/apaq-overview.xml", "note": "2025 JCR Q2 · IF 2.6"},
  {"id": "i053", "rank": 53, "name": "Physical Activity Review", "abbr": "", "publisher": "", "country": "", "if2023": 2.6, "if5yr": 2.6, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.physactiv.eu/index.php/par", "note": "2025 JCR Q2 · IF 2.6"},
  {"id": "i054", "rank": 54, "name": "Journal of Physical Activity and Health", "abbr": "JPAH", "publisher": "Human Kinetics", "country": "美国", "if2023": 2.544, "if5yr": 2.9, "jcrQ": "Q2", "casQ": "Q3", "casZone": "公共卫生3区", "type": ["ssci"], "issn": "1543-3080", "eissn": "1543-5474", "scope": "体力活动与健康、健身行为、运动流行病学、公共健康促进", "tags": ["体力活动", "公共卫生", "行为", "流行病学"], "topColor": "linear-gradient(90deg,#3F6B54,#24473C)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/jpah/jpah-overview.xml", "note": "专注体力活动与公共健康关联研究，是运动流行病学和健康促进政策研究的重要平台"},
  {"id": "i055", "rank": 55, "name": "International Journal of Sport Nutrition and Exercise Metabolism", "abbr": "IJSNEM", "publisher": "Human Kinetics", "country": "美国", "if2023": 2.5, "if5yr": 4.2, "jcrQ": "Q2", "casQ": "Q2", "casZone": "医学2区", "type": ["ssci", "sci"], "issn": "1526-484X", "eissn": "1543-2742", "scope": "运动营养、营养补剂、能量代谢、体重管理、运动恢复营养", "tags": ["运动营养", "代谢", "补剂", "能量"], "topColor": "linear-gradient(90deg,#B8975A,#7A5A2A)", "ifColor": "if-mid", "url": "https://journals.humankinetics.com/view/journals/ijsnem/ijsnem-overview.xml", "note": "运动营养学领域最具权威的专业期刊，覆盖从基础代谢到实践应用的运动营养全链条"},
  {"id": "i056", "rank": 56, "name": "Journal of Functional Morphology and Kinesiology", "abbr": "", "publisher": "", "country": "", "if2023": 2.5, "if5yr": 2.5, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.mdpi.com/journal/jfmk", "note": "2025 JCR Q2 · IF 2.5"},
  {"id": "i057", "rank": 57, "name": "International Journal of Exercise Science", "abbr": "IJES", "publisher": "Western Kentucky University", "country": "美国", "if2023": 2.411, "if5yr": 2.6, "jcrQ": "Q2", "casQ": "Q3", "casZone": "医学3区", "type": ["sci"], "issn": "1939-795X", "eissn": "", "scope": "运动科学、生理适应、体能训练、运动损伤、运动处方", "tags": ["运动科学", "生理", "训练", "开放获取"], "topColor": "linear-gradient(90deg,#3D5A80,#1E3550)", "ifColor": "if-low", "url": "https://digitalcommons.wku.edu/ijes/", "note": "开放获取期刊，发表实验性运动科学研究，对新兴研究者较为友好"},
  {"id": "i058", "rank": 58, "name": "Sociology of Sport Journal", "abbr": "SSJ", "publisher": "Human Kinetics", "country": "美国", "if2023": 2.4, "if5yr": 2.3, "jcrQ": "Q2", "casQ": "Q3", "casZone": "社会学3区", "type": ["ssci"], "issn": "0741-1235", "eissn": "1543-2785", "scope": "体育社会学、运动与社会、体育种族性别、体育政治、体育全球化", "tags": ["体育社会学", "性别", "种族", "体育政治"], "topColor": "linear-gradient(90deg,#1E3550,#10213F)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/ssj/ssj-overview.xml", "note": "体育社会学领域权威SSCI期刊，聚焦运动与社会结构、权力关系、身份认同等批判性研究"},
  {"id": "i059", "rank": 59, "name": "Knee", "abbr": "", "publisher": "", "country": "", "if2023": 2.4, "if5yr": 2.4, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/09680160", "note": "2025 JCR Q2 · IF 2.4"},
  {"id": "i060", "rank": 60, "name": "Applied Physiology Nutrition and Metabolism", "abbr": "", "publisher": "", "country": "", "if2023": 2.4, "if5yr": 2.4, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动生理", "运动营养"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://cdnsciencepub.com/journal/apnm", "note": "2025 JCR Q2 · IF 2.4"},
  {"id": "i061", "rank": 61, "name": "International Journal of Sports Physical Therapy", "abbr": "", "publisher": "", "country": "", "if2023": 2.4, "if5yr": 2.4, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["物理治疗", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://ijspt.org/", "note": "2025 JCR Q2 · IF 2.4"},
  {"id": "i062", "rank": 62, "name": "Research in Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 2.4, "if5yr": 2.4, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/gspm20", "note": "2025 JCR Q2 · IF 2.4"},
  {"id": "i063", "rank": 63, "name": "Acta Kinesiologica", "abbr": "", "publisher": "", "country": "", "if2023": 2.4, "if5yr": 2.4, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://akinesiologica.com/", "note": "2025 JCR Q2 · IF 2.4"},
  {"id": "i064", "rank": 64, "name": "International Journal of Sports Medicine", "abbr": "IJSM", "publisher": "Georg Thieme Verlag", "country": "德国", "if2023": 2.3, "if5yr": 3.0, "jcrQ": "Q2", "casQ": "Q3", "casZone": "医学3区", "type": ["ssci", "sci"], "issn": "0172-4622", "eissn": "1439-3964", "scope": "运动医学、运动生理学、运动生物化学、运动损伤、体能测试", "tags": ["运动医学", "运动生理", "体能测试", "生物化学"], "topColor": "linear-gradient(90deg,#1E3550,#10213F)", "ifColor": "if-low", "url": "https://connect.thieme.com/en/journals/international-journal-of-sports-medicine", "note": "历史悠久的欧洲运动医学期刊，创刊于1980年，是运动医学领域的重要传统期刊"},
  {"id": "i065", "rank": 65, "name": "Physical Therapy in Sport", "abbr": "", "publisher": "", "country": "", "if2023": 2.3, "if5yr": 2.3, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["物理治疗", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/1466853X", "note": "2025 JCR Q2 · IF 2.3"},
  {"id": "i066", "rank": 66, "name": "American Journal of Physical Medicine & Rehabilitation", "abbr": "", "publisher": "", "country": "", "if2023": 2.3, "if5yr": 2.3, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "运动康复"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.ovid.com/jnls/ajpmr", "note": "2025 JCR Q2 · IF 2.3"},
  {"id": "i067", "rank": 67, "name": "Journal of Rehabilitation Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 2.3, "if5yr": 2.3, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "运动康复"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://medicaljournalssweden.se/jrm", "note": "2025 JCR Q2 · IF 2.3"},
  {"id": "i068", "rank": 68, "name": "Kinesiology Review", "abbr": "", "publisher": "", "country": "", "if2023": 2.2, "if5yr": 2.2, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/krj/krj-overview.xml", "note": "2025 JCR Q2 · IF 2.2"},
  {"id": "i069", "rank": 69, "name": "Quest", "abbr": "", "publisher": "", "country": "", "if2023": 2.2, "if5yr": 2.2, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/uqst20", "note": "2025 JCR Q2 · IF 2.2"},
  {"id": "i070", "rank": 70, "name": "Research Quarterly for Exercise and Sport", "abbr": "RQES", "publisher": "Taylor & Francis / SHAPE", "country": "美国", "if2023": 2.1, "if5yr": 2.5, "jcrQ": "Q2", "casQ": "Q3", "casZone": "教育学3区", "type": ["ssci"], "issn": "0270-1367", "eissn": "2168-3824", "scope": "体育教育、运动科学、体能研究、学校体育、体育课程", "tags": ["体育教育", "学校体育", "课程", "体能"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/toc/urqe20/current", "note": "美国健康体育舞蹈娱乐联合会(SHAPE)官方刊，在体育教育和学校体育政策研究领域具有较高影响力"},
  {"id": "i071", "rank": 71, "name": "International Journal of Performance Analysis in Sport", "abbr": "", "publisher": "", "country": "", "if2023": 2.1, "if5yr": 2.1, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/rpan20", "note": "2025 JCR Q2 · IF 2.1"},
  {"id": "i072", "rank": 72, "name": "Clinical Journal of Sport Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 2.1, "if5yr": 2.1, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.ovid.com/jnls/cjsportsmed", "note": "2025 JCR Q2 · IF 2.1"},
  {"id": "i073", "rank": 73, "name": "Journal of Science in Sport and Exercise", "abbr": "", "publisher": "北京体育大学主办", "country": "中国", "if2023": 2.1, "if5yr": 2.1, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "北京体育大学主办", "tags": ["运动锻炼", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://link.springer.com/journal/42978", "note": "北京体育大学主办"},
  {"id": "i074", "rank": 74, "name": "Open Access Journal of Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 2.1, "if5yr": 2.1, "jcrQ": "Q2", "casQ": "Q2", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#3D5A80,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/djsm20", "note": "2025 JCR Q2 · IF 2.1"},
  {"id": "i075", "rank": 75, "name": "Archives of Budo-Journal of Innovative Agonology", "abbr": "", "publisher": "", "country": "", "if2023": 2.0, "if5yr": 2.0, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.bing.com/search?q=Archives%20of%20Budo-Journal%20of%20Innovative%20Agonology%20journal", "note": "2025 JCR Q3 · IF 2.0"},
  {"id": "i076", "rank": 76, "name": "PM&R", "abbr": "", "publisher": "", "country": "", "if2023": 2.0, "if5yr": 2.0, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://onlinelibrary.wiley.com/journal/19341563", "note": "2025 JCR Q3 · IF 2.0"},
  {"id": "i077", "rank": 77, "name": "Journal of Orthopaedic Trauma", "abbr": "", "publisher": "", "country": "", "if2023": 2.0, "if5yr": 2.0, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["骨科运动医学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.ovid.com/jnls/jorthotrauma", "note": "2025 JCR Q3 · IF 2.0"},
  {"id": "i078", "rank": 78, "name": "Apunts Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 2.0, "if5yr": 2.0, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/26665069", "note": "2025 JCR Q3 · IF 2.0"},
  {"id": "i079", "rank": 79, "name": "Sports Biomechanics", "abbr": "", "publisher": "", "country": "", "if2023": 2.0, "if5yr": 2.0, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["生物力学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/rspb20", "note": "2025 JCR Q3 · IF 2.0"},
  {"id": "i080", "rank": 80, "name": "Journal of Sports Analytics", "abbr": "", "publisher": "", "country": "", "if2023": 2.0, "if5yr": 2.0, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/san", "note": "2025 JCR Q3 · IF 2.0"},
  {"id": "i081", "rank": 81, "name": "Women in Sport and Physical Activity Journal", "abbr": "", "publisher": "", "country": "", "if2023": 1.9, "if5yr": 1.9, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/wspaj/wspaj-overview.xml", "note": "2025 JCR Q3 · IF 1.9"},
  {"id": "i082", "rank": 82, "name": "ACSMS Health & Fitness Journal", "abbr": "", "publisher": "", "country": "", "if2023": 1.9, "if5yr": 1.9, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.ovid.com/jnls/acsm-healthfitness", "note": "2025 JCR Q3 · IF 1.9"},
  {"id": "i083", "rank": 83, "name": "Human Movement Science", "abbr": "", "publisher": "", "country": "", "if2023": 1.9, "if5yr": 1.9, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/01679457", "note": "2025 JCR Q3 · IF 1.9"},
  {"id": "i084", "rank": 84, "name": "Translational Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 1.9, "if5yr": 1.9, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://onlinelibrary.wiley.com/journal/25738488", "note": "2025 JCR Q3 · IF 1.9"},
  {"id": "i085", "rank": 85, "name": "Journal of Sports Economics", "abbr": "JSE", "publisher": "SAGE", "country": "美国", "if2023": 1.842, "if5yr": 2.1, "jcrQ": "Q3", "casQ": "Q3", "casZone": "经济学3区", "type": ["ssci"], "issn": "1527-0025", "eissn": "1552-7794", "scope": "体育经济学、职业体育市场、体育赛事经济影响、运动员薪酬", "tags": ["体育经济", "职业体育", "市场", "薪酬"], "topColor": "linear-gradient(90deg,#B8975A,#7A5A2A)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/jse", "note": "体育经济学领域专业SSCI期刊，聚焦职业联赛、赛事经济影响及体育劳动力市场研究"},
  {"id": "i086", "rank": 86, "name": "German Journal of Exercise and Sport Research", "abbr": "", "publisher": "", "country": "", "if2023": 1.8, "if5yr": 1.8, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://link.springer.com/journal/12662", "note": "2025 JCR Q3 · IF 1.8"},
  {"id": "i087", "rank": 87, "name": "Clinical Biomechanics", "abbr": "", "publisher": "", "country": "", "if2023": 1.8, "if5yr": 1.8, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["生物力学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/02680033", "note": "2025 JCR Q3 · IF 1.8"},
  {"id": "i088", "rank": 88, "name": "Journal of Sport Rehabilitation", "abbr": "", "publisher": "", "country": "", "if2023": 1.7, "if5yr": 1.7, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动康复", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/jsr/jsr-overview.xml", "note": "2025 JCR Q3 · IF 1.7"},
  {"id": "i089", "rank": 89, "name": "Asia-Pacific Journal of Sports Medicine Arthroscopy Rehabilitation and Technology", "abbr": "", "publisher": "", "country": "", "if2023": 1.7, "if5yr": 1.7, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "关节镜"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/22146873", "note": "2025 JCR Q3 · IF 1.7"},
  {"id": "i090", "rank": 90, "name": "Journal of Aging and Physical Activity", "abbr": "", "publisher": "", "country": "", "if2023": 1.7, "if5yr": 1.7, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/japa/japa-overview.xml", "note": "2025 JCR Q3 · IF 1.7"},
  {"id": "i091", "rank": 91, "name": "Journal of Teaching in Physical Education", "abbr": "", "publisher": "", "country": "", "if2023": 1.6, "if5yr": 1.6, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育教育"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/jtpe/jtpe-overview.xml", "note": "2025 JCR Q3 · IF 1.6"},
  {"id": "i092", "rank": 92, "name": "Physician and Sportsmedicine", "abbr": "", "publisher": "", "country": "", "if2023": 1.6, "if5yr": 1.6, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/ipsm20", "note": "2025 JCR Q3 · IF 1.6"},
  {"id": "i093", "rank": 93, "name": "Measurement in Physical Education and Exercise Science", "abbr": "", "publisher": "", "country": "", "if2023": 1.6, "if5yr": 1.6, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育教育", "运动锻炼"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/hmpe20", "note": "2025 JCR Q3 · IF 1.6"},
  {"id": "i094", "rank": 94, "name": "Wilderness & Environmental Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 1.6, "if5yr": 1.6, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/wem", "note": "2025 JCR Q3 · IF 1.6"},
  {"id": "i095", "rank": 95, "name": "Journal of Applied Biomechanics", "abbr": "", "publisher": "", "country": "", "if2023": 1.6, "if5yr": 1.6, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["生物力学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/jab/jab-overview.xml", "note": "2025 JCR Q3 · IF 1.6"},
  {"id": "i096", "rank": 96, "name": "Motor Control", "abbr": "", "publisher": "", "country": "", "if2023": 1.6, "if5yr": 1.6, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/mcj/mcj-overview.xml", "note": "2025 JCR Q3 · IF 1.6"},
  {"id": "i097", "rank": 97, "name": "Journal for the Measurement of Physical Behaviour", "abbr": "", "publisher": "", "country": "", "if2023": 1.5, "if5yr": 1.5, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/jmpb/jmpb-overview.xml", "note": "2025 JCR Q3 · IF 1.5"},
  {"id": "i098", "rank": 98, "name": "Journal of Dance Medicine & Science", "abbr": "", "publisher": "", "country": "", "if2023": 1.5, "if5yr": 1.5, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/dmja", "note": "2025 JCR Q3 · IF 1.5"},
  {"id": "i099", "rank": 99, "name": "Sports Medicine and Arthroscopy Review", "abbr": "", "publisher": "", "country": "", "if2023": 1.5, "if5yr": 1.5, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "关节镜"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.ovid.com/jnls/sportsmedarthro", "note": "2025 JCR Q3 · IF 1.5"},
  {"id": "i100", "rank": 100, "name": "Sports Engineering", "abbr": "", "publisher": "", "country": "", "if2023": 1.4, "if5yr": 1.4, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://link.springer.com/journal/12283", "note": "2025 JCR Q3 · IF 1.4"},
  {"id": "i101", "rank": 101, "name": "Montenegrin Journal of Sports Science and Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 1.4, "if5yr": 1.4, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.mjssm.me/", "note": "2025 JCR Q3 · IF 1.4"},
  {"id": "i102", "rank": 102, "name": "Journal of Motor Learning and Development", "abbr": "", "publisher": "", "country": "", "if2023": 1.4, "if5yr": 1.4, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/jmld/jmld-overview.xml", "note": "2025 JCR Q3 · IF 1.4"},
  {"id": "i103", "rank": 103, "name": "Biomechanics", "abbr": "", "publisher": "", "country": "", "if2023": 1.4, "if5yr": 1.4, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["生物力学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.mdpi.com/journal/biomechanics", "note": "2025 JCR Q3 · IF 1.4"},
  {"id": "i104", "rank": 104, "name": "Current Sports Medicine Reports", "abbr": "", "publisher": "", "country": "", "if2023": 1.4, "if5yr": 1.4, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.ovid.com/jnls/acsm-csmr", "note": "2025 JCR Q3 · IF 1.4"},
  {"id": "i105", "rank": 105, "name": "Pediatric Exercise Science", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/pes/pes-overview.xml", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i106", "rank": 106, "name": "Clinics in Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/02785919", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i107", "rank": 107, "name": "Journal of Motor Behavior", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.tandfonline.com/journals/vjmb20", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i108", "rank": 108, "name": "Journal of Sports Medicine and Physical Fitness", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.minervamedica.it/en/journals/sports-med-physical-fitness/", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i109", "rank": 109, "name": "Sport Psychologist", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动心理", "体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/tsp/tsp-overview.xml", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i110", "rank": 110, "name": "Baltic Journal of Health and Physical Activity", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.balticsportscience.com/journal/", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i111", "rank": 111, "name": "High Altitude Medicine & Biology", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "运动生物学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://www.liebertpub.com/journal/ham", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i112", "rank": 112, "name": "Sport Sciences for Health", "abbr": "", "publisher": "", "country": "", "if2023": 1.3, "if5yr": 1.3, "jcrQ": "Q3", "casQ": "Q3", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#1E3550,#0A1B31)", "ifColor": "if-low", "url": "https://link.springer.com/journal/11332", "note": "2025 JCR Q3 · IF 1.3"},
  {"id": "i113", "rank": 113, "name": "Kinesiology", "abbr": "", "publisher": "", "country": "", "if2023": 1.2, "if5yr": 1.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://ojs.srce.hr/index.php/kinesiology", "note": "2025 JCR Q4 · IF 1.2"},
  {"id": "i114", "rank": 114, "name": "Journal of Human Sport and Exercise", "abbr": "", "publisher": "", "country": "", "if2023": 1.2, "if5yr": 1.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.jhse.es/index.php/jhse", "note": "2025 JCR Q4 · IF 1.2"},
  {"id": "i115", "rank": 115, "name": "Human Movement", "abbr": "", "publisher": "", "country": "", "if2023": 1.2, "if5yr": 1.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://hummov.awf.wroc.pl/", "note": "2025 JCR Q4 · IF 1.2"},
  {"id": "i116", "rank": 116, "name": "Science & Sports", "abbr": "", "publisher": "", "country": "", "if2023": 1.2, "if5yr": 1.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/07651597", "note": "2025 JCR Q4 · IF 1.2"},
  {"id": "i117", "rank": 117, "name": "Proceedings of the Institution of Mechanical Engineers Part P-Journal of Sports Engineering and Technology", "abbr": "", "publisher": "", "country": "", "if2023": 1.2, "if5yr": 1.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/pipa", "note": "2025 JCR Q4 · IF 1.2"},
  {"id": "i118", "rank": 118, "name": "European Journal of Human Movement", "abbr": "", "publisher": "", "country": "", "if2023": 1.2, "if5yr": 1.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.eurjhm.com/index.php/eurjhm", "note": "2025 JCR Q4 · IF 1.2"},
  {"id": "i119", "rank": 119, "name": "Journal of Kinesiology and Exercise Sciences", "abbr": "", "publisher": "", "country": "", "if2023": 1.0, "if5yr": 1.0, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://jkes.eu/", "note": "2025 JCR Q4 · IF 1.0"},
  {"id": "i120", "rank": 120, "name": "Sportis-Scientific Technical Journal of School Sport Physical Education and Psychomotricity", "abbr": "", "publisher": "", "country": "", "if2023": 1.0, "if5yr": 1.0, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育教育", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://revistas.udc.es/index.php/SPORTIS", "note": "2025 JCR Q4 · IF 1.0"},
  {"id": "i121", "rank": 121, "name": "MHSalud-Revista en Ciencias del Movimiento Humano y la Salud", "abbr": "", "publisher": "", "country": "", "if2023": 1.0, "if5yr": 1.0, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.revistas.una.ac.cr/index.php/mhsalud", "note": "2025 JCR Q4 · IF 1.0"},
  {"id": "i122", "rank": 122, "name": "Case Studies in Sport and Exercise Psychology", "abbr": "", "publisher": "", "country": "", "if2023": 0.9, "if5yr": 0.9, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动心理", "运动锻炼"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/csspp/csspp-overview.xml", "note": "2025 JCR Q4 · IF 0.9"},
  {"id": "i123", "rank": 123, "name": "Acta Gymnica", "abbr": "", "publisher": "", "country": "", "if2023": 0.9, "if5yr": 0.9, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://gymnica.upol.cz/", "note": "2025 JCR Q4 · IF 0.9"},
  {"id": "i124", "rank": 124, "name": "International Journal of Sport Psychology", "abbr": "", "publisher": "", "country": "", "if2023": 0.9, "if5yr": 0.9, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动心理", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.ijsp-online.com/", "note": "2025 JCR Q4 · IF 0.9"},
  {"id": "i125", "rank": 125, "name": "Isokinetics and Exercise Science", "abbr": "", "publisher": "", "country": "", "if2023": 0.8, "if5yr": 0.8, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动锻炼"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.sagepub.com/home/iso", "note": "2025 JCR Q4 · IF 0.8"},
  {"id": "i126", "rank": 126, "name": "Operative Techniques in Sports Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 0.7, "if5yr": 0.7, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.sciencedirect.com/science/journal/10601872", "note": "2025 JCR Q4 · IF 0.7"},
  {"id": "i127", "rank": 127, "name": "Science of Gymnastics Journal", "abbr": "", "publisher": "", "country": "", "if2023": 0.7, "if5yr": 0.7, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.uni-lj.si/sgj", "note": "2025 JCR Q4 · IF 0.7"},
  {"id": "i128", "rank": 128, "name": "Physikalische Medizin Rehabilitationsmedizin Kurortmedizin", "abbr": "", "publisher": "", "country": "", "if2023": 0.7, "if5yr": 0.7, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动康复"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://connect.thieme.com/en/journals/physikalische-medizin-rehabilitationsmedizin-kurortmedizin", "note": "2025 JCR Q4 · IF 0.7"},
  {"id": "i129", "rank": 129, "name": "Medicina dello Sport", "abbr": "", "publisher": "", "country": "", "if2023": 0.5, "if5yr": 0.5, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.minervamedica.it/en/journals/medicina-dello-sport/", "note": "2025 JCR Q4 · IF 0.5"},
  {"id": "i130", "rank": 130, "name": "Brazilian Journal of Motor Behavior", "abbr": "", "publisher": "", "country": "", "if2023": 0.5, "if5yr": 0.5, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://socibracom.com/bjmb/index.php/bjmb", "note": "2025 JCR Q4 · IF 0.5"},
  {"id": "i131", "rank": 131, "name": "Sportverletzung-Sportschaden", "abbr": "", "publisher": "", "country": "", "if2023": 0.5, "if5yr": 0.5, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://connect.thieme.com/en/journals/sportverletzung-sportschaden", "note": "2025 JCR Q4 · IF 0.5"},
  {"id": "i132", "rank": 132, "name": "Cultura Ciencia y Deporte", "abbr": "", "publisher": "", "country": "", "if2023": 0.5, "if5yr": 0.5, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://ccd.ucam.edu/index.php/revista", "note": "2025 JCR Q4 · IF 0.5"},
  {"id": "i133", "rank": 133, "name": "Revista Iberoamericana de Ciencias de la Actividad Fisica y el Deporte", "abbr": "", "publisher": "", "country": "", "if2023": 0.4, "if5yr": 0.4, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://riccafd.uma.es/riccafd/en", "note": "2025 JCR Q4 · IF 0.4"},
  {"id": "i134", "rank": 134, "name": "Sport TK-Revista Euroamericana de Ciencias del Deporte", "abbr": "", "publisher": "", "country": "", "if2023": 0.3, "if5yr": 0.3, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://revistas.um.es/sportk", "note": "2025 JCR Q4 · IF 0.3"},
  {"id": "i135", "rank": 135, "name": "Kinesiologia Slovenica", "abbr": "", "publisher": "", "country": "", "if2023": 0.3, "if5yr": 0.3, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.uni-lj.si/kinsi", "note": "2025 JCR Q4 · IF 0.3"},
  {"id": "i136", "rank": 136, "name": "RBNE-Revista Brasileira de Nutricao Esportiva", "abbr": "", "publisher": "", "country": "", "if2023": 0.3, "if5yr": 0.3, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://www.rbne.com.br/index.php/rbne", "note": "2025 JCR Q4 · IF 0.3"},
  {"id": "i137", "rank": 137, "name": "Bewegungstherapie und Gesundheitssport", "abbr": "", "publisher": "", "country": "", "if2023": 0.3, "if5yr": 0.3, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://connect.thieme.com/de/journals/bundg-bewegungstherapie-und-gesundheitssport", "note": "2025 JCR Q4 · IF 0.3"},
  {"id": "i138", "rank": 138, "name": "International Journal of Athletic Therapy & Training", "abbr": "", "publisher": "", "country": "", "if2023": 0.2, "if5yr": 0.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/ijatt/ijatt-overview.xml", "note": "2025 JCR Q4 · IF 0.2"},
  {"id": "i139", "rank": 139, "name": "Pensar en Movimiento-Revista de Ciencias del Ejercicio y la Salud", "abbr": "", "publisher": "", "country": "", "if2023": 0.2, "if5yr": 0.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://archivo.revistas.ucr.ac.cr/index.php/pem", "note": "2025 JCR Q4 · IF 0.2"},
  {"id": "i140", "rank": 140, "name": "Research in Sport Education and Sciences", "abbr": "", "publisher": "", "country": "", "if2023": 0.2, "if5yr": 0.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育教育", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://dergipark.org.tr/en/pub/rses", "note": "2025 JCR Q4 · IF 0.2"},
  {"id": "i141", "rank": 141, "name": "Human Sport Medicine", "abbr": "", "publisher": "", "country": "", "if2023": 0.2, "if5yr": 0.2, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动医学", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://hsm.susu.ru/hsm/en", "note": "2025 JCR Q4 · IF 0.2"},
  {"id": "i142", "rank": 142, "name": "Educacion Fisica y Deporte", "abbr": "", "publisher": "", "country": "", "if2023": 0.1, "if5yr": 0.1, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://revistas.udea.edu.co/index.php/educacionfisicaydeporte", "note": "2025 JCR Q4 · IF 0.1"},
  {"id": "i143", "rank": 143, "name": "Case Studies in Sport and Performance Psychology", "abbr": "", "publisher": "", "country": "", "if2023": 0.0, "if5yr": 0.0, "jcrQ": "Q4", "casQ": "Q4", "casZone": "—", "type": ["sci"], "issn": "", "eissn": "", "scope": "体育科学类 SCI 期刊（2025 JCR 收录）", "tags": ["运动心理", "体育科学"], "topColor": "linear-gradient(90deg,#5A6575,#475569)", "ifColor": "if-low", "url": "https://journals.humankinetics.com/view/journals/csspp/csspp-overview.xml", "note": "2025 JCR Q4 · IF 0.0"}
];

/* ── 状态变量 ── */
var jnlCurrentTab = 'cn';
var jnlCurrentView = 'card';
var jnlCnActiveFilter = 'all';
var jnlIntActiveFilter = 'all';
var jnlInitialized = false;

/* ── 主渲染函数 ── */
function renderJournals() {
  if (jnlInitialized) return;
  jnlInitialized = true;
  renderJnlCn(JNL_CN);
  renderJnlInt(JNL_INT);
}

/* ── Tab 切换 ── */
function jnlSwitchTab(tab) {
  jnlCurrentTab = tab;
  var _vt=document.getElementById('jnlViewToggle');
  if(_vt)_vt.style.display=(tab==='cnki')?'none':'';
  document.querySelectorAll('.jnl-tab').forEach(function(b) {
    b.classList.toggle('on', b.id === 'jnl-tab-' + tab);
  });
  document.querySelectorAll('.jnl-panel').forEach(function(p) {
    p.classList.toggle('on', p.id === 'jnl-panel-' + tab);
  });
  document.querySelectorAll('.jnl-view-btn').forEach(function(b) {
    b.classList.toggle('on', b.dataset.v === jnlCurrentView);
  });
  if (tab === 'cn') renderJnlCn(jnlGetCnFiltered());
  else if (tab === 'int') renderJnlInt(jnlGetIntFiltered());
}

/* ── 视图切换 ── */
function jnlSwitchView(v) {
  jnlCurrentView = v;
  document.querySelectorAll('.jnl-view-btn').forEach(function(b) {
    b.classList.toggle('on', b.dataset.v === v);
  });
  if (jnlCurrentTab === 'cn') renderJnlCn(jnlGetCnFiltered());
  else renderJnlInt(jnlGetIntFiltered());
}

/* ── 国内期刊筛选 ── */
/* 未入选 CSSCI / 北大核心 / CSCD 的期刊：pop 为科普大众刊，其余归一般学术 */
function jnlCnTags(j) { return j.tags.length ? j.tags : [j.kind === 'pop' ? 'pop' : 'gen']; }
function jnlCnLinkLabel(j, short) {
  if (j.url.indexOf('nppa.gov.cn') > -1) return '登记信息 ↗';
  if (j.url.indexOf('ncpssd.cn') > -1) return '期刊详情 ↗';
  return short ? '访问 ↗' : '访问官网 ↗';
}
function jnlGetCnFiltered() {
  var q = (document.getElementById('jnlCnSearch') || {}).value || '';
  q = q.toLowerCase();
  var f = jnlCnActiveFilter;
  return JNL_CN.filter(function(j) {
    var matchQ = !q || j.name.toLowerCase().includes(q) || j.en.toLowerCase().includes(q) ||
                 j.host.toLowerCase().includes(q) || j.field.toLowerCase().includes(q) ||
                 j.issn.toLowerCase().includes(q) || j.cn.toLowerCase().includes(q);
    var matchF = f === 'all' || jnlCnTags(j).includes(f);
    return matchQ && matchF;
  });
}
function jnlCnFilter() { renderJnlCn(jnlGetCnFiltered()); }
function jnlCnChip(el, f) {
  jnlCnActiveFilter = f;
  document.querySelectorAll('#jnl-panel-cn .jnl-chip').forEach(function(b) { b.classList.remove('on'); });
  el.classList.add('on');
  renderJnlCn(jnlGetCnFiltered());
}

/* ── 国际期刊筛选 ── */
function jnlGetIntFiltered() {
  var q = (document.getElementById('jnlIntSearch') || {}).value || '';
  q = q.toLowerCase();
  var f = jnlIntActiveFilter;
  return JNL_INT.filter(function(j) {
    var matchQ = !q || j.name.toLowerCase().includes(q) || j.abbr.toLowerCase().includes(q) ||
                 j.publisher.toLowerCase().includes(q) || j.scope.toLowerCase().includes(q) ||
                 j.tags.some(function(t) { return t.includes(q); });
    var matchF = f === 'all' ||
      (f === 'q1' && j.jcrQ === 'Q1') ||
      (f === 'q2' && j.jcrQ === 'Q2') ||
      (f === 'casq1' && j.casQ === 'Q1') ||
      (f === 'ssci' && j.type.includes('ssci')) ||
      (f === 'sci' && j.type.includes('sci'));
    return matchQ && matchF;
  });
}
function jnlIntFilter() { renderJnlInt(jnlGetIntFiltered()); }
function jnlIntChip(el, f) {
  jnlIntActiveFilter = f;
  document.querySelectorAll('#jnl-panel-int .jnl-chip').forEach(function(b) { b.classList.remove('on'); });
  el.classList.add('on');
  renderJnlInt(jnlGetIntFiltered());
}

/* ── 渲染国内期刊 ── */
/* 期刊封面：文件名、宽、高；来源见 data/journal-covers.json */
const JNL_COVERS = {
  c01:['c01.997af825.webp',240,338], c02:['c02.a859230b.webp',240,337], c03:['c03.e748cbf2.webp',240,345],
  c04:['c04.3847ae03.webp',240,340], c05:['c05.f65d06fe.webp',240,340], c06:['c06.67e124fa.webp',240,340],
  c07:['c07.c7a2cb41.webp',240,337], c08:['c08.51340f12.webp',240,338], c09:['c09.8672b329.webp',240,336],
  c10:['c10.0752a1fe.webp',240,339], c11:['c11.0f9f5e1d.webp',240,340], c12:['c12.08581521.webp',240,328],
  c13:['c13.919dfb52.webp',240,324], c14:['c14.419b8e05.webp',240,335], c15:['c15.63035edc.webp',240,335],
  c16:['c16.70fa8ee2.webp',240,337], c17:['c17.82145ca0.webp',240,338], c18:['c18.f01339ed.webp',240,332],
  c19:['c19.147c5772.webp',240,342], c20:['c20.ab853c85.webp',240,327], c21:['c21.675ed624.webp',240,332],
  i001:['i001.7affed04.webp',240,320], i002:['i002.574b3993.webp',198,264], i003:['i003.d96b6189.webp',240,320],
  i004:['i004.3bde966b.webp',240,318], i005:['i005.7f0db9e3.webp',112,147], i006:['i006.f8a6fabe.webp',240,340],
  i007:['i007.4e661960.webp',240,318], i008:['i008.3f320a6c.webp',240,315], i009:['i009.0c9bc466.webp',240,321],
  i010:['i010.c91b9a68.webp',240,321], i011:['i011.6a2daebb.webp',200,284], i012:['i012.21626e99.webp',240,329],
  i014:['i014.00468f14.webp',198,264], i016:['i016.0b15ad4b.webp',198,264], i017:['i017.bb525fbb.webp',240,321],
  i018:['i018.c35ec720.webp',240,315], i019:['i019.2f53a663.webp',198,264], i020:['i020.0a5d2c45.webp',143,200],
  i021:['i021.d94cf1c3.webp',198,264], i022:['i022.038a9367.webp',198,264], i023:['i023.b6be3eca.webp',240,312],
  i024:['i024.c32e1678.webp',198,264], i025:['i025.9853b3cb.webp',200,286], i026:['i026.2b7696bb.webp',200,260],
  i027:['i027.b5604aa7.webp',240,340], i028:['i028.b78cfc13.webp',198,261], i029:['i029.5a837d59.webp',200,285],
  i030:['i030.8c40eb19.webp',200,285], i031:['i031.d8d9be79.webp',240,312], i032:['i032.5e40d053.webp',240,339],
  i033:['i033.4518d01b.webp',240,344], i034:['i034.a172ba24.webp',240,324], i035:['i035.4b0b9f74.webp',240,321],
  i036:['i036.9c892779.webp',200,285], i037:['i037.8c505e5d.webp',200,261], i038:['i038.5987c717.webp',198,264],
  i039:['i039.bc500d7d.webp',240,321], i040:['i040.5307347f.webp',200,260], i042:['i042.2133754a.webp',240,312],
  i043:['i043.d0c44dcf.webp',240,310], i044:['i044.e84cd688.webp',240,320], i045:['i045.d7ff96dc.webp',240,319],
  i046:['i046.f963870a.webp',231,300], i047:['i047.8030504a.webp',150,215], i048:['i048.547615f3.webp',200,285],
  i049:['i049.c0ed8367.webp',198,264], i050:['i050.de3d238b.webp',198,264], i052:['i052.320578d3.webp',240,310],
  i053:['i053.7ede2ce4.webp',240,320], i054:['i054.1b50c278.webp',240,310], i055:['i055.f5cbd9b7.webp',240,310],
  i056:['i056.fe2ddcfd.webp',240,344], i058:['i058.d347662b.webp',240,310], i059:['i059.4e4c1e7f.webp',198,272],
  i060:['i060.e6c276d3.webp',240,310], i061:['i061.0c7981de.webp',240,310], i062:['i062.296b4334.webp',200,285],
  i063:['i063.d07ed99b.webp',240,342], i064:['i064.f0c9cb79.webp',240,320], i065:['i065.8a4bfe88.webp',198,264],
  i066:['i066.0f0d44f3.webp',240,323], i068:['i068.3b221917.webp',240,306], i069:['i069.9e76da36.webp',200,286],
  i070:['i070.41176e3e.webp',200,259], i071:['i071.d6f8e0b6.webp',200,285], i072:['i072.b356ed9d.webp',240,320],
  i073:['i073.015e2dfa.webp',240,319], i074:['i074.3815ba06.webp',200,300], i076:['i076.a5a1ba14.webp',240,315],
  i077:['i077.3de88fc2.webp',240,321], i078:['i078.4453875a.webp',198,264], i079:['i079.744e240f.webp',200,285],
  i080:['i080.11b288d4.webp',240,335], i081:['i081.b71e244f.webp',240,308], i082:['i082.66c6d514.webp',240,321],
  i083:['i083.785c4889.webp',198,270], i084:['i084.0c23b2a3.webp',240,347], i085:['i085.f75adbd8.webp',240,360],
  i086:['i086.81ca757f.webp',240,317], i087:['i087.af3d9733.webp',198,264], i088:['i088.ddd3d6f6.webp',240,311],
  i089:['i089.5f480a1e.webp',198,281], i090:['i090.ca316e16.webp',240,312], i091:['i091.b6ec6388.webp',240,312],
  i092:['i092.78206271.webp',200,261], i093:['i093.eab33810.webp',200,259], i094:['i094.94fe796e.webp',240,321],
  i095:['i095.df76b057.webp',240,312], i096:['i096.f3d9f9ac.webp',240,362], i097:['i097.08f603e3.webp',240,314],
  i098:['i098.800b01a2.webp',150,195], i099:['i099.57492378.webp',240,332], i100:['i100.e1336c4d.webp',240,319],
  i101:['i101.f9f8b202.webp',225,296], i102:['i102.7c9eb10d.webp',240,358], i103:['i103.825cc8f6.webp',240,339],
  i104:['i104.9e631a6e.webp',240,321], i105:['i105.704902b6.webp',240,312], i106:['i106.c36be328.webp',198,315],
  i107:['i107.558bbee8.webp',200,259], i108:['i108.f236ad33.webp',240,314], i109:['i109.ada40df0.webp',240,314],
  i111:['i111.1f785ee6.webp',240,311], i112:['i112.500905c2.webp',240,319], i113:['i113.4f908c8b.webp',240,339],
  i114:['i114.65b5158c.webp',240,307], i115:['i115.e218cddd.webp',141,200], i116:['i116.b61ff840.webp',198,267],
  i117:['i117.61465722.webp',240,343], i118:['i118.4a2b8fd6.webp',240,340], i120:['i120.7ac095c2.webp',240,339],
  i121:['i121.66175db7.webp',240,172], i122:['i122.74e7b7aa.webp',240,310], i124:['i124.0e7bad02.webp',200,283],
  i125:['i125.e3709fe2.webp',240,329], i126:['i126.ea32d768.webp',198,264], i128:['i128.f362224d.webp',240,320],
  i129:['i129.7bbccd4a.webp',240,314], i131:['i131.08af0f25.webp',240,320], i132:['i132.dc71f2c6.webp',240,339],
  i136:['i136.66ec55d3.webp',240,360], i137:['i137.845b0188.webp',240,320], i138:['i138.5a3ee6bc.webp',240,313],
  i139:['i139.c2f151cf.webp',240,343], i140:['i140.302a00ae.webp',200,300], i141:['i141.0be68047.webp',240,342],
  i143:['i143.74e7b7aa.webp',240,310],
  c22:['c22.a0fab387.webp',240,332], c23:['c23.ba562b21.webp',240,327], c24:['c24.64486bf7.webp',240,341],
  c25:['c25.9648e2a9.webp',240,338], c26:['c26.19e8afb6.webp',240,339], c27:['c27.01ceaa2e.webp',240,339],
  c28:['c28.d03dca34.webp',240,332], c29:['c29.02146c41.webp',240,343], c30:['c30.b232c5a3.webp',240,339],
  c31:['c31.de15745a.webp',240,340], c32:['c32.bea7ed86.webp',240,333], c33:['c33.b88e1771.webp',240,339],
  c34:['c34.fb6be98d.webp',240,336], c35:['c35.0618f16b.webp',240,327], c36:['c36.61ae2a38.webp',240,308],
  c37:['c37.eab92296.webp',240,340], c38:['c38.95109d4c.webp',240,332], c40:['c40.48f6c179.webp',240,332],
  c41:['c41.a58067a7.webp',240,340], c42:['c42.ad645ecf.webp',120,165], c43:['c43.b561483f.webp',240,332],
  c44:['c44.fce2b207.webp',240,325], c45:['c45.b35a4470.webp',240,327], c46:['c46.a9a80a6f.webp',240,325],
  c47:['c47.f9d38e5b.webp',240,327], c48:['c48.a409533b.webp',240,327], c50:['c50.8be0aab8.webp',240,332],
  c51:['c51.2a8997ac.webp',240,327], c52:['c52.a003a2ab.webp',120,165], c57:['c57.7c25efce.webp',240,301],
  c59:['c59.ec4a3bb3.webp',120,172], c61:['c61.f4314ea7.webp',120,165], c62:['c62.f76c1d78.webp',120,165],
  c63:['c63.964f4176.webp',120,165], c65:['c65.0601e821.webp',120,165], c66:['c66.dbf3f2cd.webp',120,165],
  c68:['c68.a1a4669e.webp',120,165], c69:['c69.c77bd65b.webp',120,165], c71:['c71.1dfce6c2.webp',240,333],
  c72:['c72.aa0f6a8f.webp',240,333], c74:['c74.f9f29906.webp',240,324], c77:['c77.cf7ee549.webp',240,333],
  c78:['c78.2239c6d2.webp',240,327], c79:['c79.2cc653a0.webp',240,307], c82:['c82.26f422ee.webp',240,333],
  c83:['c83.2f725124.webp',240,333], c84:['c84.10ecc9e3.webp',176,240], c89:['c89.059fcaf1.webp',240,337],
  c93:['c93.5c23f171.webp',120,165], c94:['c94.a5c309b2.webp',240,327], c95:['c95.3d756b42.webp',240,327],
  c96:['c96.82954681.webp',240,326], c97:['c97.f62ee2ee.webp',120,165], c98:['c98.c3989a4b.webp',120,165],
  c39:['c39.f9f3c08c.webp',240,337], c49:['c49.ad6cefc0.webp',240,327], c53:['c53.c40fc56e.webp',240,309],
  c58:['c58.3ce5ab16.webp',240,327], c60:['c60.08c89bf8.webp',240,323], c64:['c64.3a96c0e0.webp',240,340],
  c67:['c67.3cc952bb.webp',240,306], c70:['c70.495528fd.webp',240,324], c73:['c73.1ce4e5a3.webp',240,324],
  c75:['c75.830eb978.webp',240,323], c76:['c76.34a6df44.webp',240,333], c80:['c80.a20764cd.webp',240,322],
  c81:['c81.155b9676.webp',240,323], c85:['c85.98bb8547.webp',240,324], c86:['c86.0987a29e.webp',240,324],
  c87:['c87.20a1d33f.webp',240,323], c88:['c88.d16162cc.webp',240,323], c91:['c91.9b14bc57.webp',240,324],
  c92:['c92.d671070d.webp',240,323],
};
function jnlCoverHtml(j, small) {
  var c = JNL_COVERS[j.id];
  if (!c) return '';
  return '<img class="' + (small ? 'jnl-cover-sm' : 'jnl-cover') + '" src="assets/journals/' + c[0] + '" width="' + c[1] + '" height="' + c[2] +
    '" alt="' + (small ? '' : '《' + j.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '》封面') + '" loading="lazy" decoding="async" onerror="jnlCoverRetry(this)">';
}
/* 封面偶发加载失败：隔 0.8/1.6/2.4 秒重试，仍失败则收起封面位 */
function jnlCoverRetry(img) {
  var n = +(img.dataset.retry || 0) + 1, src = img.getAttribute('src').split('?')[0];
  if (n > 3) {
    var box = img.closest('.has-cover');
    if (box) box.classList.remove('has-cover');
    img.remove();
    return;
  }
  img.dataset.retry = n;
  setTimeout(function() { img.src = src + '?r=' + n; }, 800 * n);
}

function renderJnlCn(list) {
  var info = document.getElementById('jnlCnInfo');
  if (info) info.innerHTML = '共 <b>' + list.length + '</b> 种期刊';
  var wrap = document.getElementById('jnlCnCards');
  if (!wrap) return;
  if (!list.length) {
    wrap.innerHTML = '<div class="jnl-empty">未找到匹配的期刊，请调整筛选条件</div>';
    return;
  }

  if (jnlCurrentView === 'table') {
    wrap.innerHTML = '<div class="jnl-table-wrap">' +
      '<table class="jnl-table"><thead><tr>' +
      '<th>序号</th><th>期刊名称</th><th>英文名</th><th>主办单位</th><th>频次</th><th>收录</th><th>研究领域</th><th>刊号</th><th>链接</th>' +
      '</tr></thead><tbody>' +
      list.map(function(j, i) {
        return '<tr onclick="window.open(\'' + j.url + '\',\'_blank\')">' +
          '<td><span class="jnl-rank-num' + (i < 3 ? ' jnl-rank-top' : '') + '">' + (i + 1) + '</span></td>' +
          '<td class="jnl-td-name">' + jnlCoverHtml(j, true) + '<b style="font-family:\'Noto Serif SC\',serif;font-size:.88rem;">' + j.name + '</b></td>' +
          '<td style="font-size:.75rem;color:#8A94A8;font-family:\'DM Mono\',monospace;max-width:180px;">' + (j.en || '—') + '</td>' +
          '<td style="font-size:.78rem;">' + j.host + '</td>' +
          '<td style="font-family:\'DM Mono\',monospace;font-size:.75rem;white-space:nowrap;">' + (j.freq || '—') + '</td>' +
          '<td>' + jnlCnTags(j).map(function(t) { return '<span class="jnl-badge ' + jnlCnBadgeClass(t) + '">' + jnlCnBadgeLabel(t) + '</span> '; }).join('') + '</td>' +
          '<td style="font-size:.78rem;color:#8A94A8;">' + j.field + '</td>' +
          '<td style="font-size:.75rem;white-space:nowrap;">ISSN ' + (j.issn || '—') + '<br>CN ' + j.cn + '</td>' +
          '<td><a href="' + j.url + '" target="_blank" rel="noopener" class="jnl-visit-btn" onclick="event.stopPropagation()">' + jnlCnLinkLabel(j, true) + '</a></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>';
    return;
  }

  // 卡片视图
  // 分组：CSSCI+北大核心 / CSSCI 扩展版 / 北大核心 / 一般学术 / 科普大众
  var group1 = list.filter(function(j) { return j.tags.includes('cssci') && j.tags.includes('pku'); });
  var group2 = list.filter(function(j) { return j.tags.includes('cssci') && !j.tags.includes('pku'); });
  var groupE = list.filter(function(j) { return j.tags.includes('cssci_e'); });
  var group3 = list.filter(function(j) { return !j.tags.includes('cssci') && !j.tags.includes('cssci_e') && j.tags.includes('pku'); });
  var group4 = list.filter(function(j) { return !j.tags.includes('cssci') && !j.tags.includes('cssci_e') && !j.tags.includes('pku'); });
  var groups = [];
  if (group1.length) groups.push({ label:'CSSCI 来源期刊（2025-2026）· 北大核心双收录', badge:'jnl-badge-cssci', items: group1 });
  if (group2.length) groups.push({ label:'CSSCI 来源期刊（2025-2026）', badge:'jnl-badge-ssci', items: group2 });
  if (groupE.length) groups.push({ label:'CSSCI 扩展版来源期刊（2025-2026）', badge:'jnl-badge-cssciE', items: groupE });
  if (group3.length) groups.push({ label:'北大核心期刊（2023 版，未入选 CSSCI）', badge:'jnl-badge-pku', items: group3 });
  [['CSCD 来源期刊','cscd'],['一般学术期刊','gen'],['科普与大众体育期刊','pop']].forEach(function(g) {
    var items = group4.filter(function(j) { return jnlCnTags(j).includes(g[1]); });
    if (items.length) groups.push({ label:g[0], badge:'jnl-badge-pku', items: items });
  });

  wrap.innerHTML = groups.map(function(g) {
    return '<div class="jnl-sec-hd">' +
      '<h3>' + g.label + '</h3>' +
      '<span class="jnl-sec-cnt">' + g.items.length + ' 种</span>' +
      '</div>' +
      '<div class="jnl-cn-grid">' +
      g.items.map(function(j) { return renderJnlCnCard(j); }).join('') +
      '</div>';
  }).join('');
}

function jnlCnBadgeClass(t) {
  return t === 'cssci' ? 'jnl-badge-cssci' : t === 'cssci_e' ? 'jnl-badge-cssciE' : t === 'pku' ? 'jnl-badge-pku' :
         t === 'cscd' ? 'jnl-badge-cscd' : t === 'sci' ? 'jnl-badge-sci' : 'jnl-badge-ei';
}
function jnlCnBadgeLabel(t) {
  return t === 'cssci' ? 'CSSCI' : t === 'cssci_e' ? 'CSSCI扩展' : t === 'pku' ? '北大核心' :
         t === 'cscd' ? 'CSCD' : t === 'gen' ? '一般期刊' : t === 'pop' ? '科普期刊' : t === 'sci' ? 'SCI' : t.toUpperCase();
}

function renderJnlCnCard(j) {
  return '<div class="jnl-cn-card">' +
    '<div class="jnl-cn-top" style="background:' + j.color + '"></div>' +
    '<div class="jnl-cn-body' + (JNL_COVERS[j.id] ? ' has-cover' : '') + '">' +
      jnlCoverHtml(j) +
      '<div class="jnl-cn-badges">' +
        jnlCnTags(j).map(function(t) { return '<span class="jnl-badge ' + jnlCnBadgeClass(t) + '">' + jnlCnBadgeLabel(t) + '</span>'; }).join('') +
      '</div>' +
      '<div class="jnl-cn-title">' + j.name + '</div>' +
      (j.en ? '<div class="jnl-cn-en">' + j.en + '</div>' : '') +
      '<div class="jnl-cn-meta">' +
        '<div class="jnl-cn-meta-item"><span class="jnl-cn-meta-lbl">主办单位</span><span class="jnl-cn-meta-val">' + j.host + '</span></div>' +
        '<div class="jnl-cn-meta-item"><span class="jnl-cn-meta-lbl">出版频次</span><span class="jnl-cn-meta-val">' + (j.freq || '—') + '</span></div>' +
        '<div class="jnl-cn-meta-item"><span class="jnl-cn-meta-lbl">创刊年份</span><span class="jnl-cn-meta-val">' + (j.founded ? j.founded + ' 年' : '—') + '</span></div>' +
        '<div class="jnl-cn-meta-item"><span class="jnl-cn-meta-lbl">研究领域</span><span class="jnl-cn-meta-val">' + j.field + '</span></div>' +
      '</div>' +
      '<div class="jnl-cn-desc">' + j.desc + '</div>' +
    '</div>' +
    '<div class="jnl-cn-foot">' +
      '<span class="jnl-cn-issn">ISSN ' + (j.issn || '—') + ' &nbsp;|&nbsp; CN ' + j.cn + '</span>' +
      '<a href="' + j.url + '" target="_blank" rel="noopener" class="jnl-visit-btn" onclick="event.stopPropagation()">' + jnlCnLinkLabel(j) + '</a>' +
    '</div>' +
  '</div>';
}

/* ── 渲染国际期刊 ── */
function renderJnlInt(list) {
  var info = document.getElementById('jnlIntInfo');
  if (info) info.innerHTML = '共 <b>' + list.length + '</b> 种期刊 · 按影响因子排序';
  var wrap = document.getElementById('jnlIntCards');
  if (!wrap) return;
  if (!list.length) {
    wrap.innerHTML = '<div class="jnl-empty">未找到匹配的期刊，请调整筛选条件</div>';
    return;
  }

  if (jnlCurrentView === 'table') {
    wrap.innerHTML = '<div class="jnl-table-wrap">' +
      '<table class="jnl-table"><thead><tr>' +
      '<th>排名</th><th>期刊名称</th><th>简称</th><th>出版商</th><th>IF (2023)</th><th>JCR分区</th><th>中科院分区</th><th>类型</th><th>官网</th>' +
      '</tr></thead><tbody>' +
      list.map(function(j) {
        return '<tr onclick="window.open(\'' + j.url + '\',\'_blank\')">' +
          '<td><span class="jnl-rank-num' + (j.rank <= 3 ? ' jnl-rank-top' : '') + '">' + j.rank + '</span></td>' +
          '<td class="jnl-td-name" style="font-size:.85rem;font-weight:600;max-width:260px;line-height:1.35;">' + jnlCoverHtml(j, true) + j.name + '</td>' +
          '<td style="font-family:\'DM Mono\',monospace;font-size:.75rem;color:#8A94A8;white-space:nowrap;">' + j.abbr + '</td>' +
          '<td style="font-size:.75rem;max-width:130px;">' + j.publisher + '</td>' +
          '<td><span class="' + j.ifColor + '" style="font-family:\'DM Mono\',monospace;font-weight:700;">' + j.if2023.toFixed(3) + '</span></td>' +
          '<td><span class="jnl-q-badge j' + j.jcrQ.toLowerCase() + '">' + j.jcrQ + '</span></td>' +
          '<td><span class="jnl-q-badge jcas' + j.casQ.replace('Q','') + '">' + j.casZone + '</span></td>' +
          '<td>' + j.type.map(function(t) { return '<span class="jnl-badge ' + (t==='ssci'?'jnl-badge-ssci':t==='sci'?'jnl-badge-sci':'jnl-badge-ei') + '">' + t.toUpperCase() + '</span> '; }).join('') + '</td>' +
          '<td><a href="' + j.url + '" target="_blank" rel="noopener" class="jnl-visit-btn" onclick="event.stopPropagation()">访问 ↗</a></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>';
    return;
  }

  // 卡片视图 — 按 JCR分区 分组（2025-2026 JCR 体育科学类 SCI）
  var casGroups = [
    { key:'Q1', label:'JCR 一区期刊（Q1 · 顶刊）', badge:'jcas1' },
    { key:'Q2', label:'JCR 二区期刊（Q2）', badge:'jcas2' },
    { key:'Q3', label:'JCR 三区期刊（Q3）', badge:'jcas3' },
    { key:'Q4', label:'JCR 四区期刊（Q4）', badge:'jcas4' }
  ];
  wrap.innerHTML = casGroups.map(function(g) {
    var items = list.filter(function(j) { return j.jcrQ === g.key; });
    if (!items.length) return '';
    return '<div class="jnl-sec-hd">' +
      '<h3>' + g.label + '</h3>' +
      '<span class="jnl-sec-badge ' + g.badge + '">' + g.key + '</span>' +
      '<span class="jnl-sec-cnt">' + items.length + ' 种</span>' +
      '</div>' +
      '<div class="jnl-int-grid">' +
      items.map(function(j) { return renderJnlIntCard(j); }).join('') +
      '</div>';
  }).join('');
}

function renderJnlIntCard(j) {
  var ifClass = j.if2023 >= 8 ? 'if-high' : j.if2023 >= 3 ? 'if-mid' : 'if-low';
  return '<div class="jnl-int-card">' +
    '<div class="jnl-int-top" style="background:' + j.topColor + '"></div>' +
    '<span class="jnl-int-rank-badge"># ' + j.rank + '</span>' +
    '<div class="jnl-int-body' + (JNL_COVERS[j.id] ? ' has-cover' : '') + '">' +
      jnlCoverHtml(j) +
      '<div class="jnl-int-title">' + j.name + '</div>' +
      '<div class="jnl-int-pub">' + j.abbr + ' &nbsp;·&nbsp; ' + j.publisher + ' &nbsp;·&nbsp; ' + j.country + '</div>' +
      '<div class="jnl-metrics">' +
        '<div class="jnl-if"><div class="jnl-if-val ' + ifClass + '">' + j.if2023.toFixed(3) + '</div><div class="jnl-if-lbl">IF 2023</div></div>' +
        '<div class="jnl-if"><div class="jnl-if-val" style="color:#8A94A8;font-size:.85rem;">' + (j.if5yr ? j.if5yr.toFixed(1) : '—') + '</div><div class="jnl-if-lbl">IF 5年</div></div>' +
        '<span class="jnl-q-badge j' + j.jcrQ.toLowerCase() + '">JCR ' + j.jcrQ + '</span>' +
        '<span class="jnl-q-badge jcas' + j.casQ.replace('Q','') + '">中科院 ' + j.casQ + '</span>' +
        j.type.map(function(t) { return '<span class="jnl-badge ' + (t==='ssci'?'jnl-badge-ssci':t==='sci'?'jnl-badge-sci':'jnl-badge-ei') + '">' + t.toUpperCase() + '</span>'; }).join('') +
      '</div>' +
      '<div class="jnl-int-scope">' + j.scope + '</div>' +
      (j.note ? '<div style="font-size:.72rem;color:rgba(184,151,90,.65);line-height:1.55;margin-bottom:6px;font-style:italic;">💡 ' + j.note + '</div>' : '') +
      '<div class="jnl-int-tags">' + j.tags.map(function(t) { return '<span class="jnl-int-tag">' + t + '</span>'; }).join('') + '</div>' +
    '</div>' +
    '<div class="jnl-int-foot">' +
      '<span class="jnl-int-issn">ISSN ' + j.issn + (j.eissn ? ' &nbsp;/&nbsp; e-ISSN ' + j.eissn : '') + '</span>' +
      '<a href="' + j.url + '" target="_blank" rel="noopener" class="jnl-visit-btn" onclick="event.stopPropagation()">访问官网 ↗</a>' +
    '</div>' +
  '</div>';
}

/* ══════════════════════════════════════════════════════════════
   体育学奠基人 · Founders of Chinese Sports Science
   ══════════════════════════════════════════════════════════════ */
var FOUNDERS = [
  /* ─────────────── 先驱开创期 1880s–1949 ─────────────── */
  {
    id:'f01', tier:1, era:'pioneer',
    name:'张伯苓', pinyin:'Zhang Bolin', years:'1876—1951',
    inst:'南开大学', role:'南开大学创办人 · 中国奥运运动先驱',
    avatar:'苓', avatarBg:'linear-gradient(135deg,#7A5A2A,#B8975A)',
    bar:'linear-gradient(90deg,#B8975A,#8A6D2F,#7A5A2A)',
    contribs:[
      '提出并发展“项群训练理论”，为竞技运动项目分类训练提供中国原创理论框架',
      '长期主编、参编《运动训练学》等教材与专著，推动运动训练学课程体系成熟',
      '任北京体育大学教授、博士生导师、原副校长，培养多批运动训练学研究人才'
    ],
    quote:'强我种族，体育为先。吾国体育事业之发展，有赖国人之觉悟。',
    tags:['奥运先驱','体育教育','南开大学','体育救国'],
    field:'体育教育·奥运运动'
  },
  {
    id:'f02', tier:1, era:'pioneer',
    name:'马约翰', pinyin:'Ma Yuehan (John Ma)', years:'1882—1966',
    inst:'清华大学', role:'清华大学体育部主任（任职52年）· "中国体育之父"',
    avatar:'马', avatarBg:'linear-gradient(135deg,#0A1B31,#0A1B31)',
    bar:'linear-gradient(90deg,#3D5A80,#0A1B31,#0A1B31)',
    contribs:[
      '在清华大学推行"强迫体育"制度，凡体育不及格者不得出国留学，影响深远',
      '参与近代中国体育教育与奥林匹克事务，亲历中国早期奥运历史',
      '培养数代体育人才，其"体育的迁移价值"理论深刻影响中国体育教育哲学'
    ],
    quote:'体育的目的不单是强壮身体，更是培养完整的人格。',
    tags:['清华大学','体育之父','强迫体育','人格培养'],
    field:'体育教育·运动训练'
  },
  {
    id:'f03', tier:1, era:'pioneer',
    name:'徐一冰', pinyin:'Xu Yibing', years:'1881—1922',
    inst:'中国体操学校', role:'中国第一所专业体育学校创始人',
    avatar:'冰', avatarBg:'linear-gradient(135deg,#24473C,#2F5D4A)',
    bar:'linear-gradient(90deg,#3F6B54,#2F5D4A,#24473C)',
    contribs:[
      '1905年在上海创办"中国体操学校"，这是中国历史上第一所专业体育院校',
      '系统引进西方近代体育理论与方法，编著中国最早的体育教科书',
      '开创中国现代体育师资培训体系，奠定百年体育教育人才培养基础'
    ],
    quote:'欲强国必先强民，欲强民必先强体，体育之兴，国运之兴。',
    tags:['第一所体育学校','体育院校先驱','体育教科书'],
    field:'体育教育·体育院校建设'
  },
  {
    id:'f04', tier:2, era:'pioneer',
    name:'吴蕴瑞', pinyin:'Wu Yunrui', years:'1892—1976',
    inst:'上海体育学院', role:'上海体育学院首任院长 · 体育学科理论奠基人',
    avatar:'蕴', avatarBg:'linear-gradient(135deg,#1E3550,#0A1B31)',
    bar:'linear-gradient(90deg,#1E3550,#1E3550)',
    contribs:[
      '主持编著《体育原理》，首次系统构建中国体育学理论体系框架',
      '参与创建华东体育学院（后上海体育学院）并任院长，奠定新中国体育高校学科方向',
      '长期推进体育教育、运动学和体育教学法研究，是中国运动生物力学研究先驱之一'
    ],
    quote:'体育之真谛，在于促进人的全面发展，而非仅追求竞技成绩。',
    tags:['体育原理','上体院','学科理论','体育教育'],
    field:'体育理论·体育教育'
  },
  {
    id:'f05', tier:2, era:'pioneer',
    name:'袁敦礼', pinyin:'Yuan Dunli', years:'1895—1968',
    inst:'北京师范大学', role:'北师大体育学科奠基人 · 中国本土体育理论开拓者',
    avatar:'礼', avatarBg:'linear-gradient(135deg,#7E4A30,#A66030)',
    bar:'linear-gradient(90deg,#A66030,#A66030)',
    contribs:[
      '与吴蕴瑞合著《体育原理》，推动中国本土体育理论体系的早期建构',
      '长期从事体育教育、体育卫生与体育理论研究，传播现代体育科学知识',
      '深耕北京师范大学体育学科建设，为中国体育师资培养作出重要贡献'
    ],
    quote:'科学的体育教育需要精确的测量与评价，感性认识必须上升为理性规律。',
    tags:['体育原理','北师大','体育教育','体育理论'],
    field:'体育教育·体育理论'
  },
  {
    id:'f06', tier:2, era:'pioneer',
    name:'董守义', pinyin:'Dong Shouyi', years:'1895—1978',
    inst:'中国奥委会', role:'中国首位国际奥委会委员 · 中国奥运外交奠基人',
    avatar:'守', avatarBg:'linear-gradient(135deg,#1E3550,#0A1B31)',
    bar:'linear-gradient(90deg,#3D5A80,#0A1B31)',
    contribs:[
      '1931年当选国际奥委会委员，成为中国历史上第一位IOC委员',
      '组织领导中国参加1932、1936、1948年三届奥运会，书写中国奥运早期史',
      '维护中国在国际体育组织中的合法权益，为后来中国重返奥运大家庭奠基'
    ],
    quote:'中国体育走向世界，是国家尊严与民族自信的重要体现。',
    tags:['国际奥委会','奥运外交','中国奥运史','体育外交'],
    field:'体育外交·奥运运动'
  },
  {
    id:'f07', tier:2, era:'pioneer',
    name:'郝更生', pinyin:'Hao Gengsheng', years:'1899—1975',
    inst:'中华全国体育协进会', role:'中国近代体育史权威 · 体育行政领导者',
    avatar:'郝', avatarBg:'linear-gradient(135deg,#26443F,#2F5D4A)',
    bar:'linear-gradient(90deg,#2F5D4A,#2F5D4A)',
    contribs:[
      '主持编著《中国体育史》，系统梳理中国体育数千年发展脉络，奠定学科史学基础',
      '长期主持中华全国体育协进会工作，推动民国时期全国体育行政体系建立',
      '积极开展国际体育交流，引进西方现代竞技体育理念与训练方法'
    ],
    quote:'研究中国体育史，是为了在历史的镜鉴中找到民族体育复兴的根基。',
    tags:['中国体育史','体育史学','体育行政','体育协进会'],
    field:'体育史学·体育行政'
  },

  /* ─────────────── 建国奠基期 1949–1978 ─────────────── */
  {
    id:'f08', tier:1, era:'founding',
    name:'贺龙', pinyin:'He Long', years:'1896—1969',
    inst:'国家体育运动委员会', role:'新中国第一任国家体委主任 · 新中国体育制度奠基人',
    avatar:'龙', avatarBg:'linear-gradient(135deg,#5E2028,#7E2C3A)',
    bar:'linear-gradient(90deg,#A23B4E,#7E2C3A,#5E2028)',
    contribs:[
      '1952年出任新中国第一任国家体育运动委员会主任，主导建立全国性体育行政体制',
      '推动“发展体育运动，增强人民体质”方针落实为新中国体育工作的核心方向',
      '组建全国各省市体育局体系与专业运动队，确立竞技体育举国体制的制度基础'
    ],
    quote:'发展体育运动，增强人民体质——这是党和国家的重大战略任务。',
    tags:['新中国体育','国家体委','举国体制','体育制度'],
    field:'体育制度·体育政策'
  },
  {
    id:'f09', tier:1, era:'founding',
    name:'荣高棠', pinyin:'Rong Gaotang', years:'1912—2006',
    inst:'国家体育运动委员会', role:'国家体委长期领导人 · 竞技体育举国体制构建者',
    avatar:'荣', avatarBg:'linear-gradient(135deg,#5E4630,#B8975A)',
    bar:'linear-gradient(90deg,#B8975A,#B8975A,#5E4630)',
    contribs:[
      '主持国家体委工作长达数十年，亲历并主导中国竞技体育从无到强的历史进程',
      '系统构建"专业队—业余体校—省队—国家队"四级训练体系，影响延续至今',
      '参与推动中国恢复在国际奥林匹克运动中的合法权益，并见证1984年重返夏季奥运会'
    ],
    quote:'中国要在奥运会上取得好成绩，必须走集中力量办大事的举国体制之路。',
    tags:['举国体制','竞技体育','训练体系','奥运重返'],
    field:'体育行政·竞技体育'
  },
  {
    id:'f10', tier:2, era:'founding',
    name:'钟师统', pinyin:'Zhong Shitong', years:'1908—1994',
    inst:'国家体育运动委员会', role:'新中国体育理论奠基人 · 《体育理论》教材主编',
    avatar:'统', avatarBg:'linear-gradient(135deg,#10213F,#1E3550)',
    bar:'linear-gradient(90deg,#1E3550,#1E3550)',
    contribs:[
      '主持编写新中国第一套统编《体育理论》教材，确立体育学科基本理论框架',
      '系统阐释体育的本质、功能与社会价值，为体育学一级学科独立奠定理论基础',
      '培养新中国第一批体育理论研究人才，开创体育学术研究的方法论传统'
    ],
    quote:'体育学作为独立学科，必须建立自己的理论体系与研究范式。',
    tags:['体育理论','教材建设','学科独立','体育本质'],
    field:'体育理论·学科建设'
  },
  {
    id:'f11', tier:2, era:'founding',
    name:'蔡龙云', pinyin:'Cai Longyun', years:'1928—2015',
    inst:'上海体育学院', role:'著名武术家、武术教育家 · 中国武术学科建设代表人物',
    avatar:'龙', avatarBg:'linear-gradient(135deg,#10213F,#0A1B31)',
    bar:'linear-gradient(90deg,#1E3550,#0A1B31)',
    contribs:[
      '少年成名，曾以中国武术迎战外国拳手，被誉为“神拳大龙”',
      '长期在上海体育学院从事武术教学、训练与研究，推动传统武术进入现代体育教育体系',
      '编著《武术运动基本训练》等著作，参与武术教材、竞赛与裁判体系建设'
    ],
    quote:'中国武术既是民族文化的瑰宝，也应当以现代科学方法加以研究和传承。',
    tags:['武术学科','上海体育学院','神拳大龙','武术教材'],
    field:'民族传统体育·武术'
  },

  /* ─────────────── 学科建设期 1978—2000 ─────────────── */
  {
    id:'f12', tier:1, era:'develop',
    name:'田麦久', pinyin:'Tian Maijiu', years:'1940—',
    inst:'北京体育大学', role:'运动训练学重要奠基人 · 项群训练理论创立者',
    avatar:'田', avatarBg:'linear-gradient(135deg,#1E3550,#0A1B31)',
    bar:'linear-gradient(90deg,#3D5A80,#0A1B31,#1E3550)',
    contribs:[
      '提出并发展“项群训练理论”，为竞技运动项目分类训练提供中国原创理论框架',
      '长期主编、参编《运动训练学》等教材与专著，推动运动训练学课程体系成熟',
      '任北京体育大学教授、博士生导师、原副校长，培养多批运动训练学研究人才'
    ],
    quote:'运动训练理论要从实践中来，再回到训练实践中接受检验。',
    tags:['项群训练','运动训练学','北京体育大学','竞技体育'],
    field:'运动训练学·竞技体育'
  },
  {
    id:'f13', tier:2, era:'develop',
    name:'周西宽', pinyin:'Zhou Xikuan', years:'1930—2018',
    inst:'成都体育学院', role:'体育学理论大家 · 中国体育史学科奠基人',
    avatar:'宽', avatarBg:'linear-gradient(135deg,#5E2028,#7E2C3A)',
    bar:'linear-gradient(90deg,#A23B4E,#7E2C3A)',
    contribs:[
      '主持编写权威《体育史》教材，系统梳理中外体育数千年历史演进脉络',
      '提出体育学的人文科学属性理论，拓展体育学研究的人文视野与方法论',
      '长期执教成都体育学院，建立西南地区最重要的体育史学与理论研究基地'
    ],
    quote:'体育史不仅是竞技成绩的记录，更是人类文明与身体文化的历史叙事。',
    tags:['体育史学','成体院','体育理论','人文体育'],
    field:'体育史学·体育理论'
  },
  {
    id:'f14', tier:2, era:'develop',
    name:'熊斗寅', pinyin:'Xiong Douyin', years:'1932—2018',
    inst:'国家体育总局体育科学研究所', role:'中国体育社会学 · 比较体育学双学科奠基人',
    avatar:'寅', avatarBg:'linear-gradient(135deg,#1F3D33,#24473C)',
    bar:'linear-gradient(90deg,#3F6B54,#24473C)',
    contribs:[
      '引进并建立比较体育学研究范式，系统比较世界主要国家体育制度与发展模式',
      '开创中国体育社会学研究领域，将社会学理论方法系统引入体育研究',
      '主持翻译引进大量西方体育学著作，极大推动中国体育学国际化视野的形成'
    ],
    quote:'了解世界体育，是为了更好地发展中国体育；比较研究，是通向体育现代化的桥梁。',
    tags:['体育社会学','比较体育','体科所','体育国际化'],
    field:'体育社会学·比较体育'
  },
  {
    id:'f15', tier:2, era:'develop',
    name:'林笑峰', pinyin:'Lin Xiaofeng', years:'1927—',
    inst:'东北师范大学', role:'体育哲学奠基人 · "健身育人"理论创始人',
    avatar:'峰', avatarBg:'linear-gradient(135deg,#0A1B31,#0A1B31)',
    bar:'linear-gradient(90deg,#3D5A80,#0A1B31)',
    contribs:[
      '系统构建中国体育哲学理论体系，将哲学思辨方法引入体育学研究',
      '提出"体质教育"理论，旗帜鲜明地批判过度竞技化倾向，强调健身本质',
      '长期主持东北师大体育学科建设，开创东北地区体育哲学与理论研究传统'
    ],
    quote:'体育的最高价值在于培育人的生命活力与完整人格，而非奖牌与荣誉。',
    tags:['体育哲学','健身教育','东北师大','体育价值论'],
    field:'体育哲学·体育理论'
  },
  {
    id:'f16', tier:2, era:'develop',
    name:'汪贻荪', pinyin:'Wang Yisun', years:'1909—1999',
    inst:'国家体育总局运动医学研究所', role:'中国运动医学奠基人 · 运动医学学科创始人',
    avatar:'荪', avatarBg:'linear-gradient(135deg,#26443F,#2F5D4A)',
    bar:'linear-gradient(90deg,#3F6B54,#2F5D4A)',
    contribs:[
      '创立中国运动医学学科体系，主持建立国家体委运动医学研究所',
      '主编中国第一部《运动医学》专著，奠定运动医学学科教学研究基础',
      '开创中国运动损伤防治与运动康复研究，为竞技体育医学保障体系奠基'
    ],
    quote:'运动医学的使命，是用医学科学保护运动员的健康，延长竞技生命。',
    tags:['运动医学','运动康复','体科所','医学保障'],
    field:'运动医学·运动康复'
  },
  {
    id:'f17', tier:2, era:'develop',
    name:'徐本力', pinyin:'Xu Benli', years:'1939—2020',
    inst:'山东体育学院', role:'运动选材学奠基人 · 竞技体育理论重要建设者',
    avatar:'力', avatarBg:'linear-gradient(135deg,#5E4630,#7A5A2A)',
    bar:'linear-gradient(90deg,#A66030,#7A5A2A)',
    contribs:[
      '创立运动选材学，系统研究遗传、形态、机能与运动才能的科学关系',
      '主编《运动选材学》专著，使竞技体育人才选拔从经验走向科学化',
      '推动山东成为全国重要的竞技体育科研基地，培养大批训练学科研人才'
    ],
    quote:'科学选材是竞技体育可持续发展的第一环，选对人才事半功倍。',
    tags:['运动选材','竞技体育','山东体育学院','科学训练'],
    field:'运动训练学·运动选材'
  },
  {
    id:'f18', tier:3, era:'develop',
    name:'孙民治', pinyin:'Sun Minzhi', years:'1938—',
    inst:'南京体育学院', role:'球类运动教学训练理论奠基人',
    avatar:'治', avatarBg:'linear-gradient(135deg,#0A1B31,#1E3550)',
    bar:'linear-gradient(90deg,#3D5A80,#1E3550)',
    contribs:[
      '系统构建球类运动教学训练理论体系，主编系列球类运动教材',
      '提出"战术意识"理论，深刻影响中国篮球、足球等集体项目教学训练',
      '长期主持南京体育学院球类专项教学改革，培养数代球类运动教育人才'
    ],
    quote:'球类运动的教学核心是战术思维的培养，技术服务于战术，战术服务于比赛。',
    tags:['球类运动','教学训练','南京体育学院','战术理论'],
    field:'体育教育·运动训练'
  },
  {
    id:'f19', tier:3, era:'develop',
    name:'曹湘君', pinyin:'Cao Xiangjun', years:'1935—',
    inst:'北京体育大学', role:'体育统计学与测量学奠基人',
    avatar:'君', avatarBg:'linear-gradient(135deg,#10213F,#10213F)',
    bar:'linear-gradient(90deg,#1E3550,#10213F)',
    contribs:[
      '将数理统计学系统引入体育科学研究，奠定体育学定量研究方法论基础',
      '主编《体育测量与评价》教材，创立中国体育测量学学科体系',
      '推动体育科研从定性描述走向定量分析，极大提升中国体育学研究科学化水平'
    ],
    quote:'没有科学的测量，就没有科学的体育——数据是体育科学的语言。',
    tags:['体育测量','体育统计','北体大','定量研究'],
    field:'体育测量·体育统计'
  },
  {
    id:'f20', tier:3, era:'develop',
    name:'过家兴', pinyin:'Guo Jiaxing', years:'1927—1998',
    inst:'北京体育大学', role:'体育教学论奠基人 · 学校体育理论建设者',
    avatar:'兴', avatarBg:'linear-gradient(135deg,#1F3D33,#2F5D4A)',
    bar:'linear-gradient(90deg,#3F6B54,#2F5D4A)',
    contribs:[
      '系统构建体育教学论学科体系，主编《体育教学论》奠基性教材',
      '提出体育教学目标分类理论，将教学论原理与体育学科特点深度融合',
      '开创中国体育教学研究的科学化路径，培养大批学校体育研究领军人才'
    ],
    quote:'体育教学是科学与艺术的统一，教师既是科学家也是教育艺术家。',
    tags:['体育教学论','学校体育','北体大','教学改革'],
    field:'体育教学·学校体育'
  },
  {
    id:'f21', tier:3, era:'develop',
    name:'吴志超', pinyin:'Wu Zhichao', years:'1935—2012',
    inst:'北京体育大学', role:'现代体育教学理论建设者 · 体育课程论先驱',
    avatar:'超', avatarBg:'linear-gradient(135deg,#10213F,#0A1B31)',
    bar:'linear-gradient(90deg,#1E3550,#0A1B31)',
    contribs:[
      '系统引进并本土化西方现代体育教学理论，推动中国体育教学观念现代化转型',
      '主持编写《现代体育教学》系列著作，开创中国体育课程理论研究新方向',
      '在体育教学技能、教学方法分类等领域建立规范体系，影响全国体育师范教育'
    ],
    quote:'现代体育教学必须回答"教什么、怎么教、教得怎样"三个根本问题。',
    tags:['体育课程论','现代教学','体育师范','课程改革'],
    field:'体育教学·体育课程'
  },
  {
    id:'f22', tier:2, era:'develop',
    name:'卢元镇', pinyin:'Lu Yuanzhen', years:'1942—',
    inst:'华南师范大学', role:'中国体育社会学集大成者 · 体育文化学开创者',
    avatar:'镇', avatarBg:'linear-gradient(135deg,#26443F,#24473C)',
    bar:'linear-gradient(90deg,#3F6B54,#24473C)',
    contribs:[
      '系统建立中国体育社会学理论体系，主编多部权威体育社会学著作与教材',
      '开创体育文化学研究方向，深度阐释体育在中国社会文化变迁中的地位与功能',
      '长期主持华南师大体育学科建设，培养华南地区最重要的体育人文社科学术梯队'
    ],
    quote:'体育是社会的镜子，折射着一个时代的文化价值取向与权力结构。',
    tags:['体育社会学','体育文化','华南师大','体育人文'],
    field:'体育社会学·体育文化'
  }

  ,
  {
    id:'f23', tier:2, era:'founding',
    name:'曲绵域', pinyin:'Qu Mianyu', years:'1925—2018',
    inst:'北京大学医学部', role:'新中国运动医学专业奠基人 · 北京大学运动医学研究所创建者',
    avatar:'曲', avatarBg:'linear-gradient(135deg,#5E3826,#A66030)',
    bar:'linear-gradient(90deg,#A66030,#A66030)',
    contribs:[
      '1955年主持建立北京医学院医疗体育相关教学与进修体系，培养早期运动医学师资',
      '1959年创建北京医学院运动医学研究所，形成我国最早的运动医学研究机构之一',
      '长期从事运动创伤、骨科与康复研究，主编《实用运动医学》等重要著作'
    ],
    quote:'运动医学必须同时面向竞技训练、伤病防治与大众健康。',
    tags:['运动医学','北京大学','运动创伤','运动康复'],
    field:'运动医学·运动创伤',
    sourceUrl:'https://www.bjmu.edu.cn/xbgk/lrld/yczr/b45d1f22b82e4e3480bbbd50d41fe1e8.htm'
  },
  {
    id:'f24', tier:2, era:'founding',
    name:'郑怀贤', pinyin:'Zheng Huaixian', years:'1897—1981',
    inst:'成都体育学院', role:'武医宗师 · 体育医院与运动创伤学科开拓者',
    avatar:'郑', avatarBg:'linear-gradient(135deg,#1F3D33,#2F5D4A)',
    bar:'linear-gradient(90deg,#3F6B54,#2F5D4A)',
    contribs:[
      '创办我国首家体育医院成都体育学院附属体育医院，推动体育院校医学化办学',
      '融合武术、中医骨伤与运动创伤实践，形成郑氏骨科与武医结合特色',
      '长期建设成都体育学院武术、运动医学与中医骨伤传统，影响体医融合人才培养'
    ],
    quote:'武与医相通，强身与疗伤同归于人。',
    tags:['武医融合','成都体育学院','郑氏骨科','运动创伤'],
    field:'运动医学·民族传统体育',
    sourceUrl:'https://cbgc.scol.com.cn/news/111085?appinstall=0'
  },
  {
    id:'f25', tier:2, era:'develop',
    name:'许豪文', pinyin:'Xu Haowen', years:'1935—2004',
    inst:'华东师范大学', role:'中国运动生物化学奠基人',
    avatar:'豪', avatarBg:'linear-gradient(135deg,#1E3550,#3D5A80)',
    bar:'linear-gradient(90deg,#3D5A80,#3D5A80)',
    contribs:[
      '率先将运动生物化学与运动医学理论用于运动员训练和比赛监控',
      '推动华东师范大学建立运动生物化学硕士点和博士点，培养核心学术队伍',
      '出版《运动生物化学概论》等著作，奠定运动人体科学重要分支'
    ],
    quote:'训练负荷的科学判断，离不开机体代谢过程的证据。',
    tags:['运动生物化学','华东师大','运动人体科学','训练监控'],
    field:'运动人体科学·运动生物化学',
    sourceUrl:'https://academic.oup.com/proteincell/article/12/10/747/6746903'
  },
  {
    id:'f26', tier:2, era:'develop',
    name:'马启伟', pinyin:'Ma Qiwei', years:'1919—2003',
    inst:'北京体育大学', role:'运动心理学与排球理论重要奠基人',
    avatar:'启', avatarBg:'linear-gradient(135deg,#10213F,#1E3550)',
    bar:'linear-gradient(90deg,#1E3550,#1E3550)',
    contribs:[
      '参与奠基中国体育运动心理学专业组织，推动运动心理学贴近训练实践',
      '主持编写《体育心理学》《体育运动心理学》等教材，影响运动心理学教学体系',
      '曾任北京体育学院院长、中国女排首任主教练，并长期培养体育学博士人才'
    ],
    quote:'运动心理学必须在赛场实践中检验自身的解释力。',
    tags:['运动心理学','北京体育大学','排球理论','体育心理'],
    field:'运动心理学·体育教育训练',
    sourceUrl:'https://www.bsu.edu.cn/btrw/e9e172d08f1045ce865f32001c096abd.htm'
  },
  {
    id:'f27', tier:3, era:'pioneer',
    name:'江良规', pinyin:'Jiang Lianggui', years:'1914—1967',
    inst:'中央大学 / 台湾师范学院', role:'中国第一位体育博士 · 体育行政与台湾体育教育奠基者',
    avatar:'江', avatarBg:'linear-gradient(135deg,#0A1B31,#1E3550)',
    bar:'linear-gradient(90deg,#3D5A80,#1E3550)',
    contribs:[
      '1939年获德国莱比锡大学博士学位，被称为中国第一位体育博士',
      '编授《体育行政》等文本，推动中文体育行政与体育管理理论表达',
      '赴台后任台湾师范学院教授与体育系主任，对台湾现代体育教育影响深远'
    ],
    quote:'体育行政的目的，在于合理规划并教育体育人才。',
    tags:['体育行政','体育博士','台湾体育教育','奥运先驱'],
    field:'体育行政·体育教育',
    sourceUrl:'https://tcmb.culture.tw/zh-tw/detail?id=147256&indexCode=Culture_Object'
  }
];

/* ── 状态 ── */
var fdrActiveEra = 'all';
var fdrInitialized = false;

/* ── 主渲染函数 ── */
function renderFounders() {
  if (typeof FOUNDERS === 'undefined' || !FOUNDERS) return;
  if (fdrInitialized) { fdrRender(); return; }
  fdrInitialized = true;
  fdrRender();
}

function fdrFilter() {
  fdrRender();
}

function fdrJumpTo(id) {
  var el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior:'smooth', block:'start' });
}

function fdrChipClick(el) {
  if (!el) return;
  document.querySelectorAll('.fdr-chip').forEach(function(b){ b.classList.remove('on'); b.setAttribute('aria-pressed','false'); });
  el.classList.add('on'); el.setAttribute('aria-pressed','true');
  fdrActiveEra = el.dataset.era || 'all';
  fdrRender();
}

function fdrGetFiltered() {
  if (typeof FOUNDERS === 'undefined' || !FOUNDERS || !FOUNDERS.length) return [];
  var q = ((document.getElementById('fdrSearch') || {}).value || '').toLowerCase();
  return FOUNDERS.filter(function(f) {
    var matchEra = fdrActiveEra === 'all' ||
      f.era === fdrActiveEra ||
      (fdrActiveEra === 'tier1' && f.tier === 1);
    var matchQ = !q || f.name.includes(q) || f.pinyin.toLowerCase().includes(q) ||
      f.inst.includes(q) || f.role.includes(q) || f.field.includes(q) ||
      f.tags.some(function(t){ return t.includes(q); }) ||
      f.contribs.some(function(c){ return c.includes(q); });
    return matchEra && matchQ;
  });
}

var FDR_ERAS = [
  { key:'pioneer',  label:'先驱开创期', sub:'1880s — 1949', note:'现代体育教育肇始 · 奥运梦想点燃',
    badgeCls:'fdr-t1', color:'rgba(184,151,90,.22)', lineColor:'rgba(184,151,90,.3)' },
  { key:'founding', label:'建国奠基期', sub:'1949 — 1978', note:'新中国体育制度构建 · 举国体制确立',
    badgeCls:'fdr-t2', color:'rgba(30,53,80,.18)', lineColor:'rgba(30,53,80,.25)' },
  { key:'develop',  label:'学科建设期', sub:'1978 — 2000', note:'各学科分支体系建立 · 体育学术全面勃兴',
    badgeCls:'fdr-t3', color:'rgba(61,90,128,.18)', lineColor:'rgba(61,90,128,.25)' }
];

var FDR_TIER_LABELS = ['', '宗师级', '奠基人', '建设者', '开拓者'];

function fdrRender() {
  var list = fdrGetFiltered();
  var wrap = document.getElementById('fdrList');
  if (!wrap) return;

  if (!list.length) {
    wrap.innerHTML = '<div style="text-align:center;padding:80px 24px;color:rgba(245,234,208,.3);">' +
      '<div style="font-size:2.5rem;margin-bottom:12px;opacity:.5;">🏛️</div>' +
      '<div style="font-size:.9rem;">未找到匹配的先驱人物，请调整搜索条件</div></div>';
    return;
  }

  // 按时代分组（或不分组直接显示）
  var eraKeys = fdrActiveEra === 'all' || fdrActiveEra === 'tier1'
    ? ['pioneer','founding','develop']
    : [fdrActiveEra];

  var html = '';
  eraKeys.forEach(function(eraKey) {
    var era = FDR_ERAS.find(function(e){ return e.key === eraKey; });
    if (!era) return;
    var items = list.filter(function(f){ return f.era === eraKey; });
    if (!items.length) return;
    // tier1 first
    items.sort(function(a,b){ return a.tier - b.tier || FOUNDERS.indexOf(a) - FOUNDERS.indexOf(b); });

    html += '<div class="fdr-era-hd">' +
      '<div class="fdr-era-badge ' + era.badgeCls + '" style="border-color:' + era.lineColor + '">' +
        '<span style="font-size:.9rem">' + (eraKey==='pioneer'?'🏛️':eraKey==='founding'?'🏗️':'📐') + '</span>' +
        era.label + ' · ' + era.sub +
      '</div>' +
      '<div class="fdr-era-line" style="background:linear-gradient(90deg,' + era.lineColor + ',transparent)"></div>' +
      '<span class="fdr-era-cnt">' + items.length + ' 位先驱</span>' +
      '<span style="font-size:.65rem;color:rgba(100,109,126,.35);margin-left:6px;font-family:\'DM Mono\',monospace;">' + era.note + '</span>' +
    '</div>' +
    '<div class="fdr-grid">' +
    items.map(function(f){ return fdrCard(f); }).join('') +
    '</div>';
  });

  wrap.innerHTML = html || '<div style="text-align:center;padding:60px;color:rgba(245,234,208,.3);">暂无数据</div>';
}

function fdrCard(f) {
  var tierLabel = FDR_TIER_LABELS[f.tier] || '';
  var tierCls = 'fdr-t' + f.tier;
  return '<div class="fdr-card" data-tier="' + f.tier + '">' +
    '<div class="fdr-card-bar" style="background:' + f.bar + '"></div>' +
    '<div class="fdr-card-inner">' +
      '<div class="fdr-card-top">' +
        '<div class="fdr-avatar" style="background:' + f.avatarBg + '">' + f.avatar + '</div>' +
        '<div class="fdr-card-info">' +
          '<div class="fdr-name">' + f.name + '</div>' +
          '<div class="fdr-pinyin">' + f.pinyin + '</div>' +
          '<div class="fdr-years">⏳ ' + f.years + '</div>' +
          '<span class="fdr-tier-badge ' + tierCls + '">' + tierLabel + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="fdr-inst">🏛️ ' + f.inst + '</div>' +
      '<div class="fdr-role">' + f.role + '</div>' +
      '<ul class="fdr-contrib-list">' +
        f.contribs.map(function(c){ return '<li class="fdr-contrib-item">' + c + '</li>'; }).join('') +
      '</ul>' +
      (f.quote ? '<blockquote class="fdr-quote">' + f.quote + '</blockquote>' : '') +
    '</div>' +
    '<div class="fdr-tags">' +
      f.tags.map(function(t){ return '<span class="fdr-tag">' + t + '</span>'; }).join('') +
    '</div>' +
  '</div>';
}

/* ── getInstUrl: 返回院校官网链接 ── */
/* 学者官方链接的真实类型（字段 ut）：p 本人主页 / l 师资名单页 / d 院系官网 / u 单位官网 / r 含本人姓名的公开资料（论文、公示、新闻）；未标注的按本人主页显示 */
function scholarLinkLabel(s){
  return {l:'师资名单页',d:'院系官网',u:'单位官网',r:'公开资料'}[s&&s.ut]||'个人主页';
}
window.scholarLinkLabel=scholarLinkLabel;
/* 学者风采卡片：只有指向具体条目的地址才称“个人主页” */
function cjIsPersonal(u){return /\/(info\/\d+\/|page\.htm)|\/page\.htm|ds_id=|index\.htm$/.test(u||'')&&!/\/szdw\//.test(u);}
function getInstUrl(name,s){
  if(s&&/^https?:/.test(s.iu))return s.iu;
  if(typeof UNIV_CATALOG!=='undefined'){
    var u=UNIV_CATALOG.find(function(x){return x.n===name;});
    if(u&&u.iu)return u.iu;
    if(u&&u.url)return u.url;
  }
  if(typeof S!=='undefined'&&name){
    var found=S.find(function(x){return x.institution===name&&/^https?:/.test(x.iu);});
    if(found)return found.iu;
  }
  return '#';
}
window.getInstUrl=getInstUrl;
/* ── getInstDept: 返回院校体育学院/体育部链接（仅非体育专业院校） ── */
function getInstDept(name){
  if(typeof UNIV_CATALOG==='undefined')return null;
  var u=UNIV_CATALOG.find(function(x){return x.n===name;});
  if(!u||!u.url||!u.dept)return null;
  if(u.dept==='全校'||u.grp==='spt')return null;        /* 体育专业院校无需单列 */
  if(u.iu&&u.url&&u.url.replace(/\/$/,'')===u.iu.replace(/\/$/,''))return null; /* 与主站相同则跳过 */
  return {url:u.url,dept:u.dept};
}
window.getInstDept=getInstDept;
/* ── getInstRank: 院校卡片排序权重（越小越靠前）── */
/* 权威排名表：综合类(北大第一) + 师范类(软科师范榜)，头部名校精确排序 */
var _AUTH_RANK={
  /* 综合类（北京大学第一，清华第二，按权威综合排名） */
  '北京大学':1,'清华大学':2,'浙江大学':3,'上海交通大学':4,'复旦大学':5,'南京大学':6,
  '中国科学技术大学':7,'华中科技大学':8,'武汉大学':9,'西安交通大学':10,'四川大学':11,
  '中山大学':12,'哈尔滨工业大学':13,'同济大学':14,'北京航空航天大学':15,'中国人民大学':16,
  '南开大学':17,'山东大学':18,'东南大学':19,'天津大学':20,'厦门大学':21,'北京理工大学':22,
  '华南理工大学':23,'中南大学':24,'吉林大学':25,'大连理工大学':26,'湖南大学':27,'重庆大学':28,
  '电子科技大学':29,'兰州大学':30,'东北大学':31,'西北工业大学':32,'中国农业大学':33,
  '北京科技大学':34,'南方科技大学':35,'郑州大学':36,'苏州大学':37,'南京理工大学':38,
  '南京航空航天大学':39,'西安电子科技大学':40,
  /* 师范类（软科师范榜：北师大、华东师大、华中师大…） */
  '北京师范大学':1,'华东师范大学':2,'华中师范大学':3,'东北师范大学':4,'南京师范大学':5,
  '华南师范大学':6,'陕西师范大学':7,'湖南师范大学':8,'首都师范大学':9,'福建师范大学':10,
  '浙江师范大学':11,'山东师范大学':12,'天津师范大学':13,'上海师范大学':14,'江苏师范大学':15,
  '河南师范大学':16,'安徽师范大学':17,'西北师范大学':18,'河北师范大学':19,'四川师范大学':20,
  '广西师范大学':21,'云南师范大学':22,'重庆师范大学':23,'江西师范大学':24,'辽宁师范大学':25,
  '杭州师范大学':26,'曲阜师范大学':27,'内蒙古师范大学':28,'新疆师范大学':29,'贵州师范大学':30,
  '海南师范大学':31,'沈阳师范大学':32,'长春师范大学':33,'广东第二师范学院':34
};
var _INST_RANK_MAP=null;
function getInstRank(name){
  try{
    var A;try{A=(typeof _AUTH_RANK!=='undefined')?_AUTH_RANK:null;}catch(e){A=null;}
    if(A&&A[name]!==undefined) return A[name];                    /* 权威榜：1..40 */
    if(!_INST_RANK_MAP){
      _INST_RANK_MAP={};
      var UC;try{UC=(typeof UNIV_CATALOG!=='undefined')?UNIV_CATALOG:null;}catch(e){UC=null;}
      if(UC){
        UC.forEach(function(u){
          /* 只取 main 组排名（综合总榜），避免 law/fin/lan/eth 等子分组各自从1编号造成撞车 */
          if(u.grp==='main'&&u.n&&typeof u.rk==='number'&&(_INST_RANK_MAP[u.n]===undefined||u.rk<_INST_RANK_MAP[u.n])){
            _INST_RANK_MAP[u.n]=u.rk;
          }
        });
      }
    }
    if(_INST_RANK_MAP[name]!==undefined) return 1000+_INST_RANK_MAP[name]; /* 总榜：1001+ */
    return 99999;                                                 /* 其余：按学者数兜底 */
  }catch(e){return 99999;}
}
window.getInstRank=getInstRank;

/* ── 导航下拉按钮初始展开态（aria-expanded） ── */
(function initNdToggles(){
  function init(){
    document.querySelectorAll('.ndd-p').forEach(function(panel){
      var trigger=panel.previousElementSibling;
      if(trigger&&trigger.classList.contains('ndd-t')){
        if(!trigger.getAttribute('aria-expanded'))trigger.setAttribute('aria-expanded','false');
        trigger.setAttribute('aria-controls',panel.id);
      }
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
