/* Cartographic Archive — independent of the original js/script.js. */
(() => {
    'use strict';
    const articles = [...document.querySelectorAll('.journal')];
    const sidebar = document.querySelector('.journal-navigation');
    const links = [...sidebar.querySelectorAll('[data-journal]')];
    const dialog = document.getElementById('archive-lightbox');
    const largeImage = dialog.querySelector('.lightbox-image');
    const closeButton = dialog.querySelector('.lightbox-close');
    let current = null;
    let imageTrigger = null;

    function revealInSidebar(link) {
        const bounds = sidebar.getBoundingClientRect();
        const item = link.getBoundingClientRect();
        if (item.top < bounds.top) sidebar.scrollTop -= bounds.top - item.top;
        else if (item.bottom > bounds.bottom) sidebar.scrollTop += item.bottom - bounds.bottom;
    }

    function showJournal(id, { focus = false, scroll = true } = {}) {
        const next = articles.find(article => article.id === id) || articles[0];
        if (next === current) return;
        if (dialog.open) dialog.close();
        if (current) current.querySelectorAll('video, audio').forEach(media => media.pause());
        articles.forEach(article => {
            article.hidden = article !== next;
            article.classList.remove('is-entering');
        });
        const previous = current;
        current = next;
        links.forEach(link => {
            if (link.dataset.journal === next.id) {
                link.setAttribute('aria-current', 'page');
                revealInSidebar(link);
            } else link.removeAttribute('aria-current');
        });
        document.title = `${next.querySelector('h1').textContent} | CART 470 Design Journal`;
        if (previous) next.classList.add('is-entering');
        if (scroll) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        if (focus) next.querySelector('h1').focus({ preventScroll: true });
    }

    function readLocation() {
        const id = location.hash.slice(1);
        return articles.some(article => article.id === id) ? id : articles[0].id;
    }

    function navigate(id, focus = false) {
        if (!articles.some(article => article.id === id)) return;
        if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
        if (current?.id === id) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            if (focus) current.querySelector('h1').focus({ preventScroll: true });
        } else showJournal(id, { focus });
    }

    document.addEventListener('click', event => {
        const link = event.target.closest('a[data-journal], .site-title');
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(link.dataset.journal || articles[0].id, !link.closest('.journal-navigation'));
    });
    window.addEventListener('popstate', () => showJournal(readLocation()));
    window.addEventListener('hashchange', () => showJournal(readLocation()));

    // One shared, keyboard-accessible lightbox for every gallery.
    document.querySelector('.journal-container').addEventListener('click', event => {
        const trigger = event.target.closest('.thumbnail');
        if (!trigger) return;
        const image = trigger.querySelector('img');
        imageTrigger = trigger;
        largeImage.src = image.currentSrc || image.src;
        largeImage.alt = image.alt;
        dialog.showModal();
        document.body.classList.add('lightbox-open');
        closeButton.focus();
    });
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        document.body.classList.remove('lightbox-open');
        largeImage.removeAttribute('src');
        if (imageTrigger?.isConnected && !imageTrigger.closest('[hidden]')) imageTrigger.focus({ preventScroll: true });
        imageTrigger = null;
    });

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    document.documentElement.classList.add('archive-ready');
    showJournal(readLocation());
})();
