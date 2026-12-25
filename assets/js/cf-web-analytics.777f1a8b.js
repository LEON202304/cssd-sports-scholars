
(function(){
  var TOKEN='CF_WEB_ANALYTICS_TOKEN_PLACEHOLDER';
  if(!TOKEN||TOKEN==='CF_WEB_ANALYTICS_TOKEN_PLACEHOLDER')return;
  function add(){
    var s=document.createElement('script');s.defer=true;
    s.src='https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon',JSON.stringify({token:TOKEN}));
    document.body.appendChild(s);
  }
  if(document.readyState==='complete')add();else window.addEventListener('load',add);
})();
