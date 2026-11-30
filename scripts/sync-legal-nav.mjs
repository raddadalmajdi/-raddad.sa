/**
 * توحيد قائمة التنقل في صفحات السياسات والمحتوى القانوني.
 */
import fs from 'node:fs';

const NAV = `            <nav class="nav-panel" id="main-nav" aria-label="التنقل الرئيسي">
                <a href="/">الرئيسية</a>
                <a href="/services.html">الخدمات</a>
                <a href="/store-services.html">خدمات المتاجر</a>
                <a href="/pricing.html">الأسعار والدفع</a>
                <a href="/work.html">الأعمال</a>
                <a href="/process.html">آلية العمل</a>
                <a href="/request.html">طلب فكرة</a>
                <a href="/login.html" data-nav-auth>تسجيل الدخول</a>
                <a href="/admin.html" class="nav-admin-link" data-nav-admin>دخول الأدمن</a>
                <a href="/contact.html">تواصل</a>
            </nav>`;

const files = ['about.html', 'terms.html', 'privacy.html', 'refund.html', 'terms/index.html', 'privacy/index.html'];

for (const file of files) {
  let html = fs.readFileSync(file, 'utf8');
  const prev = html;
  html = html.replace(/<nav class="nav-panel"[\s\S]*?<\/nav>/, NAV);
  if (html !== prev) {
    fs.writeFileSync(file, html);
    console.log('nav synced:', file);
  }
}