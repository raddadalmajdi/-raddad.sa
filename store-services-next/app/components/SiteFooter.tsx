export function SiteFooter() {
  return (
    <footer className="site-footer site-footer--compact">
      <nav className="site-footer__legal" aria-label="روابط">
        <a href="/pricing.html">المنتجات</a>
        <a href="/pay.html">الدفع</a>
        <a href="/terms.html">الشروط</a>
        <a href="/about.html">من نحن</a>
        <a href="/contact.html">تواصل</a>
      </nav>
      <div className="site-footer__meta">
        <span>&copy; 2026 raddad.sa</span>
      </div>
    </footer>
  );
}