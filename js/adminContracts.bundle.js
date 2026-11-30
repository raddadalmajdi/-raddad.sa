import{n as e,t}from"./chunks/rolldown-runtime-Czjbc987.js";import{F as n,L as r,N as i,O as a,a as o,n as s,r as c,t as l}from"./chunks/init-R0YS4v7i.js";import{a as u,c as d,n as f,t as p}from"./chunks/ui-CgICPQpB.js";import{n as m,r as h}from"./chunks/sessionIdle-DXJ3RdNv.js";function g(e){let t=parseFloat(String(e||``).replace(/[^\d.]/g,``));return Number.isFinite(t)&&t>0?t:0}function _(e){return`${e.toLocaleString(`ar-KW`,{minimumFractionDigits:0,maximumFractionDigits:2})} ر.س`}function v(e){let t=`………………`,n=e=>f(String(e||``).trim()||t),r=g(e.totalPrice),i=String(e.totalPrice||``).trim()||(r?_(r):t);return{contractNumber:n(e.contractNumber),contractDate:n(e.contractDate),clientName:n(e.clientName),clientCompany:n(e.clientCompany),clientPhone:n(e.clientPhone),totalPrice:f(i===t?t:i),duration:n(e.duration),providerName:T.nameAr,providerBrand:T.brand,providerEmail:T.email,providerFreelance:T.freelanceCode,priceAdvance:r?f(_(r*.5)):t,priceBeta:r?f(_(r*.3)):t,priceLaunch:r?f(_(r*.2)):t}}function y(){return`
<section class="contract-signatures">
<h3>تواقيع الطرفين</h3>
<div class="contract-signatures__grid">
  <div class="contract-signatures__party">
    <p><strong>الطرف الأول (مقدم الخدمة)</strong></p>
    <p>الاسم: ${T.nameAr} — منصة ${T.brand}</p>
    <p>رمز العمل الحر: ${T.freelanceCode}</p>
    <div class="contract-signatures__line">التوقيع: ________________________________</div>
    <div class="contract-signatures__line">الختم: ________________________________</div>
    <div class="contract-signatures__line">التاريخ: ____ / ____ / ______</div>
  </div>
  <div class="contract-signatures__party">
    <p><strong>الطرف الثاني (العميل)</strong></p>
    <p>الاسم: ________________________________</p>
    <p>الشركة: ________________________________</p>
    <div class="contract-signatures__line">التوقيع: ________________________________</div>
    <div class="contract-signatures__line">الختم: ________________________________</div>
    <div class="contract-signatures__line">التاريخ: ____ / ____ / ______</div>
  </div>
</div>
</section>`}function b(e,t){return`
<header class="contract-doc__header">
  <div class="contract-doc__brand">
    <p class="contract-doc__brand-name">${T.brand}</p>
    <p class="contract-doc__brand-sub">${T.nameAr} · رمز التوثيق ${T.freelanceCode}</p>
  </div>
  <h1 class="contract-doc__title">${e}</h1>
  <table class="contract-doc__meta" aria-label="بيانات العقد">
    <tr><th>رقم العقد</th><td>${t.contractNumber}</td><th>التاريخ</th><td>${t.contractDate}</td></tr>
    <tr><th>اسم العميل</th><td>${t.clientName}</td><th>الشركة</th><td>${t.clientCompany}</td></tr>
    <tr><th>الجوال</th><td>${t.clientPhone}</td><th>قيمة العقد / العرض</th><td>${t.totalPrice}</td></tr>
    <tr><th>مدة التنفيذ</th><td colspan="3">${t.duration}</td></tr>
  </table>
</header>`}function x(e){return`
<article class="contract-doc__body">
${b(`عقد تطوير تطبيق رقمي (موقع ويب + تطبيق iOS + تطبيق Android)`,e)}
<p class="contract-doc__lead">تم بعون الله وتوفيقه الاتفاق بين الطرفين التاليين، ويُعد هذا العقد ملزمًا قانونًا وماليًا عند توقيعهما:</p>
<ol class="contract-parties">
  <li><strong>الطرف الأول (مقدم الخدمة):</strong> ${e.providerName}، المؤسس لمنصة ${e.providerBrand}، البريد: ${e.providerEmail}، ويحمل رمز توثيق العمل الحر ${e.providerFreelance}، ويُشار إليه لاحقًا بـ «المطور».</li>
  <li><strong>الطرف الثاني (العميل):</strong> السيد/ة ${e.clientName}،${e.clientCompany===`………………`?``:` عن شركة ${e.clientCompany}،`} رقم الجوال ${e.clientPhone}، ويُشار إليه لاحقًا بـ «العميل».</li>
</ol>

<h2>البند الأول: موضوع العقد ونطاق العمل</h2>
<p>يلتزم المطور بتصميم وتطوير وتسليم منظومة رقمية متكاملة للعميل تشمل على الأقل: (أ) موقع ويب احترافي متجاوب مع الأجهزة، (ب) تطبيق iOS منشور أو جاهز للنشر عبر حساب العميل في Apple Developer، (ج) تطبيق Android منشور أو جاهز للنشر عبر حساب العميل في Google Play Console، وفق المواصفات والوظائف المتفق عليها في الملحق الفني (إن وُجد) أو في مراسلات بريدية موثقة بين الطرفين قبل التوقيع.</p>
<p>يشمل العمل ضمن القيمة المتفق عليها (${e.totalPrice}) مراحل التحليل، تصميم واجهات المستخدم، البرمجة، الاختبار الداخلي، إعداد نسخة تجريبية (Beta) للعميل، ومساعدة العميل في رفع التطبيقات إلى المتاجر عند اكتمال الدفعات، ما لم يُتفق خطيًا على نطاق إضافي بمقابل منفصل.</p>
<p>مدة التنفيذ التقديرية: <strong>${e.duration}</strong>، تبدأ من تاريخ استلام الدفعة المقدمة واعتماد المطلب التفصيلي، مع احتساب أي تأخير ناتج عن تأخر العميل في تقديم البيانات أو الموافقات أو الوصول لحسابات المتاجر.</p>

<h2>البند الثاني: ملكية الحسابات والبنية التحتية</h2>
<p><strong>2.1 ملكية كاملة للعميل (100%):</strong> تُسجَّل وتُدار جميع الأصول الرقمية التالية باسم العميل وحسابه الخاص، ولا يمتلك المطور أي حق ملكية أو تصرف دائم فيها:</p>
<ul>
  <li>حساب <strong>Apple Developer</strong> الخاص بالعميل (رسوم Apple السنوية البالغة <strong>99 دولار أمريكي سنويًا</strong> يتحملها العميل مباشرة لدى Apple).</li>
  <li>حساب <strong>Google Play Console</strong> الخاص بالعميل (رسوم التسجيل لمرة واحدة البالغة <strong>25 دولار أمريكي</strong> يتحملها العميل مباشرة لدى Google).</li>
  <li>اسم النطاق (الدومين) والاستضافة (Hosting) وشهادات الأمان وقواعد البيانات السحابية المرتبطة بالمشروع، على أن يبقيا مسجَّلين باسم العميل.</li>
</ul>
<p><strong>2.2 دور المطور:</strong> يدخل المطور إلى حسابات العميل في Apple وGoogle بصفة <strong>Developer / فريق تطوير مدعو فقط</strong> وليس كمالك للحساب، وذلك لأغراض الرفع والتقنية والصيانة أثناء تنفيذ العقد. لا يجوز للمطور تحويل ملكية الحساب لنفسه أو لطرف ثالث.</p>
<p><strong>2.3 التزام العميل:</strong> يلتزم العميل بإنشاء الحسابات المذكورة أو تفعيلها قبل بدء مرحلة النشر، وتزويد المطور بصلاحيات الدعوة اللازمة دون تأخير يُعيق الجدول الزمني.</p>

<h2>البند الثالث: القيمة المالية وآلية الدفع</h2>
<p>إجمالي قيمة العقد: <strong>${e.totalPrice}</strong>، تُسدَّد على ثلاث دفعات مرتبطة بمراحل التسليم:</p>
<ol>
  <li><strong>دفعة مقدمة 50%:</strong> بمبلغ <strong>${e.priceAdvance}</strong> — تُستحق عند التوقيع وقبل بدء أي عمل برمجي أو تصميمي، وتُعد شرطًا لحجز المورد البشري وبدء المشروع.</li>
  <li><strong>دفعة 30%:</strong> بمبلغ <strong>${e.priceBeta}</strong> — تُستحق عند تسليم النسخة التجريبية (Beta) القابلة للتجربة من قِبل العميل (الموقع + التطبيقات بوظائفها الأساسية المتفق عليها).</li>
  <li><strong>دفعة 20%:</strong> بمبلغ <strong>${e.priceLaunch}</strong> — تُستحق عند جاهزية النشر في المتاجر أو عند الإطلاق الفعلي وفق ما يُتفق عليه خطيًا، وتُعد شرطًا لتسليم ملفات السورس كود النهائية.</li>
</ol>
<p>جميع المبالغ لا تشمل ضريبة القيمة المضافة أو رسوم البوابات البنكية أو رسوم Apple/Google أو الاستضافة أو الدومين ما لم يُذكر صراحة في عرض منفصل.</p>

<h2>البند الرابع: تسليم السورس كود والملكية الفكرية</h2>
<p>لا يُسلَّم السورس كود (Source Code) الكامل للمشروع، ولا تُنقل حقوق الملكية الفكرية للبرمجيات المخصصة المطورة لهذا العقد، إلى العميل إلا بعد <strong>سداد كامل المبلغ المتفق عليه (100%)</strong> وتحويل آخر دفعة إلى حساب المطور.</p>
<p>حتى إتمام السداد الكامل، يبقى المطور حائزًا على السورس كود، ويُمنح العميل حق استخدام النسخ المنشورة أو المستضافة فقط. بعد السداد الكامل، يُسلَّم السورس كود عبر وسيلة آمنة متفق عليها (مستودع خاص، أرشيف مضغوط، أو غيره).</p>
<p>المكتبات مفتوحة المصدر والأطر (Frameworks) التجارية تخضع لتراخيصها الأصلية ولا يشمل تسليمها «امتلاكًا» بل «حق استخدام» ضمن المشروع.</p>

<h2>البند الخامس: الضمان وما بعد التسليم</h2>
<p>يقدّم المطور ضمانًا مجانيًا لمدة <strong>ثلاثة (3) أشهر</strong> تبدأ من تاريخ التسليم النهائي أو الإطلاق، يشمل <strong>إصلاح الأعطال البرمجية (Bugs)</strong> الناتجة عن عيب في الكود الأصلي دون تغيير المتطلبات، ولا يشمل الضمان: طلبات ميزات جديدة، تعديلات التصميم، مشاكل ناتجة عن تدخل طرف ثالث، أو أعطال ناتجة عن إهمال العميل في تحديث الاستضافة أو حسابات المتاجر.</p>
<p>أي صيانة أو تطوير بعد انتهاء فترة الضمان يُعامل بعقد صيانة منفصل أو بأجر بالساعة/بالمرحلة حسب الاتفاق.</p>

<h2>البند السادس: الإلغاء واسترداد الدفعة المقدمة</h2>
<p>إذا فسخ العميل العقد <strong>بعد بدء التنفيذ الفعلي</strong> (أي بعد صرف المطور جهدًا أو تسليم مراحل جزئية)، <strong>لا تُسترد الدفعة المقدمة (50%)</strong> وتُعد تعويضًا عن حجز الموارد وبدء العمل.</p>
<p>في حال إلغاء العميل قبل البدء وقبل أي تسليم فني، يجوز للمطور الاحتفاظ بما لا يتجاوز 10% من المقدمة كمصاريف إدارية أو إعادة المبلغ كاملًا وفق تقدير المطور للحالة.</p>
<p>إذا أخل المطور بالتزاماته الجوهرية دون مبرر تقني معتمد خطيًا، يناقش الطرفان التسوية الودية قبل اللجوء للجهات الرسمية.</p>

<h2>البند السابع: التزامات العميل</h2>
<p>يلتزم العميل بتزويد المحتوى (نصوص، شعارات، صور، بيانات قانونية) في الوقت المحدد، والرد على الاستفسارات خلال مدة معقولة (لا تتجاوز 5 أيام عمل ما لم يُتفق غير ذلك)، واعتماد المراحل كتابيًا (بريد إلكتروني أو رسالة موثقة). تأخر العميل يمدد مدة التنفيذ (${e.duration}) دون مسؤولية على المطور.</p>

<h2>البند الثامن: السرية وحماية البيانات</h2>
<p>يلتزم الطرفان بعدم إفشاء بيانات المشروع التجارية أو بيانات المستخدمين النهائيين لطرف ثالث دون موافقة خطية، مع الالتزام بأنظمة حماية البيانات المعمول بها في المملكة العربية السعودية والكويت حسب مقر نشاط كل طرف.</p>

<h2>البند التاسع: القوة القاهرة والنزاعات</h2>
<p>لا يُسأل أي طرف عن التأخير الناتج عن قوة قاهرة (كوارث طبيعية، انقطاع شامل للإنترنت، قرارات حكومية تمنع النشر). يُفضَّل حل النزاعات وديًا خلال 30 يومًا، وإن تعذر يُحال النزاع إلى الجهات القضائية المختصة في دولة إقامة المطور أو حسب ما يُتفق عليه خطيًا.</p>

<h2>البند العاشر: أحكام ختامية</h2>
<p>يُشكّل هذا العقد مع أي ملحق فني موقّع جزءًا لا يتجزأ من الاتفاق. لا يجوز لأي طرف التنازل عن التزاماته لطرف ثالث دون موافقة خطية. يُعتبر العقد نافذًا من تاريخ توقيع الطرفين أو من تاريخ ${e.contractDate} أيهما أسبق بعد الدفع المقدم.</p>
<p>حُرر هذا العقد من نسختين بيد كل طرف نسخة للعمل بموجبها.</p>
<p class="contract-doc__ref">مرجع العقد الداخلي: ${e.contractNumber}</p>
${y()}
</article>`}function S(e){return`
<article class="contract-doc__body">
${b(`عقد صيانة ودعم فني لأنظمة ويب وتطبيقات`,e)}
<p class="contract-doc__lead">اتفق الطرفان أدناه على إبرام عقد صيانة ودعم فني، وتسري أحكامه من تاريخ ${e.contractDate}:</p>
<ol class="contract-parties">
  <li><strong>الطرف الأول (مقدم الخدمة):</strong> ${e.providerName} — ${e.providerBrand}، البريد ${e.providerEmail}، رمز العمل الحر ${e.providerFreelance} («مزود الصيانة»).</li>
  <li><strong>الطرف الثاني (العميل):</strong> ${e.clientName}،${e.clientCompany===`………………`?``:` شركة ${e.clientCompany}،`} جوال ${e.clientPhone} («العميل»).</li>
</ol>

<h2>البند الأول: نطاق الخدمة</h2>
<p>يلتزم مزود الصيانة بتقديم خدمات الدعم الفني والصيانة الوقائية للأنظمة المحددة في ملحق الخدمة (موقع ويب و/أو تطبيقات iOS/Android) المملوكة للعميل والمستضافة على بنيته التحتية، وتشمل على سبيل المثال لا الحصر: مراقبة الأعطال، إصلاح الأخطاء البرمجية ضمن الكود القائم، تحديثات أمنية طارئة متوسطة الخطورة، استشارات تقنية عبر القنوات المتفق عليها، وذلك خلال مدة العقد <strong>${e.duration}</strong>.</p>
<p>لا تشمل الصيانة إعادة بناء المشروع من الصفر، إضافة وحدات جديدة كبيرة، تغيير الهوية البصرية بالكامل، أو تكاليف سوق التطبيقات أو الاستضافة أو الدومين — وتُعامل كمشاريع منفصلة بعرض سعر مستقل.</p>

<h2>البند الثاني: قيمة العقد وطريقة الدفع</h2>
<p>قيمة عقد الصيانة: <strong>${e.totalPrice}</strong> للفترة المحددة أعلاه، تُدفع مقدمًا أو على أقساط شهرية كما يُحدد في الفاتورة الصادرة من ${e.providerBrand}، ويُعتبر العقد غير نشط عند تأخر السداد أكثر من 15 يومًا من تاريخ الاستحقاق دون تنسيق مسبق.</p>

<h2>البند الثالث: مستوى الخدمة (SLA)</h2>
<p>زمن الاستجابة الأولي للبلاغات العادية: خلال <strong>3 أيام عمل</strong>. للأعطال الحرجة التي توقف الخدمة بالكامل: خلال <strong>24 ساعة عمل</strong> بعد تأكيد البلاغ عبر القنوات الرسمية (بريد ${e.providerEmail} أو تذكرة دعم معتمدة على المنصة).</p>
<p>ساعات العمل المعتادة: الأحد–الخميس، 9 صباحًا – 6 مساءً بتوقيت الكويت/السعودية، ما لم يُتفق على باقة دعم ممتد.</p>

<h2>البند الرابع: التزامات العميل</h2>
<p>يحتفظ العميل بملكية حسابات Apple Developer وGoogle Play والدومين والاستضافة بنسبة 100%، ويلتزم بتجديد الاشتراكات في وقتها، وتوفير صلاحيات الدخول للمزود كمطور مدعو فقط عند الحاجة. أي تأخير في التجديد أو إلغاء الصلاحيات يعفي المزود من المسؤولية عن التوقف.</p>
<p>يلتزم العميل بتوثيق البلاغات كتابيًا وإرفاق لقطات شاشة أو خطوات إعادة المشكلة عند الإمكان.</p>

<h2>البند الخامس: حدود المسؤولية</h2>
<p>لا يتحمل مزود الصيانة مسؤولية فقدان البيانات الناتج عن إهمال العميل في النسخ الاحتياطي، أو هجمات خارجة عن السيطرة، أو تعديلات أجراها طرف ثالث على السيرفر دون علم المزود. يُنصح العميل بإبقاء نسخ احتياطية دورية.</p>
<p>الحد الأقصى للتعويض عن أي ضرر مباشر لا يتجاوز قيمة آخر شهر مدفوع من عقد الصيانة، ما لم يكن الضرر ناتجًا عن إهمال متعمد مثبت.</p>

<h2>البند السادس: التجديد والإنهاء</h2>
<p>يتجدد العقد تلقائيًا لمدة مماثلة (${e.duration}) ما لم يُبلّغ أحد الطرفين الطرف الآخر بعدم الرغبة في التجديد قبل 30 يومًا من انتهاء المدة. يجوز للعميل إنهاء العقد مبكرًا دون استرداد المبالغ المدفوعة عن الفترة الجارية.</p>

<h2>البند السابع: السرية</h2>
<p>يلتزم الطرفان بحماية بيانات المستخدمين وأسرار العمل التجارية المتبادلة طوال مدة العقد وبعدها لمدة سنتين.</p>

<h2>البند الثامن: أحكام عامة</h2>
<p>أي تعديل على هذا العقد يجب أن يكون مكتوبًا وموقعًا من الطرفين. يُحال النزاع أولًا للتسوية الودية، ثم للجهات المختصة. رقم هذا العقد: ${e.contractNumber}.</p>
${y()}
</article>`}function C(e){return`
<article class="contract-doc__body">
${b(`عرض سعر — تطوير وخدمات رقمية`,e)}
<p class="contract-doc__lead">السادة في ${e.clientCompany===`………………`?e.clientName:e.clientCompany} المحترمين،</p>
<p>بالإشارة إلى طلبكم لتقديم خدمات رقمية عبر منصة ${e.providerBrand}، يسرّنا تقديم العرض الفني والمالي التالي، وهو ساري لمدة <strong>15 يومًا</strong> من تاريخ ${e.contractDate} ما لم يُذكر خلاف ذلك.</p>

<h2>1. بيانات العميل</h2>
<ul>
  <li>اسم المسؤول: ${e.clientName}</li>
  <li>الشركة: ${e.clientCompany}</li>
  <li>رقم الجوال: ${e.clientPhone}</li>
</ul>

<h2>2. وصف الخدمة المقترحة</h2>
<p>يشمل العرض تنفيذ حل رقمي متكامل حسب نطاق العمل المتفق عليه شفهيًا أو عبر المراسلات السابقة، وقد يتضمن تطوير موقع ويب، تطبيق iOS، تطبيق Android، ربط بوابات دفع، لوحة إدارة، واستضافة إرشادية — مع التأكيد أن <strong>حسابات Apple Developer (99$ سنويًا) وGoogle Play (25$ لمرة واحدة) والدومين والاستضافة تبقى باسم العميل 100%</strong>، ويدخل ${e.providerName} كمطور مدعو فقط لأغراض التنفيذ والنشر.</p>

<h2>3. القيمة المالية</h2>
<p>إجمالي عرض السعر: <strong>${e.totalPrice}</strong> (لا يشمل ضريبة القيمة المضافة إن وُجدت ولا رسوم المتاجر أو البنية التحتية ما لم يُذكر صراحة).</p>
<p>في حال اعتماد عقد التطوير الكامل، تُطبَّق آلية الدفع: <strong>50%</strong> مقدمًا (<strong>${e.priceAdvance}</strong>)، <strong>30%</strong> عند النسخة التجريبية (<strong>${e.priceBeta}</strong>)، <strong>20%</strong> عند النشر (<strong>${e.priceLaunch}</strong>)، ولا يُسلَّم السورس كود إلا بعد السداد الكامل.</p>

<h2>4. المدة الزمنية</h2>
<p>مدة التنفيذ التقديرية: <strong>${e.duration}</strong> من تاريخ استلام الدفعة المقدمة والموافقة على المواصفات النهائية.</p>

<h2>5. الضمان</h2>
<p>ضمان <strong>ثلاثة (3) أشهر</strong> على الأعطال البرمجية فقط بعد التسليم، دون تغطية تعديلات جديدة أو مشاكل ناتجة عن طرف ثالث.</p>

<h2>6. شروط القبول</h2>
<p>يعتبر هذا العرض مقبولًا عند توقيع العميل على نسخة العقد الرسمي أو إرسال موافقة خطية مع تحويل الدفعة المقدمة. رقم المرجع: <strong>${e.contractNumber}</strong>.</p>
<p>لأي استفسار: ${e.providerEmail} — ${e.providerBrand}</p>
<p>وتفضلوا بقبول فائق الاحترام،</p>
<p><strong>${e.providerName}</strong><br>${e.providerBrand} · ${e.providerFreelance}</p>
${y()}
</article>`}function w(e,t){let n=v(t);return e===`development`?x(n):e===`maintenance`?S(n):e===`quotation`?C(n):x(n)}var T,E=e((()=>{u(),T={nameAr:`رداد الماجدي`,brand:`raddad.sa`,email:`raddad@raddad.sa`,freelanceCode:`FL-629703910`}})),D=t((()=>{a(),s(),E(),m(),u();function e(){let e=new Date;return`RD-${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)+String(e.getDate()).padStart(2,`0`)}`}function t(){return new Date().toLocaleDateString(`ar-KW`,{year:`numeric`,month:`long`,day:`numeric`})}function f(e){let t=new FormData(e);return{clientName:String(t.get(`clientName`)||``),clientCompany:String(t.get(`clientCompany`)||``),clientPhone:String(t.get(`clientPhone`)||``),totalPrice:String(t.get(`totalPrice`)||``),duration:String(t.get(`duration`)||``),contractNumber:String(t.get(`contractNumber`)||``),contractDate:String(t.get(`contractDate`)||``)}}async function g(){let a=l(),s=document.querySelector(`[data-config-status]`),u=document.querySelector(`[data-admin-login]`),m=document.querySelector(`[data-contracts-workspace]`),g=document.getElementById(`admin-login-form`),_=document.getElementById(`contract-fields-form`),v=document.querySelector(`[data-contract-preview]`),y=document.querySelector(`[data-contract-types]`);if(!a){s&&(s.textContent=`يرجى إعداد js/firebase-config.js.`,s.className=`status-banner status-banner--warn`);return}let{auth:b}=a,x=null,S=`development`;try{await o(b)}catch(e){console.warn(`Auth persistence`,e)}function C(){if(!v||!_)return;let e=f(_);v.innerHTML=w(S,e)}function T(e){S=e,y?.querySelectorAll(`[data-contract-type]`).forEach(t=>{let n=t.getAttribute(`data-contract-type`)===e;t.classList.toggle(`is-active`,n),t.setAttribute(`aria-pressed`,n?`true`:`false`)}),C()}y?.addEventListener(`click`,e=>{let t=e.target.closest(`[data-contract-type]`);t&&T(t.getAttribute(`data-contract-type`))}),_?.addEventListener(`input`,C),_?.addEventListener(`change`,C),document.querySelector(`[data-contract-print]`)?.addEventListener(`click`,()=>{window.print()}),document.querySelector(`[data-logout]`)?.addEventListener(`click`,async()=>{try{await r(b)}catch(e){console.error(e)}});let E=_?.querySelector(`[name="contractNumber"]`),D=_?.querySelector(`[name="contractDate"]`);E&&!E.value&&(E.value=e()),D&&!D.value&&(D.value=t());function O(e){u.hidden=!0,m.hidden=!1,s&&(s.textContent=`مسجل كأدمن: ${e.email}`,s.className=`status-banner status-banner--ok`),C(),x=h(b,{onTimeout:()=>{window.location.replace(`/admin-contracts.html?reason=timeout`)}})}function k(e){m.hidden=!0,u.hidden=!1,s&&!e&&(s.textContent=`دخول الأدمن مطلوب لصفحة العقود.`,s.className=`status-banner status-banner--warn`),e&&!c(e.email)&&d(g,`حساب عميل غير مصرح. استخدم بريد الأدمن.`,`error`)}i(b,e=>{if(x&&=(x(),null),e&&c(e.email)){O(e);return}k(e)});async function A(){if(!g)return;let e=new FormData(g),t=String(e.get(`email`)||``).trim().toLowerCase(),r=String(e.get(`password`)||``);if(!c(t)){d(g,`بريد غير مصرح كأدمن.`,`error`);return}try{await n(b,t,r)}catch(e){d(g,p(e),`error`)}}g?.addEventListener(`submit`,e=>{e.preventDefault(),A()}),document.getElementById(`admin-login-btn`)?.addEventListener(`click`,()=>{A()}),T(`development`)}g().catch(console.error)}));export default D();