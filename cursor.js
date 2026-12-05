/* Christmas Concierge - cursor.js
   Keeps the custom cursor everywhere by replacing the parts the browser would draw itself:
   - right click: the site's own menu instead of the browser's (Shift + right click still opens the browser's one)
   - scrollbars: the site's own scrollbar instead of the system one
   - dragging and middle-click autoscroll: switched off, so their system cursors never appear
   It only works while css/cursor.css is loaded: delete the @import line at the top of
   css/style.css and the cursor, the menu and the scrollbar all go back to normal. */

(function () {
    var root = document.documentElement;
    var started = false;

    function cursorIsOn() {
        return getComputedStyle(root).getPropertyValue('--cc-cursor').trim() === 'on';
    }

    function start() {
        if (started || !document.body || !cursorIsOn()) return;
        started = true;
        root.classList.add('cc-js');
        noDrag();
        contextMenu();
        scrollbar();
    }

    /* ---------- dragging and middle-click autoscroll ---------- */
    function noDrag() {
        document.addEventListener('dragstart', function (e) { e.preventDefault(); }, true);
        document.addEventListener('mousedown', function (e) { if (e.button === 1) e.preventDefault(); }, true);
    }

    /* ---------- right-click menu ---------- */
    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text);
            return;
        }
        var t = document.createElement('textarea');
        t.value = text;
        t.style.position = 'fixed';
        t.style.left = '-9999px';
        document.body.appendChild(t);
        t.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(t);
    }

    function contextMenu() {
        var menu = document.createElement('div');
        menu.className = 'cc-menu';
        menu.setAttribute('role', 'menu');
        document.body.appendChild(menu);

        function close() { menu.style.display = 'none'; }

        function add(label, action) {
            var item = document.createElement('div');
            item.className = 'cc-item';
            item.setAttribute('role', 'menuitem');
            item.textContent = label;
            item.addEventListener('mousedown', function (e) { e.preventDefault(); });
            item.addEventListener('click', function () { close(); action(); });
            menu.appendChild(item);
        }

        function line() {
            var hr = document.createElement('div');
            hr.className = 'cc-line';
            menu.appendChild(hr);
        }

        document.addEventListener('contextmenu', function (e) {
            if (e.shiftKey) return;              /* Shift + right click = the browser's menu */
            e.preventDefault();
            menu.innerHTML = '';

            var link = e.target.closest ? e.target.closest('a[href]') : null;
            var img = e.target.closest ? e.target.closest('img') : null;
            var selection = String(window.getSelection ? window.getSelection() : '');

            if (link) {
                add('Apri il link', function () { link.click(); });
                add('Apri in una nuova scheda', function () { window.open(link.href, '_blank'); });
                add('Copia indirizzo del link', function () { copyText(link.href); });
                line();
            }
            if (img && !link) {
                add('Apri immagine in una nuova scheda', function () { window.open(img.src, '_blank'); });
                line();
            }
            if (selection) {
                add('Copia', function () { copyText(selection); });
                line();
            }
            add('Indietro', function () { history.back(); });
            add('Avanti', function () { history.forward(); });
            add('Ricarica', function () { location.reload(); });
            add('Torna in cima', function () { window.scrollTo(0, 0); });
            line();
            add('Home di Christmas Concierge', function () { window.top.location.href = '/main.html'; });

            menu.style.display = 'block';
            var w = menu.offsetWidth, h = menu.offsetHeight;
            var x = Math.min(e.clientX, window.innerWidth - w - 2);
            var y = Math.min(e.clientY, window.innerHeight - h - 2);
            menu.style.left = Math.max(2, x) + 'px';
            menu.style.top = Math.max(2, y) + 'px';
        });

        document.addEventListener('mousedown', function (e) { if (!menu.contains(e.target)) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
        window.addEventListener('scroll', close);
        window.addEventListener('resize', close);
        window.addEventListener('blur', close);
    }

    /* ---------- scrollbar ---------- */
    function scrollbar() {
        var track = document.createElement('div');
        var thumb = document.createElement('div');
        track.className = 'cc-track';
        thumb.className = 'cc-thumb';
        track.appendChild(thumb);
        document.body.appendChild(track);

        function sizes() {
            var view = window.innerHeight;
            var page = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
            return { view: view, page: page };
        }

        function update() {
            var s = sizes();
            if (s.page <= s.view + 1) { track.style.display = 'none'; return; }
            track.style.display = 'block';
            var h = Math.max(30, Math.round(s.view * s.view / s.page));
            var maxTop = s.view - h;
            var top = Math.round(window.scrollY / (s.page - s.view) * maxTop);
            thumb.style.height = h + 'px';
            thumb.style.top = Math.min(maxTop, Math.max(0, top)) + 'px';
        }

        var dragging = false, startY = 0, startScroll = 0;
        thumb.addEventListener('mousedown', function (e) {
            if (e.button !== 0) return;
            dragging = true;
            startY = e.clientY;
            startScroll = window.scrollY;
            root.classList.add('cc-dragging');
            e.preventDefault();
            e.stopPropagation();
        });
        document.addEventListener('mousemove', function (e) {
            if (!dragging) return;
            var s = sizes();
            var ratio = (s.page - s.view) / (s.view - thumb.offsetHeight);
            window.scrollTo(0, startScroll + (e.clientY - startY) * ratio);
        });
        document.addEventListener('mouseup', function () {
            dragging = false;
            root.classList.remove('cc-dragging');
        });
        track.addEventListener('mousedown', function (e) {
            if (e.target !== track || e.button !== 0) return;
            var page = window.innerHeight * 0.9;
            window.scrollBy(0, e.clientY < thumb.getBoundingClientRect().top ? -page : page);
            e.preventDefault();
        });

        window.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        window.addEventListener('load', update);
        if (window.ResizeObserver) new ResizeObserver(update).observe(document.body);
        update();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
    window.addEventListener('load', start);   /* in case the stylesheet arrived late */
})();
