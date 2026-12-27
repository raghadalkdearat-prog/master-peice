(() => {"use strict";
const D=WakeelData,U=WakeelFlow;
const id=new URLSearchParams(location.search).get("id");
function render(){
 if(!new URL(document.baseURI).pathname.includes("Master-Admin") || !window.AdminData?.can("requests.view"))return;
 const anchor=document.getElementById("documentList"),r=D.request(id);
 if(!anchor || !r)return;
 const files=r.documents||[];
 anchor.innerHTML=files.length?files.map(f=>{
  const source=f.by===r.owner?"العميل":"الوكيل";
  const name='<bdi>'+U.esc(f.name)+'</bdi>';
  const fileName=/^\/files\/\d+$/.test(f.url)
   ?'<a class="document-name" href="'+U.esc(f.url)+'" download="'+U.esc(f.name)+'">'+name+'</a>'
   :'<strong>'+name+'</strong>';
  return '<div class="document-row document-source-row">'+fileName+'<small>المصدر: '+source+'</small></div>';
 }).join(""):'<p class="wf-help">لا توجد مستندات مرتبطة بالمعاملة.</p>';
}
function download(requestId,fileId){const file=D.request(requestId)?.documents.find(f=>f.id===fileId);if(file)location.assign(file.url);}
window.WakeelDocuments={render,download};window.addEventListener('wakeel:change',render);render();
})();
