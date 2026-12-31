/* 智库页「建言献策」：数据见 assets/data/thinktank-advice.json，每条均有原文链接。 */
(function(){
  'use strict';
  var root=document.getElementById('advice');
  if(!root) return;
  var $=function(s){return root.querySelector(s);};
  var STEP=10,items=[],limit=STEP,state={cat:'',person:'',org:'',adopted:false};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function count(list,key){var m={};list.forEach(function(r){if(r[key]) m[r[key]]=(m[r[key]]||0)+1;});return m;}
  function byCount(m){return Object.keys(m).sort(function(a,b){return m[b]-m[a]||a.localeCompare(b,'zh');});}
  function filtered(){
    var words=$('#adQuery').value.toLowerCase().trim().split(/\s+/),kind=$('#adKind').value,year=$('#adYear').value;
    return items.filter(function(r){
      if(state.cat&&r.category!==state.cat||state.person&&r.name!==state.person||state.org&&r.org!==state.org||state.adopted&&!r.adopted) return false;
      if(kind&&r.kind!==kind||year&&r.date.slice(0,4)!==year) return false;
      var text=[r.name,r.role,r.org,r.topic,r.category,r.keywords,r.advice,r.quote,r.title,r.media,r.occasion].join(' ').toLowerCase();
      return words.every(function(w){return text.indexOf(w)>-1;});
    });
  }
  function card(r){
    var name=r.scholar?'<a href="db.html#scholar-'+r.scholar+'" title="查看学者档案">'+esc(r.name)+'</a>':esc(r.name);
    return '<li class="ad-item"><div class="ad-who"><strong>'+name+'</strong><span>'+esc(r.role)+'</span></div><div class="ad-main">'+
      '<p class="ad-tags"><span>'+esc(r.category)+'</span><span>'+esc(r.kind)+'</span>'+(r.adopted?'<b>'+esc(r.adopted)+'</b>':'')+'</p>'+
      '<h3>'+esc(r.topic)+'</h3><p class="ad-text">'+esc(r.advice)+'</p>'+
      (r.quote?'<blockquote><span>原文</span>'+esc(r.quote)+'</blockquote>':'')+
      '<p class="ad-src">'+esc(r.media)+' · <time>'+esc(r.date)+'</time>'+(r.occasion?' · '+esc(r.occasion):'')+'<br><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">阅读原文：'+esc(r.title)+'</a></p></div></li>';
  }
  function render(){
    var list=filtered(),show=list.slice(0,limit);
    $('#adList').innerHTML=show.length?show.map(card).join(''):'<li class="ad-empty">没有匹配的建言，请调整关键词或清除筛选。</li>';
    var active=[state.person,state.org].filter(Boolean).join(' · ');
    $('#adCount').textContent=(active?active+'：':'')+'共 '+list.length+' 条建言，当前显示 '+show.length+' 条';
    $('#adMore').hidden=show.length>=list.length;
    $('#adMore').textContent='再显示 '+Math.min(STEP,list.length-show.length)+' 条';
    root.querySelectorAll('[data-cat]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.cat===state.cat));});
    root.querySelectorAll('[data-person]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.person===state.person));});
    $('#adAdopted').checked=state.adopted;
  }
  function update(){limit=STEP;render();}
  function clear(){state={cat:'',person:'',org:'',adopted:false};$('#adQuery').value=$('#adKind').value=$('#adYear').value='';}
  function options(sel,keys,m){sel.insertAdjacentHTML('beforeend',keys.map(function(k){return '<option value="'+esc(k)+'">'+esc(k)+'（'+m[k]+'）</option>';}).join(''));}
  function init(data){
    items=data.items;
    var cats=count(items,'category'),people=count(items,'name'),kinds=count(items,'kind'),years={};
    items.forEach(function(r){var y=r.date.slice(0,4);years[y]=(years[y]||0)+1;});
    $('#adCats').innerHTML='<button type="button" data-cat="">全部话题 '+items.length+'</button>'+byCount(cats).map(function(c){return '<button type="button" data-cat="'+esc(c)+'">'+esc(c)+' '+cats[c]+'</button>';}).join('');
    $('#adPeople').innerHTML=byCount(people).map(function(p){return '<button type="button" data-person="'+esc(p)+'">'+esc(p)+(people[p]>1?' '+people[p]:'')+'</button>';}).join('');
    $('#adPeopleSum').textContent='按人物查看（'+Object.keys(people).length+'位）';
    options($('#adKind'),byCount(kinds),kinds);options($('#adYear'),Object.keys(years).sort().reverse(),years);
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b) return;
      if(b.id==='adMore'){
        var old=root.querySelectorAll('.ad-item').length;limit+=STEP;render();
        var next=root.querySelectorAll('.ad-item')[old];if(next){next.tabIndex=-1;next.focus({preventScroll:true});}
        return;
      }
      if(b.id==='adReset') clear();
      else if('cat' in b.dataset) state.cat=b.dataset.cat;
      else if('person' in b.dataset){var p=b.dataset.person;state.person=state.person===p?'':p;state.org='';}
      else return;
      update();
    });
    $('#adQuery').addEventListener('input',update);$('#adKind').addEventListener('change',update);$('#adYear').addEventListener('change',update);
    $('#adAdopted').addEventListener('change',function(){state.adopted=this.checked;update();});
    document.addEventListener('click',function(e){
      var b=e.target.closest('[data-advice-org]');if(!b) return;
      clear();state.org=b.dataset.adviceOrg;update();
      root.scrollIntoView();$('#adCount').focus({preventScroll:true});
    });
    $('#adPanel').hidden=false;render();
    window.ttAdviceOrgs=count(items,'org');
    window.dispatchEvent(new Event('ttadviceready'));
  }
  fetch(root.dataset.src).then(function(r){if(!r.ok) throw new Error(r.status);return r.json();}).then(init).catch(function(){
    $('#adCount').textContent='建言内容暂时未能加载，请刷新页面重试。';
  });
})();
