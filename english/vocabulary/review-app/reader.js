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

const exerciseGifFiles = {
    '1-mini-band-pull-apart': 'Mini-Band Pull-Apart.gif',
    '2-scapular-push-up': 'Scapular Push-up.gif',
    '3-banded-face-pull': 'Banded Face Pull.gif',
    '4-banded-straight-arm-pulldown': 'Banded Straight-Arm Pulldown.gif',
    '5-banded-standing-row': 'Banded Standing Row.gif',
    '6-banded-bent-over-row': 'Banded Bent-Over Row.gif',
    '7-mini-band-clamshell': 'Mini-band clamshell.gif',
    '8-single-leg-glute-bridge': 'Single-Leg Glute Bridge.gif',
    '9-supine-psoas-march': 'Supine Psoas March.gif',
    '10-banded-pallof-press': 'Banded Pallof Press.gif',
    '11-banded-side-bend': 'Banded Side Bend.gif',
    '12-shoulder-tap-plank': 'Shoulder Tap Plank.gif',
    '13-push-up-chuẩn-trục--hạ-chậm-3-giây': 'Push-Up.gif',
    '14-wall-angels': 'Wall Angels.gif',
    '15-prone-w-raise': 'Prone W-Raise.gif',
    '16-prone-lat-sweep-swimmer': 'Prone Lat Sweep (Swimmer).gif',
    '17-prone-cobra-row': 'Prone Cobra Row.gif',
    '18-reverse-snow-angels': 'Reverse Snow Angels.gif',
    '19-side-lying-hip-abduction': 'Side-Lying Hip Abduction.gif',
    '20-dead-bug-hạ-chậm-3-giây': 'Dead Bug (Hạ Chậm 3 Giây).gif',
    '21-bird-dog-giữ-tĩnh-3-giây': 'Bird-Dog (Giữ Tĩnh 3 Giây).gif',
    '22-side-plank': 'Side Plank.gif',
    '23-standing-hip-hike': 'Standing Hip Hike.gif',
    '24-lateral-band-walk': 'Lateral Band Walk.gif',
    '25-calf-raise': 'Calf Raise.gif',
    '26-heel-to-toe-walks': 'Heel-to-Toe Walks.gif',
    '27-front-to-back-leg-swings': 'Front-to-Back Leg Swings.gif',
    '28-side-to-side-leg-swings': 'Side-to-Side Leg Swings.gif',
    '29-walking-lunge-with-twist': 'Walking Lunge with Twist.gif',
    '30-high-knees-and-butt-kicks': 'High Knees and Butt Kicks.gif',
    '31-wall-calf-stretch-straight-knee': 'Wall Calf Stretch (Straight Knee).gif',
    '32-wall-calf-stretch-bent-knee': 'Wall Calf Stretch (Bent Knee).gif',
    '33-standing-quad-stretch': 'Standing Quad Stretch.gif',
    '34-standing-hamstring-stretch': 'Standing Hamstring Stretch.gif',
    '35-kneeling-hip-flexor-stretch': 'Kneeling Hip Flexor Stretch.gif',
    '36-figure-4-glute-stretch': 'Figure-4 Glute Stretch.gif'
};

function enhanceExerciseGifs(body) {
    for (const link of body.querySelectorAll('a[href]')) {
        const href = link.getAttribute('href') || '';
        const match = href.match(/exercise-library\.md#([^&#]+)/i) || href.match(/^#doc=running%2Fcross-training%2Fexercise-library\.md#([^&#]+)/i);
        if (!match) continue;
        const anchor = decodeURIComponent(match[1]).toLowerCase();
        const file = exerciseGifFiles[anchor];
        if (!file || link.nextElementSibling?.classList.contains('exercise-gif-btn')) continue;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'exercise-gif-btn';
        btn.textContent = 'GIF';
        btn.title = `Xem GIF hướng dẫn: ${link.textContent.trim()}`;
        btn.setAttribute('aria-expanded', 'false');

        let card = null;
        btn.onclick = event => {
            event.preventDefault();
            event.stopPropagation();
            if (card) {
                const open = card.hidden;
                card.hidden = !open;
                btn.classList.toggle('active', open);
                btn.setAttribute('aria-expanded', String(open));
                return;
            }
            card = document.createElement('div');
            card.className = 'exercise-gif-card';
            const img = document.createElement('img');
            img.src = `/running/cross-training/${encodeURIComponent(file)}`;
            img.alt = link.textContent.trim();
            img.loading = 'lazy';
            card.append(img);

            const host = link.closest('td, li, p') || link.parentElement;
            host.append(card);
            btn.classList.add('active');
            btn.setAttribute('aria-expanded', 'true');
        };
        link.after(' ', btn);
    }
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
    let today = date();
    const done = new Set(learningStore.entries(`flow:${today}:`).map(([i]) => Number(i)));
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
            learningStore.set(`flow:${today}:${i}`, event.target.checked || null);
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
