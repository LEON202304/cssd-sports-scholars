const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(process.env.ACADEMIC_FEED_HTML || path.join(root, 'index.html'), 'utf8');
const js = html.match(/src="(academic-feed\.[a-f0-9]+\.js)"/)[1];
const css = html.match(/href="(academic-feed\.[a-f0-9]+\.css)"/)[1];
const crypto = require('node:crypto');
for (const file of [js, css]) {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
  assert(file.includes(hash), 'Asset fingerprint matches content');
}
const feed = require(path.join(root, js));
assert(!/src="home-(?:news|xuejie|daily)[^"]*\.js"/.test(html), 'Retired previews are not loaded');
assert(html.includes('id="vw-academicnews"'), 'Existing route remains available');
const fixture = [{kind: 'papers', data: {items: [
  {title: '体育科研论文测试标题', link: 'https://example.org/a?utm_source=x', date: '2026-10-20'},
  {title: '体育科研论文测试标题', link: 'https://mirror.example.org/a', date: '2026-10-20'},
  {title: '恶意链接测试消息标题', link: 'javascript:alert(1)'},
  {title: '测试无日期体育科研论文', link: 'https://example.org/undated'}
]}}, {kind: 'daily', data: {items: [
  {title: '同一链接重复来源标题', link: 'http://example.org/a', date: '2026-10-20'},
  {title: '体育科研项目申报通知 本网讯 正文误入标题', link: 'https://example.org/p', date: '2026-10-21'},
  {title: '体育学术会议征文通知 时间：-20日 地点：北京', link: 'https://example.org/c', date: '2026-10-22'},
  {title: '关于公示某教师赴香港参加会议相关情况的通知', link: 'https://example.org/trip', date: '2026-10-23'}
]}}];
const rows = feed.normalize(fixture);
assert.equal(rows.length, 5, 'URL and title duplicates and unsafe links removed');
assert.equal(feed.filter(rows, {cat: 'policy', q: '申报'}).length, 1);
assert.equal(feed.filter(rows, {cat: 'conference', from: '2026-10-22', to: '2026-10-22'}).length, 1);
assert.equal(feed.filter(rows, {cat: 'all', q: '不存在'}).length, 0);
assert.equal(feed.filter(rows, {cat: 'all', from: '2026-10-01'}).length, 4, 'Date filter excludes undated records');
assert.equal(rows.find(r => r.url.endsWith('/trip')).category, 'community', 'Travel notices are not calls for papers');
assert(rows.every(r => !/本网讯|时间：-/.test(r.title)));
const autoSources = [['news-snapshot.json','papers'],['xuejie-snapshot.json','circle'],['daily-dynamics.json','daily']].map(([file,kind])=>({kind,data:JSON.parse(fs.readFileSync(path.join(root,file),'utf8'))}));
const curated = {kind:'curated', data:JSON.parse(fs.readFileSync(path.join(root,'curated-dynamics.json'),'utf8'))};
const actual = feed.normalize([curated].concat(autoSources));
assert(actual.length > 0);
assert(actual.every(r => ['research','policy','community','conference'].includes(r.category)));
assert.equal(feed.homeLimit, 8, 'Homepage shows eight rows');
const seminarTitle = '体育标准化发展研讨会将于11月27日至29日在成都举行，报名截止11月24日';
const standardsTitle = '学会与中国通信标准化协会联合立项运动健康数据三项团体标准';
const officialTitle = '中国体育科学学会标准化工作委员会关于举办2026年体育标准化发展研讨会的通知';
const autoOnly = feed.normalize(autoSources);
assert(autoOnly.length > 0, 'Automatic snapshots still normalize');
const rewriteRace = feed.normalize([
  {kind:'curated', data:{items:[{title:seminarTitle, link:'https://www.csss.cn/a2423.html', date:'2026-11-09', summary:'人工改写稿', org:'中国体育科学学会'}]}},
  {kind:'daily', data:{items:[{title:officialTitle, link:'https://www.csss.cn/a2423.html', date:'2026-11-09'}]}}
]);
assert.equal(rewriteRace.length, 1, 'Curated rewrite wins a same-link collision');
assert.equal(rewriteRace[0].title, seminarTitle);
assert.equal(rewriteRace[0].summary, '人工改写稿');
const byLink = (url) => curated.data.items.find(i => i.link === url);
const seminar = actual.filter(r => r.url === 'https://www.csss.cn/a2423.html');
assert.equal(seminar.length, 1, 'Merged feed keeps a single a2423');
assert.equal(seminar[0].title, seminarTitle);
assert.equal(seminar[0].date, '2026-11-09');
assert.equal(seminar[0].summary, byLink('https://www.csss.cn/a2423.html').summary);
assert.equal(seminar[0].cover, 'assets/curated/01-standards-seminar-cover.png');
assert.equal(seminar[0].category, 'community', 'Title matches 在…举行, so category() stays on community');
assert.equal(actual.filter(r => r.title === officialTitle).length, 0, 'Rewritten seminar replaces the scraped title');
const standards = actual.filter(r => r.url === 'https://www.csss.cn/a2424.html');
assert.equal(standards.length, 1);
assert.equal(standards[0].title, standardsTitle);
assert.equal(standards[0].date, '2026-11-09');
assert.equal(standards[0].summary, byLink('https://www.csss.cn/a2424.html').summary);
assert.equal(standards[0].cover, 'assets/curated/02-health-data-standards-cover.png');
assert.equal(standards[0].category, 'policy', '立项 maps to policy');
assert.match(standards[0].summary, /联合立项公告/);
assert.match(standards[0].summary, /尚未发布或实施/);
assert.equal(/已经发布|已经实施|正式发布|现已实施|标准已发布|标准已实施/.test(standards[0].title + standards[0].summary), false);
const chengguoUrl = 'https://www.nopss.gov.cn/n1/2026/1118/c431033-40836449.html';
const consortiumUrl = 'https://www.csss.cn/a2430.html';
const forumUrl = 'https://www.bsu.edu.cn/xyyw/c649e4c1511842c08341a16b9527a6d4.htm';
const marathonUrl = 'https://www.sport.gov.cn/n20001280/n20067662/n20067613/c30263557/content.html';
const climbingUrl = 'https://www.csss.cn/a2447.html';
const sociologyUrl = 'http://www.csss.cn/a2446.html';
const rouliqiuUrl = 'https://www.csss.cn/a2444.html';
const pickleballUrl = 'https://www.sdpei.edu.cn/2026/1223/c469a103098/page.htm';
assert.equal(curated.data.generatedAt, '2026-12-25');
assert.deepEqual(curated.data.items.map(i => i.link), [marathonUrl, climbingUrl, sociologyUrl, rouliqiuUrl, pickleballUrl, forumUrl, chengguoUrl, consortiumUrl, 'https://www.csss.cn/a2423.html', 'https://www.csss.cn/a2424.html'], 'Newest curated items stay ahead of the Nov 10 briefs');
const chengguo = actual.filter(r => r.url === chengguoUrl);
const consortium = actual.filter(r => r.url === consortiumUrl);
const forum = actual.filter(r => r.url === forumUrl);
assert.equal(chengguo.length, 1);
assert.equal(consortium.length, 1);
assert.equal(forum.length, 1);
assert.equal(chengguo[0].title, '杨桦《新时代中国特色体育学基本理论问题研究》列入2026年度《国家哲学社会科学成果文库》拟入选公示名单');
assert.equal(chengguo[0].date, '2026-11-18');
assert.equal(chengguo[0].summary, byLink(chengguoUrl).summary);
assert.equal(chengguo[0].cover, 'assets/curated/2026-11-19-01-chengguo.png');
assert.match(chengguo[0].summary, /拟入选公示/);
assert.match(chengguo[0].summary, /不是正式入选、出版或颁奖结果/);
assert.equal(consortium[0].title, '中国体育科学学会公示运动健康技术创新联合体第一批104家拟纳入成员单位');
assert.equal(consortium[0].date, '2026-11-18');
assert.equal(consortium[0].summary, byLink(consortiumUrl).summary);
assert.equal(consortium[0].cover, 'assets/curated/2026-11-19-02-lianheti.png');
assert.match(consortium[0].summary, /拟纳入/);
assert.match(consortium[0].summary, /不是联合体已经正式成立/);
assert.equal(/体育标准基础信息元数据|运动康复服务 第1部分：通用规范|慢病运动干预中心运动风险防控指南|资产价值评估技术要求/.test(consortium[0].title + consortium[0].summary), false);
assert.notEqual(consortium[0].url, standards[0].url);
assert.equal(forum[0].title, '第三届国际体育组织治理与发展论坛暨第六届全球体育治理改革与创新论坛在北京体育大学举行');
assert.equal(forum[0].date, '2026-11-19');
assert.equal(forum[0].summary, byLink(forumUrl).summary);
assert.equal(forum[0].cover, 'assets/curated/2026-11-19-03-zhili.png');
assert.match(forum[0].summary, /中国体育科学学会体育管理分会主任委员、北京体育大学副校长/);
assert.equal(forum[0].summary.includes('党委常委'), false);
assert.equal(forum[0].summary.split('\n\n').length, 2, 'Forum brief keeps its two paragraphs');
assert.equal(consortium[0].summary.split('\n\n').length, 2, 'Consortium brief keeps its two paragraphs');
const marathon = actual.filter(r => r.url === marathonUrl);
const sociology = actual.filter(r => r.url === sociologyUrl);
const pickleball = actual.filter(r => r.url === pickleballUrl);
assert.equal(marathon.length, 1, 'Marathon guide brief is kept once');
assert.equal(sociology.length, 1, 'Sociology workshop brief is kept once');
assert.equal(pickleball.length, 1, 'Pickleball textbook brief is kept once');
assert.equal(marathon[0].title, '《马拉松赛事组织导则》在京出版发布，明确赛事组织「三级责任」框架');
assert.equal(marathon[0].date, '2026-12-25');
assert.equal(marathon[0].source, '国家体育总局');
assert.equal(marathon[0].summary, byLink(marathonUrl).summary);
assert.equal(marathon[0].cover, 'assets/curated/2026-12-25-02-marathon.png');
assert.equal(marathon[0].category, 'community');
assert.equal(marathon[0].summary.split('\n\n').length, 2, 'Marathon brief keeps its two paragraphs');
assert.match(marathon[0].summary, /行业实操工具书/);
assert.match(marathon[0].summary, /三级责任/);
assert.equal(/已经实施|正式施行|国家标准/.test(marathon[0].title + marathon[0].summary), false);
assert.equal(sociology[0].title, '中国体育科学学会公布「新时代体育社会学理论体系新构建」研修班课程安排，限额80人');
assert.equal(sociology[0].date, '2026-12-24');
assert.equal(sociology[0].url, sociologyUrl, 'Sociology brief keeps the http origin URL');
assert.equal(sociology[0].source, '中国体育科学学会');
assert.equal(sociology[0].summary, byLink(sociologyUrl).summary);
assert.equal(sociology[0].cover, 'assets/curated/2026-12-25-01-sociology.png');
assert.equal(sociology[0].category, 'community');
assert.equal(sociology[0].summary.split('\n\n').length, 2, 'Sociology brief keeps its two paragraphs');
assert.match(sociology[0].summary, /杨桦作课程导学/);
assert.match(sociology[0].summary, /共12讲由11位编写组专家授课/);
assert.equal(/12位编委各讲一讲/.test(sociology[0].title + sociology[0].summary), false);
assert.equal(pickleball[0].title, '体育院校通用教材《匹克球运动》编写启动会在山东体育学院召开');
assert.equal(pickleball[0].date, '2026-12-19');
assert.equal(pickleball[0].source, '山东体育学院');
assert.equal(pickleball[0].summary, byLink(pickleballUrl).summary);
assert.equal(pickleball[0].cover, 'assets/curated/2026-12-25-03-pickleball.png');
assert.equal(pickleball[0].category, 'community');
assert.equal(pickleball[0].summary.split('\n\n').length, 2, 'Pickleball brief keeps its two paragraphs');
assert.match(pickleball[0].summary, /12月18日/);
assert.match(pickleball[0].summary, /尚未出版/);
assert.equal(/已出版|已正式进入通用教材体系/.test(pickleball[0].title + pickleball[0].summary), false);
assert.equal(actual.filter(r => r.title === '体育院校通用教材《匹克球运动》 编写启动会在山东体育学院召开…').length, 0, 'Rewritten pickleball brief replaces the scraped title');
assert.equal(feed.filter(actual, {cat:'all', q:'三级责任'}).length, 1, 'Marathon brief is searchable');
assert.equal(feed.filter(actual, {cat:'all', q:'限额80人'}).length, 1, 'Sociology brief is searchable');
assert.equal(feed.filter(actual, {cat:'all', q:'尚未出版'}).length, 1, 'Pickleball brief is searchable');
const climbing = actual.filter(r => r.url === climbingUrl);
const rouliqiu = actual.filter(r => r.url === rouliqiuUrl);
assert.equal(climbing.length, 1, 'Climbing standard brief is kept once');
assert.equal(rouliqiu.length, 1, 'Rouliqiu review brief is kept once');
assert.equal(climbing[0].title, '中国体育科学学会发布《难度攀岩和攀石运动员体能评价方法》团体标准立项公告');
assert.equal(climbing[0].date, '2026-12-25');
assert.equal(climbing[0].source, '中国体育科学学会');
assert.equal(climbing[0].summary, byLink(climbingUrl).summary);
assert.equal(climbing[0].cover, 'assets/curated/2026-12-25-04-panyan.png');
assert.equal(climbing[0].category, 'policy', '立项 maps to policy');
assert.match(climbing[0].summary, /立项公告/);
assert.match(climbing[0].summary, /尚未发布或实施/);
assert.equal(/已经发布|已经实施|正式发布|现已实施|标准已发布|标准已实施/.test(climbing[0].title + climbing[0].summary), false);
assert.equal(rouliqiu[0].title, '中国体育科学学会公告团体标准《柔力球规范动作指南》复审继续有效');
assert.equal(rouliqiu[0].date, '2026-12-22');
assert.equal(rouliqiu[0].source, '中国体育科学学会');
assert.equal(rouliqiu[0].summary, byLink(rouliqiuUrl).summary);
assert.equal(rouliqiu[0].cover, 'assets/curated/2026-12-22-01-rouliqiu.png');
assert.equal(rouliqiu[0].category, 'community');
assert.match(rouliqiu[0].summary, /继续有效/);
assert.match(rouliqiu[0].summary, /不是新标准发布/);
assert.equal(feed.filter(actual, {cat:'all', q:'难度攀岩和攀石'}).length, 1, 'Climbing brief is searchable');
assert.equal(feed.filter(actual, {cat:'all', q:'柔力球规范动作指南'}).length, 1, 'Rouliqiu brief is searchable');
for (const file of ['assets/curated/01-standards-seminar-cover.png','assets/curated/02-health-data-standards-cover.png','assets/curated/2026-11-19-01-chengguo.png','assets/curated/2026-11-19-02-lianheti.png','assets/curated/2026-11-19-03-zhili.png','assets/curated/2026-12-25-01-sociology.png','assets/curated/2026-12-25-02-marathon.png','assets/curated/2026-12-25-03-pickleball.png','assets/curated/2026-12-25-04-panyan.png','assets/curated/2026-12-22-01-rouliqiu.png']) {
  const buf = fs.readFileSync(path.join(root, file));
  assert.equal(buf.readUInt32BE(16), 1200, file + ' width');
  assert.equal(buf.readUInt32BE(20), 400, file + ' height');
}
const blocked = feed.normalize([{kind:'curated', data:{items:[{title:'封面路径安全测试标题', link:'https://example.org/cover-safe', date:'2026-10-01', cover:'https://evil.example/a.png', summary:'摘要保留'}]}}]);
assert.equal(blocked[0].cover, '');
assert.equal(blocked[0].summary, '摘要保留');
assert.equal(feed.filter(actual, {cat:'all', q:'金开国际会议中心'}).length, 1, 'Summary text is searchable');
const feedSrc = fs.readFileSync(path.join(root, js), 'utf8');
assert(feedSrc.indexOf('curated-dynamics.json') >= 0 && feedSrc.indexOf('curated-dynamics.json') < feedSrc.indexOf('xuejie-snapshot.json'), 'Curated source loads before automatic snapshots');
assert(!feedSrc.includes('af-lead'), 'Featured lead card is not rendered');
assert(!feedSrc.includes('af-home-grid'), 'Homepage is not a two-column grid');
assert(feedSrc.includes('rows.slice(0,state.limit)'), 'First row is included up to the cap');
const sorted = feed.normalize([{kind:'daily', data:{items:[
  {title:'较早的体育科研通知标题', link:'https://example.org/old', date:'2020-01-02'},
  {title:'较新的体育科研通知标题', link:'https://example.org/new', date:'2020-06-01'},
  {title:'未来的体育学术会议通知', link:'https://example.org/future', date:'2099-01-01'}
]}}]);
assert.deepEqual(sorted.map(r => r.date), ['2020-06-01','2020-01-02','2099-01-01'], 'Source dates sort descending, with future dates after current news');
console.log('PASS: fingerprints, consolidated entry, deduplication, title cleanup, safe links, categories, search, dates and source snapshots ('+actual.length+' records).');
