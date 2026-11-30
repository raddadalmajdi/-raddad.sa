export function SiteNav() {
  return (
    <header className="site-nav">
      <div className="site-nav__inner">
        <a className="nav-brand" href="/">
          <img
            className="nav-logo"
            src="/assets/logo.png"
            srcSet="/assets/logo.png 1x, /assets/logo@2x.png 2x"
            alt=""
            width={40}
            height={42}
            loading="eager"
            decoding="async"
          />
          <span>رّداد · raddad.sa</span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="main-nav"
        >
          القائمة
        </button>
        <nav className="nav-panel" id="main-nav" aria-label="التنقل الرئيسي">
          <a href="/">الرئيسية</a>
          <a href="/pricing.html">المنتجات</a>
          <a href="/store-services.html" aria-current="page">
            واتساب ذكي
          </a>
          <a href="/pay.html">الدفع</a>
          <div className="nav-dropdown" data-nav-dropdown>
            <div className="nav-dropdown__head">
              <a href="/about.html" className="nav-dropdown__page">
                من نحن
              </a>
              <button
                type="button"
                className="nav-dropdown__caret"
                aria-expanded="false"
                aria-controls="nav-about-menu"
                data-nav-about-toggle
                aria-label="أقسام من نحن"
              >
                <span className="nav-dropdown__caret-icon" aria-hidden="true" />
              </button>
            </div>
            <div
              className="nav-dropdown__menu"
              id="nav-about-menu"
              role="group"
              aria-label="أقسام من نحن"
            >
              <a href="/about.html#about-intro">نبذة عن رداد</a>
              <a href="/about.html#about-freelance">شهادة العمل الحر</a>
              <a href="/about.html#about-badges">صور التوثيق والاعتماد</a>
            </div>
          </div>
          <a href="/login.html" data-nav-auth>
            تسجيل الدخول
          </a>
          <a href="/contact.html">تواصل</a>
        </nav>
      </div>
    </header>
  );
}