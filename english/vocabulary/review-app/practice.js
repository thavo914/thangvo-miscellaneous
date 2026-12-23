// Use the same teaching week as the speaking workshop, not the ISO calendar week.
function practiceCalendar(documents, week) {
    const lessons = documents.filter(doc => /^english\/week-\d+\/practice\/day\d+-ai-(practice|wrapup)\.md$/.test(doc.path));
    week ??= Math.max(0, ...lessons.map(doc => Number(doc.path.match(/week-(\d+)/)[1])));
    const folder = `english/week-${week}/practice/`;
    const days = lessons.filter(doc => doc.path.startsWith(folder)).map(doc => ({
        ...doc, number: Number(doc.path.match(/day(\d+)/)[1])
    })).sort((a, b) => a.number - b.number);
    const overview = documents.find(doc => doc.path === `${folder}practice-overview.md`)?.path;
    return {
        week, days, overview,
        get today() {
            const day = new Date().getDay() || 7;
            return days.find(item => item.number === day)?.path || overview || days[0]?.path;
        }
    };
}

function renderPractice({ practice, path, body, title, onStep, chat, voice, showToast }) {
    const { days, week, overview, today } = practice;
    const back = document.getElementById('study-return');
    back.hidden = true;
    const day = days.find(item => item.path === path);
    if (!day && path !== overview && path !== roadmapPath) return;
    const element = (tag, text, className) => {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    };
    const docLink = (target, label) => {
        const link = element('a', label);
        link.href = target === today ? '#practice' : `#doc=${encodeURIComponent(target)}`;
        return link;
    };
    const read = item => {
        const saved = learningStore.get(`day:${item.path}`) || {};
        const done = [];
        for (let i = 0; i < saved.total; i++) if (learningStore.get(`block:${i}:${item.path}`)) done.push(i);
        return { ...saved, done, notes: learningStore.get(`notes:${item.path}`) };
    };
    const calendar = element('nav', '', 'session-calendar');
    calendar.setAttribute('aria-label', `Lịch luyện tập tuần ${week}`);
    const top = element('div', '', 'session-week');
    const progress = element('span');
    top.append(element('strong', `Tuần ${week} · Luyện hằng ngày`), progress);
    if (overview && path !== overview) top.append(docLink(overview, 'Tổng quan'));
    const links = element('div', '', 'session-days');
    const weekdays = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
    for (const item of days) {
        const link = docLink(item.path, '');
        link.title = cleanTitle(item.title);
        link.append(element('small', item.path === today ? 'Hôm nay' : weekdays[item.number - 1]),
            element('strong', `Day ${item.number}`));
        if (item === day) link.setAttribute('aria-current', 'page');
        links.append(link);
    }
    function updateWeek() {
        let finished = 0;
        days.forEach((item, i) => {
            const saved = read(item);
            const complete = Boolean(saved.total && saved.done?.length === saved.total);
            links.children[i].classList.toggle('finished', complete);
            if (complete) finished++;
        });
        progress.textContent = `${finished}/${days.length} buổi`;
    }
    calendar.append(top, links);
    if (today === overview) calendar.append(element('small', 'Chủ nhật · Nghỉ hoặc chọn một buổi để ôn lại.'));
    updateWeek();
    const first = body.querySelector(':scope > h1');
    if (first) first.after(calendar);
    else body.prepend(calendar);
    if (!day) return;

    // Only enhance recognized lessons. An edited document can still be read as ordinary Markdown.
    const headings = [...body.querySelectorAll(':scope > h2')];
    const minutes = headings.map(h => Number(h.textContent.match(/\((\d+)\s*mins?\b/i)?.[1]));
    if (!headings.length || minutes.some(n => !n) ||
        headings.some((h, i) => !new RegExp(`(?:Block|Part) ${i + 1}:`).test(h.textContent))) return;
    const article = body.closest('article');
    article.classList.add('daily-session');
    article.querySelector('#doc-main-title').textContent = title.replace(/^.*?Day \d+:\s*/, '').replace(/\s*\([^()]+\)$/, '');
    article.querySelector('.badge-tag').textContent = `${weekdays[day.number - 1]} · Day ${day.number}`;
    article.querySelector('.badge-time').textContent = `${minutes.reduce((a, b) => a + b)} phút`;
    article.querySelector('.badge-words').textContent = `Tuần ${week} · E1 & E2`;

    const intro = element('details', '', 'session-intro');
    intro.append(element('summary', 'Mục tiêu và cụm từ của buổi học'));
    while (calendar.nextSibling && calendar.nextSibling !== headings[0]) intro.append(calendar.nextSibling);
    const blocks = headings.map((heading, i) => {
        const section = element('section', '', 'session-block');
        heading.before(section);
        while (section.nextSibling && section.nextSibling !== headings[i + 1]) {
            section.append(section.nextSibling);
        }
        return section;
    });
    const review = element('div', '', 'practice-actions session-review');
    const reviewLink = element('a', 'Ôn thẻ đến hạn · FSRS');
    reviewLink.href = '#vocab';
    reviewLink.onclick = () => {
        back.href = day.path === today ? '#practice' : `#doc=${encodeURIComponent(day.path)}`;
        back.hidden = false;
        tick();
    };
    review.append(reviewLink, element('small', '5 phút ôn → 5 phút điền cụm → 3 phút đổi cách nói → 2 phút nói lại.'));
    if (minutes[2] === 15) headings[2].after(review);
    const state = { index: 0, done: [], remaining: {}, ...read(day), total: blocks.length };
    state.remaining = { ...state.remaining };
    if (!blocks[state.index]) state.index = 0;
    state.done = state.done.filter(i => blocks[i]);
    function save() {
        const { index, total, remaining, until = null } = state;
        learningStore.set(`day:${path}`, { index, total, remaining: { ...remaining }, until });
        for (let i = 0; i < total; i++) learningStore.set(`block:${i}:${path}`, state.done.includes(i) || null);
    }
    const names = ['Sửa lỗi', 'Phản xạ', 'Đổi cách nói', 'Luyện nói', 'Ghi lỗi'];
    const steps = element('div', '', 'session-steps');
    const controls = element('div', '', 'session-controls');
    const time = element('strong');
    const timer = element('button');
    const reset = element('button', 'Đặt lại');
    const count = element('span');
    count.setAttribute('role', 'status');
    controls.append(time, timer, reset, count);
    calendar.after(intro, steps, controls);
    let interval;
    const seconds = () => state.remaining[state.index] ?? minutes[state.index] * 60;
    function tick() {
        if (state.until) {
            state.remaining[state.index] = Math.max(0, Math.ceil((state.until - Date.now()) / 1000));
            if (!seconds()) {
                clearInterval(interval);
                state.until = null;
                save();
                showToast('Hết giờ phần này. Bạn có thể luyện tiếp hoặc chuyển phần.');
            }
        }
        const left = seconds();
        time.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
        if (state.index !== 2) back.hidden = true;
        if (!back.hidden) back.textContent = `← Day ${day.number} · Phần 3 · ${time.textContent}`;
        timer.textContent = state.until ? 'Tạm dừng' : !left ? 'Luyện lại' :
            left === minutes[state.index] * 60 ? 'Bắt đầu' : 'Tiếp tục';
    }
    function pause() {
        clearInterval(interval);
        if (!state.until) return;
        tick();
        state.until = null;
        save();
        tick();
    }
    timer.onclick = () => {
        if (state.until) return pause();
        state.until = Date.now() + (seconds() || minutes[state.index] * 60) * 1000;
        save();
        interval = setInterval(tick, 500);
        tick();
    };
    reset.onclick = () => {
        pause();
        delete state.remaining[state.index];
        save();
        tick();
    };

    const previous = days.find(item => item.number === day.number - 1);
    const notes = previous && read(previous).notes;
    if (notes) {
        const recall = element('aside', '', 'session-recall');
        recall.append(element('strong', `Lỗi cần ôn từ Day ${previous.number}`), element('p', notes));
        headings[0].after(recall);
    }
    const log = element('label', 'Ghi lại 2–3 lỗi để ôn ở buổi sau', 'session-log');
    const input = element('textarea');
    input.rows = 4;
    input.maxLength = 32000;
    input.placeholder = 'Câu đã nói → Cách sửa → E1 / E2';
    input.value = state.notes || '';
    input.oninput = () => {
        state.notes = input.value;
        learningStore.set(`notes:${path}`, input.value || null);
    };
    log.append(input, element('small', 'Tự lưu theo tài khoản. '), docLink(errorLogPath, 'Mở sổ lỗi cá nhân'));
    blocks.at(-1).append(log);

    const finish = element('button', '', 'banner-action-btn');
    const footer = element('div', '', 'practice-actions session-footer');
    const next = element('button', 'Phần tiếp theo →');
    footer.append(finish, next, docLink(roadmapPath, 'Lộ trình B2'));
    body.append(footer);
    blocks.forEach((block, i) => {
        const step = element('button');
        step.append(element('strong', `${i + 1}. ${names[i] || 'Ôn tập'}`), element('small', `${minutes[i]}′`));
        step.onclick = () => select(i);
        steps.append(step);
        for (const wrapper of block.querySelectorAll('.code-block-wrapper')) {
            const prompt = wrapper.querySelector('code')?.textContent.trim();
            if (!prompt) continue;
            const actions = element('div', '', 'practice-actions session-coach');
            const text = element('button', 'Chat với Gemini', 'banner-action-btn');
            const live = element('button', 'Nói với Gemini Live');
            text.onclick = () => chat(prompt);
            live.onclick = () => voice(prompt, `Tuần ${week} · Day ${day.number} · ${names[i]}`);
            actions.append(text, live);
            const details = element('details');
            wrapper.before(actions, details);
            details.append(element('summary', 'Xem hoặc sao chép yêu cầu'), wrapper);
        }
    });
    function update() {
        const i = state.index;
        blocks.forEach((block, n) => {
            block.hidden = i !== n;
            const step = steps.children[n];
            step.setAttribute('aria-pressed', String(i === n));
            step.classList.toggle('finished', state.done.includes(n));
        });
        count.textContent = state.done.length === blocks.length ? 'Đã hoàn thành buổi học' :
            `${state.done.length}/${blocks.length} phần`;
        finish.textContent = state.done.includes(i) ? 'Bỏ dấu hoàn thành' : 'Hoàn thành phần này';
        next.hidden = i === blocks.length - 1;
        tick();
        updateWeek();
    }
    function select(i) {
        if (state.index !== i) pause();
        state.index = i;
        save();
        update();
        onStep();
        steps.scrollIntoView({ block: 'start' });
    }
    next.onclick = () => select(state.index + 1);
    finish.onclick = () => {
        pause();
        const i = state.index;
        if (state.done.includes(i)) state.done = state.done.filter(n => n !== i);
        else {
            state.done.push(i);
            const target = blocks.findIndex((_, n) => n > i && !state.done.includes(n));
            if (target !== -1) return select(target);
        }
        select(i);
    };
    update();
    if (state.until) interval = setInterval(tick, 500);
    return pause;
}
