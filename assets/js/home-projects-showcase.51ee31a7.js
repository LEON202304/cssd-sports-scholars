
  (function(){
    function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
    function fmtDate(d){
      const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');
      if(!m) return esc(d);
      return `${+m[2]}月${+m[3]}日`;
    }
    // 阅读/点赞数：支持手工填数字或直接填「1.2万」这类文本；无值返回空串，界面不留空位
    function fmtNum(n){
      if(n==null||n==='') return '';
      if(typeof n==='string'){
        n=n.trim();
        if(!n) return '';
        if(/[万wW+]/.test(n)) return n;
        n=Number(n.replace(/[^\d.]/g,''));
      }
      if(!isFinite(n)||n<=0) return '';
      if(n>=100000) return '10万+';
      if(n>=10000) return (Math.round(n/1000)/10).toString().replace(/\.0$/,'')+'万';
      return String(Math.round(n));
    }
    function statHtml(a){
      const r=fmtNum(a.read), l=fmtNum(a.like);
      if(!r&&!l) return '';
      const t=[r?r+'阅读':'', l?l+'赞':''].filter(Boolean).join(' · ');
      return `<span class="wx-stat">${esc(t)}</span>`;
    }
    // 封面图：真实像素宽高取自 wechat-articles.json 的 coverW/coverH（由 scripts/backfill-wechat-cover-size.mjs 回填）。
    // 头条是板块首图、可能处于或接近首屏（潜在 LCP 候选），用 eager；中卡与小条位于其后，懒加载；全部异步解码。
    function coverImg(a, eager){
      if(!a.cover) return '';
      const dims=(a.coverW&&a.coverH)?` width="${a.coverW}" height="${a.coverH}"`:'';
      const alt=esc(a.title)+'封面图';
      // 同目录派生 AVIF / WebP 候选，浏览器按支持度从 <source> 选择，JPG 保留为兜底 <img>。
      const base=a.cover.replace(/\.jpe?g$/i,'');
      const avif=esc(base+'.avif'), webp=esc(base+'.webp');
      return `<picture><source type="image/avif" srcset="${avif}"><source type="image/webp" srcset="${webp}"><img src="${esc(a.cover)}" alt="${alt}"${dims} loading="${eager?'eager':'lazy'}" decoding="async"></picture>`;
    }

    function build(data){
      const all=data.articles||[];
      const feat=all.filter(a=>a.featured).sort((x,y)=>String(y.date).localeCompare(String(x.date)));
      const rest=all.filter(a=>!a.featured).sort((x,y)=>String(y.date).localeCompare(String(x.date)));
      if(!all.length) return '<div style="padding:20px 0;color:#5B6B80;font-size:14px">暂无文章</div>';

      let html='';

      // 头条：取最新一篇精选
      const lead=feat[0];
      if(lead){
        const cover=coverImg(lead,true);
        html+=`<a class="wx-lead" href="${lead.url}" target="_blank" rel="noopener">
          <div class="wx-lead-media">${cover}</div>
          <div class="wx-lead-body">
            <span class="wx-hot">头条</span>
            <h3>${esc(lead.title)}</h3>
            <p>${esc(lead.summary)}</p>
            <div class="wx-meta"><span class="wx-tag">${esc(lead.column)}</span><span>${fmtDate(lead.date)}</span><span>·</span><span>体育学人公众号</span>${statHtml(lead)}</div>
          </div>
        </a>`;
      }

      // 两张并排中卡
      const mids=feat.slice(1,3);
      if(mids.length){
        html+='<div class="wx-duo">'+mids.map(a=>{
          const cover=coverImg(a,false);
          return `<a class="wx-mid" href="${a.url}" target="_blank" rel="noopener">
            <div class="wx-mid-media">${cover}</div>
            <div class="wx-mid-body">
              <h3>${esc(a.title)}</h3>
              <div class="wx-meta"><span class="wx-tag">${esc(a.column)}</span><span>${fmtDate(a.date)}</span>${statHtml(a)}</div>
            </div>
          </a>`;
        }).join('')+'</div>';
      }

      // 双列小条
      if(rest.length){
        html+='<div class="wx-grid">'+rest.map(a=>{
          const cover=coverImg(a,false);
          return `<a class="wx-item" href="${a.url}" target="_blank" rel="noopener">
            <div class="wx-item-thumb">${cover}</div>
            <div class="wx-item-body">
              <h4>${esc(a.title)}</h4>
              <div class="wx-meta"><span>${esc(a.column)}</span><span>·</span><span>${fmtDate(a.date)}</span>${statHtml(a)}</div>
            </div>
          </a>`;
        }).join('')+'</div>';
      }
      return html;
    }

    // 首页板块顺序：科研项目动态（#cssd-home-projects-showcase）→ 学术动态（#homeNews）→ 公众号精选 → 学者发现（.sp-grid）
    // 本栏目固定排在学术动态之后、.sp-grid 之前；学术动态尚未挂载时先占位在 .sp-grid 前，待其出现后跟着后移
    function mount(){
      const sec=document.getElementById('wechat-section');
      if(!sec) return false;
      const grid=document.querySelector('#sportsPortal .sp-grid');
      if(!grid||!grid.parentNode) return false;
      if(sec.parentNode!==grid.parentNode) grid.parentNode.insertBefore(sec,grid);
      const news=document.getElementById('homeNews');
      if(news && news.parentNode===grid.parentNode && news.nextElementSibling!==sec){
        grid.parentNode.insertBefore(sec,news.nextSibling);
      }
      return true;
    }

    let payload=null;

    // 复制公众号名称，便于在微信里搜索关注
    function bindCopy(){
      const btn=document.getElementById('wx-copy');
      const tip=document.getElementById('wx-copy-tip');
      if(!btn||!tip) return;
      const NAME='体育学人前沿';
      let timer=null;
      function showTip(){
        tip.hidden=false;
        if(timer) clearTimeout(timer);
        timer=setTimeout(()=>{ tip.hidden=true; },2400);
      }
      function fallback(){
        const ta=document.createElement('textarea');
        ta.value=NAME; ta.setAttribute('readonly','');
        ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        try{ document.execCommand('copy'); }catch(e){}
        ta.parentNode.removeChild(ta);
        showTip();
      }
      btn.addEventListener('click',function(){
        if(navigator.clipboard&&navigator.clipboard.writeText){
          navigator.clipboard.writeText(NAME).then(showTip,fallback);
        }else{ fallback(); }
      });
    }
    bindCopy();

    function render(){
      const feed=document.getElementById('wechat-feed');
      if(!feed||!payload) return;
      if(feed.getAttribute('data-wx')==='1') return;
      feed.innerHTML=build(payload);
      feed.setAttribute('data-wx','1');
    }

    fetch('wechat-articles.json').then(r=>r.json()).then(data=>{
      payload=data;
      render();
    }).catch(()=>{
      const feed=document.getElementById('wechat-feed');
      if(feed) feed.innerHTML='<div style="padding:20px 0;color:#5B6B80;font-size:14px">公众号文章加载失败（本地双击打开属正常，线上访问自动显示）。</div>';
    });

    let tries=0;
    const timer=setInterval(()=>{
      tries++;
      mount(); render();
      if(tries>=80) clearInterval(timer);
    },150);
  })();
  