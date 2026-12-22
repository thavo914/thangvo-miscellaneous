const roadmapPath = 'english/b2-roadmap/roadmap-12-weeks.md';
const errorLogPath = 'english/b2-roadmap/error-log.md';
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
const cleanTitle = title => title.replace(/^[^\p{L}\p{N}]+/u, '').trim();
const foldText = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');

function libraryTree(docs, current, reviewed, searching, practice) {
    const link = doc => {
        const pinned = doc.path === roadmapPath || doc.path === errorLogPath || doc.path === practice.today;
        const label = doc.path === practice.today ? `Luyện hằng ngày · Tuần ${practice.week}` :
            doc.path === roadmapPath ? 'Lộ trình B2' : doc.path === errorLogPath ? 'Sổ lỗi cá nhân' : cleanTitle(doc.title);
        return `<a class="doc-item-link ${current === doc.path ? 'active' : ''} ${reviewed.has(doc.path) ? 'reviewed' : ''}"
            href="#doc=${encodeURIComponent(doc.path)}" data-path="${escapeHtml(doc.path)}" title="${escapeHtml(doc.path)}">
            ${pinned ? icon(doc.path === practice.today ? 'calendar' : doc.path === roadmapPath ? 'map' : 'log') : ''}
            <span>${escapeHtml(label)}</span></a>`;
    };
    const pins = [practice.today, roadmapPath, errorLogPath];
    const entries = docs.filter(d => !pins.includes(d.path));
    const featured = pins.map(path => docs.find(d => d.path === path)).filter(Boolean);
    const tree = Object.groupBy(entries, doc => doc.subcategory);
    const names = {
        [`Week ${practice.week}`]: `Tuần ${practice.week} · Hiện tại`,
        'Daily Routines': 'Học hằng ngày', Methodology: 'Phương pháp học', 'Video Study': 'YouTube',
        Overview: 'Tổng quan', 'MAF Plan': 'Kế hoạch MAF', 'Nutrition & Health': 'Dinh dưỡng',
        'Workouts & Strength': 'Tập bổ trợ'
    };
    const section = (name, groups) => {
        const available = groups.filter(group => tree[group]);
        if (!available.length) return '';
        return `<h3>${name}</h3>` + available.map(group => {
            const items = tree[group];
            const open = searching || items.some(d => d.path === current);
            return `<div class="tree-group ${open ? 'expanded' : ''}">
                <button class="tree-group-header" aria-expanded="${open}">
                    ${icon('chevron')}${icon('folder')} ${names[group] || group.replace('Week ', 'Tuần ')}
                    <span>${items.length}</span>
                </button>
                <div class="tree-group-items">${items.map(link).join('')}</div>
            </div>`;
        }).join('');
    };
    const activeWeek = `Week ${practice.week}`;
    const weeks = Object.keys(tree).filter(group => group.startsWith('Week ')).sort((a, b) =>
        Number(b === activeWeek) - Number(a === activeWeek) || b.localeCompare(a, 'en', { numeric: true }));
    return (featured.length ? `<h3>Góc học tập</h3>${featured.map(link).join('')}` : '')
        + section('Bài học theo tuần', weeks)
        + section('Tài nguyên', ['Daily Routines', 'Methodology', 'Video Study'])
        + section('Chạy bộ', ['Overview', 'MAF Plan', 'Nutrition & Health', 'Workouts & Strength']);
}

// Enhance the source table only when it still describes the five daily blocks.
function renderDailyFlow(body) {
    const table = body.querySelector('.table-container');
    const rows = Array.from(table?.querySelectorAll('tbody tr') || []);
    if (rows.length !== 5 || rows.some(row => row.cells.length !== 4)) return;
    const flow = document.createElement('section');
    flow.className = 'daily-flow';
    const icons = ['target', 'bolt', 'switch', 'mic', 'log'];
    const heading = body.querySelector('h2');
    const date = () => new Date().toLocaleDateString('sv-SE');
    const key = 'stride:practice';
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    let today = date();
    let done = new Set(saved?.date === today ? saved.blocks : []);
    const count = document.createElement('span');
    count.className = 'flow-count';
    if (heading) {
        heading.title = heading.textContent;
        heading.textContent = 'Daily practice';
        heading.append(count);
    }
    function update() {
        count.textContent = `${done.size}/${rows.length} hôm nay`;
        flow.querySelectorAll('input').forEach((input, index) => { input.checked = done.has(index); });
    }
    rows.forEach((row, i) => {
        const [name, time, activity, objective] = row.cells;
        const label = name.textContent.replace(/^\d+\.\s*/, '');
        const block = document.createElement('div');
        block.className = 'practice-block';
        block.innerHTML = `<span class="block-icon">${icon(icons[i])}</span>
            <details><summary><strong>${escapeHtml(label)}</strong><small>${escapeHtml(time.textContent)}</small>${icon('chevron')}</summary>
            <p>${activity.innerHTML}</p><p><strong>Goal:</strong> ${objective.innerHTML}</p></details>
            <input type="checkbox" aria-label="Hoàn thành ${escapeHtml(label)}">`;
        block.querySelector('input').onchange = event => {
            if (date() !== today) {
                done.clear();
                today = date();
            }
            if (event.target.checked) done.add(i);
            else done.delete(i);
            localStorage.setItem(key, JSON.stringify({ date: today, blocks: [...done] }));
            update();
        };
        flow.append(block);
    });
    update();
    table.replaceWith(flow);
}

function readerContents(area, body, list) {
    const panel = list.closest('nav');
    const meter = document.getElementById('reading-meter');
    const toggle = document.getElementById('toggle-contents');
    let items = [];
    function track() {
        const top = area.getBoundingClientRect().top;
        const distance = area.scrollHeight - area.clientHeight;
        const percent = distance > 0 ? area.scrollTop / distance : 0;
        meter.style.width = `${percent * 100}%`;
        const active = percent > .995 ? items.at(-1) :
            items.findLast(item => item.heading.getBoundingClientRect().top <= top + 65) || items[0];
        for (const item of items) item.link.classList.toggle('active', item === active);
    }
    area.addEventListener('scroll', track, { passive: true });
    new ResizeObserver(track).observe(body);
    toggle.onclick = () => panel.classList.toggle('open');
    document.addEventListener('click', event => {
        if (!panel.contains(event.target) && event.target !== toggle) panel.classList.remove('open');
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') panel.classList.remove('open');
    });
    panel.querySelector('.back-to-top-btn').onclick = () => {
        panel.classList.remove('open');
        area.scrollTo({ top: 0, behavior: 'smooth' });
    };
    return () => {
        panel.classList.remove('open');
        list.replaceChildren();
        const headings = [...body.querySelectorAll('h2[id], h3[id]')].filter(heading => !heading.closest('[hidden]'));
        items = headings.map(heading => {
            const li = document.createElement('li');
            const link = document.createElement('a');
            link.className = `toc-link toc-${heading.localName}`;
            link.href = `#${heading.id}`;
            const label = heading.cloneNode(true);
            label.querySelectorAll('.header-anchor,.flow-count').forEach(el => el.remove());
            const text = cleanTitle(label.textContent);
            link.textContent = text.replace(/^\d+\.\s+/, '').replace(/\s*\([^)]*\)\s*$/, '') || text;
            link.onclick = event => {
                event.preventDefault();
                panel.classList.remove('open');
                heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
            };
            li.append(link);
            list.append(li);
            return { link, heading };
        });
        if (!items.length) list.textContent = 'Không có tiêu đề phụ';
        track();
    };
}
