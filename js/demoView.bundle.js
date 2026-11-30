import{t as e}from"./chunks/rolldown-runtime-Czjbc987.js";import{D as t,f as n,h as r,n as i,t as a}from"./chunks/init-BSxblnuX.js";var o=e((()=>{n(),i();var e=`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>انتهى الرابط</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0a0a;color:#fff;
      font-family:"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif;text-align:center;padding:24px;}
    h1{font-size:1.35rem;margin-bottom:8px;}
    p{color:#a3a3a3;}
  </style>
</head>
<body>
  <div>
    <h1>انتهى الرابط</h1>
    <p>هذا النموذج التجريبي لم يعد متاحاً. تواصل مع فريق رّداد لتجديده.</p>
  </div>
</body>
</html>`;function o(){let e=window.location.pathname.match(/^\/demo\/([^/]+)\/?$/i);return e?decodeURIComponent(e[1]):``}async function s(){let n=o();if(!n){document.body.innerHTML=`<p style="font-family:sans-serif;text-align:center;padding:24px;">الرابط غير صالح.</p>`;return}let i=a();if(!i){document.body.innerHTML=`<p style="font-family:sans-serif;text-align:center;padding:24px;">تعذر التحميل.</p>`;return}let s=await r(t(i.db,`demoLinks`,n));if(!s.exists()){document.body.innerHTML=`<p style="font-family:sans-serif;text-align:center;padding:24px;">النموذج غير موجود.</p>`;return}let c=s.data(),l=c.expiresAt?.toMillis?.()??0;if(!l||Date.now()>l){document.open(),document.write(e),document.close();return}let u=String(c.htmlContent||``).trim();if(!u){window.location.replace(`/demo/${encodeURIComponent(n)}/`);return}document.open(),document.write(u),document.close()}s().catch(()=>{document.body.innerHTML=`<p style="font-family:sans-serif;text-align:center;padding:24px;">تعذر عرض النموذج.</p>`})}));export default o();