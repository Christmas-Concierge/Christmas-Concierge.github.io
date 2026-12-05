/* Christmas Concierge - search and tag filter for archive pages.
   Every post row needs class="article" and data-tags="Tag one, Tag two". */

(function () {
    const searchInput = document.getElementById('searchInput');
    const subjectSelect = document.getElementById('subject-select');
    const button = document.getElementById('subject-search-btn');
    const articles = Array.from(document.querySelectorAll('.article'));
    if (!searchInput || !subjectSelect) return;

    // build the tag list from the posts' data-tags
    const tags = new Set();
    articles.forEach(a => (a.dataset.tags || '').split(',').forEach(t => t.trim() && tags.add(t.trim())));
    [...tags].sort().forEach(t => subjectSelect.add(new Option(t, t)));

    function filter() {
        const text = searchInput.value.toLowerCase();
        const tag = subjectSelect.value.toLowerCase();
        articles.forEach(a => {
            const list = (a.dataset.tags || '').toLowerCase().split(',').map(t => t.trim());
            const ok = a.textContent.toLowerCase().includes(text) && (tag === '' || list.includes(tag));
            a.style.display = ok ? '' : 'none';
        });
    }

    if (button) button.addEventListener('click', filter);
    subjectSelect.addEventListener('change', filter);
    searchInput.addEventListener('input', filter);
})();
