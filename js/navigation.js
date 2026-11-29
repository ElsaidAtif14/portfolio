// ============================================================
// NAVIGATION & THEME CONTROLLER
// ============================================================
(function () {
     // Theme Toggle
     const root = document.documentElement;
     const toggle = document.getElementById('themeToggle');
     const iconMoon = document.getElementById('iconMoon');
     const iconSun = document.getElementById('iconSun');

    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
         root.setAttribute('data-theme', savedTheme);
    }

     function syncIcons() {
          const isDark = root.getAttribute('data-theme') === 'dark';
          iconMoon.classList.toggle('hidden', !isDark);
          iconSun.classList.toggle('hidden', isDark);
     }
     syncIcons();

     toggle.addEventListener('click', function () {
          const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          root.setAttribute('data-theme', next);
          localStorage.setItem('portfolio-theme', next);
          syncIcons();
     });

     // Mobile Menu
     const btn = document.getElementById('menuBtn');
     const menu = document.getElementById('mobileMenu');
     btn.addEventListener('click', function () {
          const open = menu.classList.toggle('open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
     });
     menu.querySelectorAll('[data-mobile]').forEach(function (link) {
          link.addEventListener('click', function () { menu.classList.remove('open'); });
     });

     // Active Tab on Scroll
     const sections = ['home', 'about', 'skills', 'projects', 'contact']
          .map(function (id) { return document.getElementById(id); })
          .filter(Boolean);
     const tabs = document.querySelectorAll('[data-tab]:not([data-mobile])');

     function setActive(id) {
          tabs.forEach(function (tab) {
               const match = tab.getAttribute('href') === '#' + id;
               tab.classList.toggle('active', match);
          });
     }

     const observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
               if (entry.isIntersecting) { setActive(entry.target.id); }
          });
     }, { rootMargin: '-45% 0px -50% 0px' });

     sections.forEach(function (sec) { observer.observe(sec); });

     // Footer Year
     document.getElementById('year').textContent = new Date().getFullYear();
})();