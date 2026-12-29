// Legacy "认领 · 纠错" links use openClaimModal() in db.html.
// Redirect to the real account service; never write a fake request to localStorage.
(function(){
  "use strict";
  function goAccount(scholarId){
    const target=new URL("./account/index.html",document.baseURI);
    target.searchParams.set("intent","claim");
    const id=String(scholarId||"");
    if(/^[1-9]\d{0,12}$/.test(id))target.searchParams.set("scholar",id);
    location.assign(target.href);
  }
  window.openClaimModal=goAccount;
  window.submitClaim=function(){goAccount(null);};
})();
