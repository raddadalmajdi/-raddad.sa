import{n as e}from"./rolldown-runtime-Czjbc987.js";import{C as t,D as n,E as r,b as i,f as a,g as o,k as s,p as c,w as l,x as u,y as d}from"./init-BSxblnuX.js";import{n as f,o as p,s as m}from"./inputSanitize-CWPkDUra.js";import{a as h,i as g,l as _,n as v,o as y}from"./ui-CgICPQpB.js";function b(e=new Date){let t=new Intl.DateTimeFormat(`en-CA`,{timeZone:S,year:`numeric`,month:`2-digit`}).formatToParts(e),n=t.find(e=>e.type===`year`)?.value,r=t.find(e=>e.type===`month`)?.value;if(!n||!r)throw Error(`تعذر تحديد شهر التذكرة.`);return`${n}-${r}`}function x(e,t){let n=String(e).match(/^(\d{4})-(\d{2})$/);if(!n)throw Error(`فترة التذكرة غير صالحة.`);let r=Number(t);if(!Number.isFinite(r)||r<1||r>9999)throw Error(`رقم التسلسل الشهري غير صالح.`);return`R-${n[1]}-${n[2]}-${String(Math.floor(r)).padStart(4,`0`)}`}var S,C=e((()=>{S=`Asia/Riyadh`}));async function w(e){let t=String(e?.email||``).trim();if(t||!e?.getIdTokenResult)return t;try{let n=await e.getIdTokenResult();t=String(n.claims?.email||``).trim()}catch{}return t}async function T(e,t,i){let a=m(i),o=b(),l=await w(t);if(!l)throw Error(`تعذر قراءة بريد الحساب. سجّل الخروج ثم ادخل مرة أخرى.`);let d=n(e,`counters`,`ticket-${o}`),f=n(r(e,`tickets`)),{publicId:p}=await u(e,async e=>{let n=await e.get(d),r=n.exists()&&Number(n.data().seq)||0,i=n.exists()?r+1:1,c=x(o,i);return n.exists()?e.update(d,{seq:i}):e.set(d,{seq:i}),e.set(f,{uid:t.uid,email:l,title:a.title,body:a.body,priority:a.priority,status:`open`,publicId:c,ticketPeriod:o,ticketSeq:Math.floor(i),createdAt:s(),updatedAt:s()}),{publicId:c,ticketSeq:i,ticketPeriod:o}});try{await c(r(e,`tickets`,f.id,`messages`),{text:a.body,authorRole:`client`,authorUid:t.uid,authorEmail:l,createdAt:s()})}catch(e){console.warn(`createTicket message`,e)}return{id:f.id,publicId:p}}async function E(e,t){try{let n;try{let a=i(r(e,`tickets`,t,`messages`),d(`createdAt`,`asc`));n=await o(a)}catch{n=await o(r(e,`tickets`,t,`messages`))}let a=n.docs.map(e=>({id:e.id,...e.data()}));return a.sort((e,t)=>(e.createdAt?.toMillis?.()||0)-(t.createdAt?.toMillis?.()||0)),a}catch(e){return console.warn(`fetchTicketMessages`,t,e),[]}}async function D(e,i,a,o,l){let u=p(o,5e3);if(!u)throw Error(`اكتب نص الرد قبل الإرسال.`);await c(r(e,`tickets`,i,`messages`),{text:u,authorRole:l,authorUid:a.uid,authorEmail:a.email||``,createdAt:s()});let d={updatedAt:s()};l===`admin`?(d.lastReplyBy=`admin`,d.lastReplyAt=s()):(d.lastReplyBy=`client`,d.lastReplyAt=s()),await t(n(e,`tickets`,i),d)}async function O(e,t){let n=i(r(e,`tickets`),l(`uid`,`==`,t)),a=(await o(n)).docs.map(e=>({id:e.id,...e.data()}));return a.sort((e,t)=>{let n=e.updatedAt?.toMillis?.()||e.createdAt?.toMillis?.()||0;return(t.updatedAt?.toMillis?.()||t.createdAt?.toMillis?.()||0)-n}),a}function k(e){return e.createdAt?.toMillis?.()||0}function A(e){return[...e].sort((e,t)=>{let n=k(e),r=k(t);if(r!==n)return r-n;let i=Number(e.ticketSeq)||0;return(Number(t.ticketSeq)||0)-i})}function j(e){return e.lastReplyAt?.toMillis?.()||e.updatedAt?.toMillis?.()||e.createdAt?.toMillis?.()||0}function M(e){let t=e.adminSeenAt?.toMillis?.()||0;return j(e)>t}async function N(e,r){await t(n(e,`tickets`,r),{adminSeenAt:s()})}async function P(e){return A((await o(r(e,`tickets`))).docs.map(e=>({id:e.id,...e.data()})))}async function F(e,t){return t.length?Promise.all(t.map(async t=>{let n=await E(e,t.id);return{...t,messages:n}})):[]}async function I(e,r,i){await t(n(e,`tickets`,r),{status:i,updatedAt:s()})}var L=e((()=>{a(),f(),C()}));function R(e,t){let n=e.length?e:t.body?[{text:t.body,authorRole:`client`,createdAt:t.createdAt}]:[];return n.length?n.map(e=>{let t=e.authorRole===`admin`;return`
        <div class="ticket-msg ${t?`ticket-msg--admin`:`ticket-msg--client`}">
            <div class="ticket-msg__meta">
                <strong>${t?`الدعم · رداد`:`أنت`}</strong>
                <time>${v(g(e.createdAt))}</time>
            </div>
            <p>${v(e.text)}</p>
        </div>`}).join(``):`<p class="muted ticket-thread__empty">لا توجد رسائل بعد.</p>`}function z(e,t={}){let{canManage:n=!1,canReply:r=!1,messages:i=[]}=t,a=n&&M(e),o=a?`<span class="ticket-pill ticket-pill--new" data-ticket-new-badge>جديد</span>`:``,s=n?`<select data-ticket-status data-id="${v(e.id)}" aria-label="حالة التذكرة">
            <option value="open" ${e.status===`open`?`selected`:``}>مفتوحة</option>
            <option value="in_progress" ${e.status===`in_progress`?`selected`:``}>قيد التنفيذ</option>
            <option value="closed" ${e.status===`closed`?`selected`:``}>مغلقة</option>
           </select>`:`<span>${_(e.status)}</span>`,c=r&&e.status!==`closed`?`
        <form class="ticket-reply-form" data-ticket-reply data-ticket-id="${v(e.id)}">
            <label class="sr-only" for="reply-${v(e.id)}">رد على التذكرة ${v(e.publicId||e.id)}</label>
            <textarea id="reply-${v(e.id)}" name="reply" rows="3" placeholder="اكتب ردك هنا… (رقم التذكرة: ${v(e.publicId||e.id)})" required></textarea>
            <button class="btn-secondary" type="submit">إرسال الرد</button>
            <p class="form-message" hidden></p>
        </form>`:e.status===`closed`?`<p class="muted ticket-thread__closed">التذكرة مغلقة — لا يمكن إضافة ردود جديدة.</p>`:``;return`
    <article class="ticket-card${a?` ticket-card--unread`:``}" data-ticket-card="${v(e.id)}">
        <div class="ticket-card__head">
            <strong>${v(e.title)}</strong>
            <span class="ticket-card__badges">
                ${o}
                <span class="ticket-pill ticket-pill--${v(e.priority)}">${y(e.priority)}</span>
            </span>
        </div>
        ${n?`<p class="muted">${v(e.email||``)}</p>`:``}
        <footer class="ticket-card__meta">
            <span class="ticket-id">#${v(e.publicId||e.id)}</span>
            ${s}
            <time>${v(g(e.updatedAt||e.createdAt))}</time>
        </footer>
        <div class="ticket-thread">
            <p class="ticket-thread__title">المحادثة على التذكرة</p>
            ${R(i,e)}
        </div>
        ${c}
    </article>`}var B=e((()=>{L(),h()}));export{P as a,L as c,A as d,I as f,T as i,M as l,z as n,F as o,D as r,O as s,B as t,N as u};