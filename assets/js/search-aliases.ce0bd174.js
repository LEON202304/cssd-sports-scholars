/* 搜索别名：把“北体”“国社科”“上海体育学院学报”等简称、旧名展开为规范名后再检索。
   数据在 data/aliases.json；歧义别名（如“华师”）展开为全部候选，取得分最高的一个。
   包装 cssdSearchRank（sports-univ-catalog.*.js），不改原有排序规则。 */
(function(){
  var MAP=null;
  function norm(s){return String(s||"").replace(/[\s（）()·]/g,"").toLowerCase();}
  function load(){
    fetch("data/aliases.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null;}).then(function(d){
      if(!d||!d.entries)return;
      var m={};
      d.entries.forEach(function(e){
        var targets=e.ambiguous?(e.candidates||[]):[e.canonical];
        (e.aliases||[]).forEach(function(a){
          var k=norm(a);if(!k)return;
          targets.forEach(function(t){if(t&&norm(t)!==k){(m[k]=m[k]||[]);if(m[k].indexOf(t)<0)m[k].push(t);}});
        });
      });
      MAP=m;
    }).catch(function(){});
  }
  /* 返回展开后的候选查询（不含原词）；整句或单个词命中别名时才展开 */
  function expand(raw){
    if(!MAP)return [];
    var q=String(raw||"").trim();if(!q)return [];
    var whole=MAP[norm(q)];if(whole)return whole.slice();
    var parts=q.split(/\s+/),out=[];
    parts.forEach(function(p,i){
      var hit=MAP[norm(p)];if(!hit)return;
      hit.forEach(function(t){var c=parts.slice();c[i]=t;out.push(c.join(" "));});
    });
    return out;
  }
  window.cssdAliasExpand=expand;
  function wrap(){
    var orig=window.cssdSearchRank;
    if(typeof orig!=="function"||orig._alias)return typeof orig==="function";
    var w=function(s,raw){
      var best=orig(s,raw),alts=expand(raw);
      for(var i=0;i<alts.length;i++){
        var r=orig(s,alts[i]);
        if(r&&r.ok&&(!best.ok||r.score>best.score))best={ok:true,score:r.score,reason:(r.reason?r.reason+" · ":"")+"简称→"+alts[i]};
      }
      return best;
    };
    w._alias=true;window.cssdSearchRank=w;
    window.cssdSearchMatch=function(s,raw){return w(s,raw).ok;};
    return true;
  }
  load();
  if(!wrap()){var n=0,t=setInterval(function(){if(wrap()||++n>100)clearInterval(t);},100);}
})();
