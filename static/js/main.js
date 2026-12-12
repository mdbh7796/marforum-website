/* MARForum — UI interactions */
(function () {
    'use strict';

    var root = document.documentElement;

    /* ------------------------------------------------------------------
       Theme toggle (light-first, system-aware)
       ------------------------------------------------------------------ */
    var themeToggle = document.querySelector('.theme-toggle');

    function effectiveTheme() {
        if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') {
            return root.dataset.theme;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function syncThemeButton() {
        if (!themeToggle) return;
        var isDark = effectiveTheme() === 'dark';
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        themeToggle.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        themeToggle.setAttribute('aria-pressed', String(isDark));
    }

    if (themeToggle) {
        syncThemeButton();
        themeToggle.addEventListener('click', function () {
            var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
            root.dataset.theme = next;
            try {
                localStorage.setItem('theme', next);
            } catch (e) { /* storage unavailable */ }
            syncThemeButton();
        });
    }

    if (window.matchMedia) {
        var media = window.matchMedia('(prefers-color-scheme: dark)');
        var onChange = function () {
            if (!root.dataset.theme) syncThemeButton();
        };
        if (media.addEventListener) media.addEventListener('change', onChange);
        else if (media.addListener) media.addListener(onChange);
    }

    /* ------------------------------------------------------------------
       Mobile navigation
       ------------------------------------------------------------------ */
    var mobileMenuBtn = document.querySelector('.mobile-menu-toggle');
    var navbarNav = document.querySelector('.navbar-nav');

    if (mobileMenuBtn && navbarNav) {
        mobileMenuBtn.addEventListener('click', function () {
            var open = navbarNav.classList.toggle('active');
            mobileMenuBtn.setAttribute('aria-expanded', String(open));
        });
    }

    /* ------------------------------------------------------------------
       Close live search when clicking outside
       ------------------------------------------------------------------ */
    var searchResults = document.getElementById('search-results');
    var searchInput = document.querySelector('.search-input');

    if (searchResults && searchInput) {
        document.addEventListener('click', function (event) {
            if (!searchResults.contains(event.target) && event.target !== searchInput) {
                searchResults.innerHTML = '';
            }
        });
    }

    /* ------------------------------------------------------------------
       Markdown editor
       ------------------------------------------------------------------ */
    function initEditors() {
        if (typeof window.EasyMDE !== 'function') return;
        document.querySelectorAll('.markdown-editor').forEach(function (textarea) {
            if (textarea.dataset.editorReady === 'true') return;
            textarea.dataset.editorReady = 'true';
            new window.EasyMDE({
                element: textarea,
                spellChecker: false,
                placeholder: textarea.getAttribute('placeholder') || 'Write your content here using Markdown...',
                initialValue: textarea.value,
            });
        });
    }

    /* ------------------------------------------------------------------
       Comment reply forms (event delegation)
       ------------------------------------------------------------------ */
    document.addEventListener('click', function (event) {
        var replyBtn = event.target.closest('.reply-btn');
        if (replyBtn) {
            var comment = replyBtn.closest('.comment');
            if (!comment) return;
            var form = comment.querySelector('.reply-form');
            if (form) {
                form.style.display = 'block';
                var field = form.querySelector('textarea');
                if (field) field.focus();
            }
            return;
        }

        var cancelBtn = event.target.closest('.cancel-reply');
        if (cancelBtn) {
            var replyForm = cancelBtn.closest('.reply-form');
            if (replyForm) replyForm.style.display = 'none';
        }
    });

    /* ------------------------------------------------------------------
       Scroll reveal
       ------------------------------------------------------------------ */
    var revealItems = document.querySelectorAll('.reveal');

    if (revealItems.length) {
        if (!('IntersectionObserver' in window)) {
            revealItems.forEach(function (el) { el.classList.add('is-visible'); });
        } else {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });

            revealItems.forEach(function (el) {
                var rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight) {
                    el.classList.add('is-visible');
                } else {
                    observer.observe(el);
                }
            });
        }
    }

    /* ------------------------------------------------------------------
       Boot
       ------------------------------------------------------------------ */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEditors);
    } else {
        initEditors();
    }
})();
