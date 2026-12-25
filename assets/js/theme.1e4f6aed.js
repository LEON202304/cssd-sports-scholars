
(function(){
  try{
    var t=localStorage.getItem('cssd-theme');
    if(!t){t='light';try{localStorage.setItem('cssd-theme','light');}catch(e){}}
    if(t==='light')document.documentElement.classList.add('cssd-light');
  }catch(e){}
})();
