import{t as e}from"./chunks/rolldown-runtime-Czjbc987.js";import{D as t,f as n,h as r,n as i,t as a}from"./chunks/init-BSxblnuX.js";var o=e((()=>{n(),i();var e=`
<style>
  .demo-expired-overlay{position:fixed;inset:0;z-index:999999;background:#0a0a0a;color:#fff;
    display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif;}
  .demo-expired-overlay h1{font-size:1.35rem;margin-bottom:8px;}
  .demo-expired-overlay p{color:#a3a3a3;font-size:0.95rem;}
</style>
<div class="demo-expired-overlay" role="alert">
  <div>
    <h1>انتهى الرابط</h1>
    <p>هذا النموذج التجريبي لم يعد متاحاً. تواصل مع فريق رّداد لتجديده.</p>
  </div>
</div>
`;function o(){let e=document.documentElement.getAttribute(`data-demo-slug`);if(e)return e.trim();let t=window.location.pathname.match(/^\/demo\/([^/]+)\/?$/i);return t?decodeURIComponent(t[1]):``}async function s(){let n=o();if(!n)return;let i=a();if(i)try{let a=await r(t(i.db,`demoLinks`,n));if(!a.exists())return;let o=a.data().expiresAt?.toMillis?.()??0;if(!o||Date.now()<=o)return;document.documentElement.innerHTML=e}catch(e){console.warn(`demo expiry gate`,e)}}s()}));export default o();