// Interactive workout view for running/maf-plan/week-*.md documents.
// Parses the rendered Markdown DOM so weekly .md files stay the single source of truth.

const RUNNING_DAYS = [
    { key: 'mon', short: 'T2', full: 'Thứ Hai', re: /thứ\s*hai|\bt2\b/i },
    { key: 'tue', short: 'T3', full: 'Thứ Ba', re: /thứ\s*ba|\bt3\b/i },
    { key: 'wed', short: 'T4', full: 'Thứ Tư', re: /thứ\s*tư|\bt4\b/i },
    { key: 'thu', short: 'T5', full: 'Thứ Năm', re: /thứ\s*năm|\bt5\b/i },
    { key: 'fri', short: 'T6', full: 'Thứ Sáu', re: /thứ\s*sáu|\bt6\b/i },
    { key: 'sat', short: 'T7', full: 'Thứ Bảy', re: /thứ\s*bảy|\bt7\b/i },
    { key: 'sun', short: 'CN', full: 'Chủ Nhật', re: /chủ\s*nhật|\bcn\b/i }
];

const PRE_RUN_WARMUP = [
    { name: 'Đi bộ chuyển gót–mũi chân (Heel-to-Toe Walks)', detail: '30s · 10–12 bước lăn gót lên kiễng mũi chân', sec: 30, gif: 'Heel-to-Toe Walks.gif' },
    { name: 'Đá lăng chân trước–sau (Leg Swings)', detail: '10 lần/chân · làm nóng hông & gân kheo', gif: 'Front-to-Back Leg Swings.gif' },
    { name: 'Đá lăng chân ngang (Side Leg Swings)', detail: '10 lần/chân · mở khớp hông & mông nhỡ', gif: 'Side-to-Side Leg Swings.gif' },
    { name: 'Bước chùng xoay thân (Walking Lunge + Twist)', detail: '5–6 bước/bên · mở hông & cột sống', gif: 'Walking Lunge with Twist.gif' },
    { name: 'Nâng gối nhẹ / Gót chạm mông tại chỗ', detail: '25s nhẹ nhàng · đánh thức cadence', sec: 25, gif: 'High Knees and Butt Kicks.gif' }
];

const POST_RUN_STRETCH = [
    { name: 'Giãn bắp chân tựa tường (Thẳng gối)', detail: '30s/bên · bắp chân nông (Gastrocnemius)', sec: 30 },
    { name: 'Giãn bắp chân tựa tường (Chùng gối sau)', detail: '30s/bên · bắp chân sâu (Soleus) & gân Achilles', sec: 30, gif: 'Wall Calf Stretch (Bent Knee).gif' },
    { name: 'Giãn cơ đùi trước (Standing Quad Stretch)', detail: '35s/bên · giữ 2 gối sát nhau, đẩy nhẹ hông', sec: 35, gif: 'Standing Quad Stretch.gif' },
    { name: 'Giãn gân kheo đứng (Hamstring Stretch)', detail: '35s/bên · lưng thẳng, gập từ khớp hông', sec: 35, gif: 'Standing Hamstring Stretch.gif' },
    { name: 'Giãn cơ gấp hông quỳ 1 gối (Hip Flexor)', detail: '45s/bên · siết nhẹ mông bên chân quỳ', sec: 45, gif: 'Kneeling Hip Flexor Stretch.gif' },
    { name: 'Giãn mông & cơ hình lê (Figure-4 Glute)', detail: '45s/bên · xả căng cơ mông sau chạy', sec: 45, gif: 'Figure-4 Glute Stretch.gif' }
];

// 1-to-1 bodyweight swaps for banded exercises (matching strength-guide.md)
const BODYWEIGHT_SWAPS = {
    1: { num: 14, name: 'Wall Angels', equipment: 'Bodyweight + Tường', reps: '1 hiệp × 10–12 lần (ép sát tường)', gif: 'Wall Angels.gif' },
    3: { num: 15, name: 'Prone W-Raise', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 12–15 lần (giữ đỉnh 2s)', gif: 'Prone W-Raise.gif' },
    4: { num: 16, name: 'Prone Lat Sweep (Swimmer)', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 10–12 lần (quét chậm 3s + giữ 2s)', gif: 'Prone Lat Sweep (Swimmer).gif' },
    5: { num: 17, name: 'Prone Cobra Row', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 12–15 lần (giữ đỉnh 2–3s)', gif: 'Prone Cobra Row.gif' },
    6: { num: 18, name: 'Reverse Snow Angels', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 10–12 lần (chậm 4s/lần)', gif: 'Reverse Snow Angels.gif' },
    7: { num: 19, name: 'Side-Lying Hip Abduction', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 15 lần/bên (giữ đỉnh 2s)', gif: 'Side-Lying Hip Abduction.gif' },
    9: { num: 20, name: 'Dead Bug (Hạ Chậm 3 Giây)', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 10 lần/bên (hạ chậm 3s)', gif: 'Dead Bug (Hạ Chậm 3 Giây).gif' },
    10: { num: 21, name: 'Bird-Dog (Giữ Tĩnh 3 Giây)', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 10 lần/bên (giữ cứng 3–5s)', gif: 'Bird-Dog (Giữ Tĩnh 3 Giây).gif' },
    11: { num: 22, name: 'Side Plank', equipment: 'Bodyweight (Thảm)', reps: '3 hiệp × 25–40 giây/bên', gif: 'Side Plank.gif' },
    warmup_walk: { num: 23, name: 'Standing Hip Hike', equipment: 'Bodyweight', reps: '1 hiệp × 10 lần/bên (giữ đỉnh 1–2s)', gif: 'Standing Hip Hike.gif' }
};

let exerciseGuidesPromise = null;

function loadExerciseGuides() {
    if (!exerciseGuidesPromise) {
        exerciseGuidesPromise = fetch('/api/document?path=running%2Fcross-training%2Fexercise-library.md')
            .then(r => r.json())
            .then(doc => {
                const guides = {};
                if (!doc?.success || !doc.html) return guides;
                const tpl = document.createElement('div');
                tpl.innerHTML = doc.html;
                const nodes = [...tpl.children];
                for (let i = 0; i < nodes.length; i++) {
                    if (nodes[i].tagName !== 'H2') continue;
                    const numMatch = nodes[i].textContent.trim().match(/^(\d+)\./);
                    if (!numMatch) continue;
                    const num = parseInt(numMatch[1], 10);
                    const frag = document.createElement('div');
                    for (let j = i + 1; j < nodes.length; j++) {
                        if (['H2', 'HR'].includes(nodes[j].tagName)) break;
                        const clone = nodes[j].cloneNode(true);
                        clone.querySelectorAll('img').forEach(img => {
                            const p = img.closest('p');
                            if (p && p.textContent.trim() === '') p.remove();
                            else img.remove();
                        });
                        // Keep instructions concise: omit redundant "Dụng cụ" and "Thay thế" bullets
                        clone.querySelectorAll(':scope > li').forEach(li => {
                            if (/^(dụng cụ|thay thế cho|🔄 thay thế)/i.test(li.textContent.trim())) li.remove();
                        });
                        if (clone.textContent.trim()) frag.append(clone);
                    }
                    if (frag.innerHTML.trim()) guides[num] = frag.innerHTML;
                }
                return guides;
            })
            .catch(() => ({}));
    }
    return exerciseGuidesPromise;
}

function matchDayKeys(text) {
    return RUNNING_DAYS.filter(d => d.re.test(text)).map(d => d.key);
}

function gifUrl(file) {
    return file ? `/running/cross-training/${encodeURIComponent(file)}` : null;
}

function findExerciseInfo(cell) {
    const map = typeof exerciseGifFiles === 'object' ? exerciseGifFiles : {};
    const link = cell.querySelector('a[href]');
    if (link) {
        const href = link.getAttribute('href') || '';
        const match = href.match(/exercise-library\.md#([^&#]+)/i) ||
            href.match(/^#doc=running%2Fcross-training%2Fexercise-library\.md#([^&#]+)/i);
        if (match) {
            const anchor = decodeURIComponent(match[1]).toLowerCase();
            const numMatch = anchor.match(/^(\d+)-/);
            const num = numMatch ? parseInt(numMatch[1], 10) : null;
            const file = map[anchor] || (num ? Object.entries(map).find(([k]) => k.startsWith(`${num}-`))?.[1] : null);
            return { num, gif: gifUrl(file) };
        }
    }
    const text = cell.textContent.toLowerCase();
    for (const [anchor, file] of Object.entries(map)) {
        const stem = file.replace(/\.gif$/i, '').toLowerCase();
        if (text.includes(stem)) {
            const numMatch = anchor.match(/^(\d+)-/);
            return { num: numMatch ? parseInt(numMatch[1], 10) : null, gif: gifUrl(file) };
        }
    }
    if (/bước ngang|lateral.*walk/i.test(text)) return { num: 24, gif: gifUrl('Lateral Band Walk.gif') };
    if (/calf raise/i.test(text)) return { num: 25, gif: gifUrl('Calf Raise.gif') };
    return { num: null, gif: null };
}

function playRestDoneBeep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
    } catch { /* ignore autoplay restrictions */ }
}

function loadRunningProgress(docPath) {
    try {
        const raw = localStorage.getItem(`running-workout:${docPath}`);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? { runs: {}, sets: {}, bodyweight: false, ...parsed } : { runs: {}, sets: {}, bodyweight: false };
    } catch {
        return { runs: {}, sets: {}, bodyweight: false };
    }
}

function saveRunningProgress(docPath, state) {
    try {
        localStorage.setItem(`running-workout:${docPath}`, JSON.stringify(state));
    } catch { /* ignore quota errors */ }
}

function parseRunningWeek(body) {
    const tables = [...body.querySelectorAll('.table-container > table')];
    const overviewTable = tables.find(t => {
        const rows = t.querySelectorAll('tbody tr');
        return rows.length === 7 && rows[0].cells.length >= 6;
    });
    if (!overviewTable) return null;

    const days = [...overviewTable.querySelectorAll('tbody tr')].map((row, idx) => {
        const c = row.cells;
        const dayText = c[0].textContent.trim();
        const matched = matchDayKeys(dayText)[0] || RUNNING_DAYS[idx]?.key || `d${idx}`;
        const meta = RUNNING_DAYS.find(d => d.key === matched) || RUNNING_DAYS[idx];
        const dateMatch = dayText.match(/(\d{1,2}\/\d{1,2})/);
        const sessionText = c[1].textContent.trim();
        const distanceText = c[2].textContent.trim();
        const isRest = /rest|nghỉ/i.test(sessionText) || distanceText === '—' || distanceText === '-';
        return {
            key: meta.key,
            short: meta.short,
            full: meta.full,
            date: dateMatch ? dateMatch[1] : '',
            session: sessionText,
            distance: distanceText,
            hrZone: c[3]?.textContent.trim() || '—',
            pace: c[4]?.textContent.trim() || '—',
            rpe: c[5]?.textContent.trim() || '—',
            notes: c[6]?.textContent.trim() || '',
            isRest,
            runDetailHtml: '',
            strength: null
        };
    });

    const byKey = new Map(days.map(d => [d.key, d]));
    const topCallout = body.querySelector('.callout');
    const noteHtml = topCallout ? topCallout.outerHTML : '';

    let section = '';
    const children = [...body.children];
    for (let i = 0; i < children.length; i++) {
        const el = children[i];
        if (el.tagName === 'H2') {
            const t = el.textContent.toLowerCase();
            if (t.includes('chi tiết từng buổi')) section = 'runs';
            else if (t.includes('giáo án bổ trợ')) section = 'strength';
            else section = '';
            continue;
        }
        if (el.tagName !== 'H3') continue;

        const headingClone = el.cloneNode(true);
        headingClone.querySelectorAll('.header-anchor').forEach(a => a.remove());
        const title = headingClone.textContent.trim();
        const matchedKeys = matchDayKeys(title);
        if (!matchedKeys.length) continue;

        const block = [];
        for (let j = i + 1; j < children.length; j++) {
            if (['H2', 'H3', 'HR'].includes(children[j].tagName)) break;
            block.push(children[j]);
        }

        if (section === 'runs') {
            const html = block.map(n => n.outerHTML).join('');
            for (const key of matchedKeys) {
                if (byKey.has(key)) byKey.get(key).runDetailHtml = html;
            }
        } else if (section === 'strength') {
            const tableNode = block.find(n => n.classList.contains('table-container'))?.querySelector('table');
            if (!tableNode) continue;
            const isOptional = /optional|tùy chọn/i.test(title);
            const exercises = [...tableNode.querySelectorAll('tbody tr')].map(row => {
                const cells = row.cells;
                const stage = cells[0]?.textContent.trim() || '';
                const nameCell = cells[1];
                const nameText = nameCell?.textContent.trim() || '';
                const equipment = cells[2]?.textContent.trim() || '';
                const reps = cells[3]?.textContent.trim() || '';
                const rest = cells[4]?.textContent.trim() || '';
                const muscle = cells[5]?.textContent.trim() || '';
                const setsMatch = reps.match(/(\d+)\s*hiệp/i);
                const setsCount = setsMatch ? Math.min(6, Math.max(1, parseInt(setsMatch[1], 10))) : 1;
                const restMatch = rest.match(/(\d+)\s*(?:giây|s\b)/i);
                const restSeconds = restMatch ? parseInt(restMatch[1], 10) : 0;
                const info = nameCell ? findExerciseInfo(nameCell) : { num: null, gif: null };
                const isLateralWalk = /bước ngang/i.test(nameText);
                return {
                    stage, name: nameText, equipment, reps, rest, muscle,
                    setsCount, restSeconds, num: info.num, gif: info.gif, isLateralWalk
                };
            });

            const sessionData = { title, isOptional, exercises };
            for (const key of matchedKeys) {
                if (byKey.has(key)) byKey.get(key).strength = sessionData;
            }
        }
    }

    return { days, noteHtml };
}

function defaultSelectedDay(days) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const todayStr = `${dd}/${mm}`;
    const byDate = days.find(d => d.date === todayStr);
    if (byDate) return byDate.key;
    const jsDayToKey = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayKey = jsDayToKey[now.getDay()];
    return days.some(d => d.key === todayKey) ? todayKey : days[0].key;
}

function resolveExerciseForMode(ex, bodyweight) {
    if (!bodyweight) return ex;
    const swap = (ex.num && BODYWEIGHT_SWAPS[ex.num]) || (ex.isLateralWalk && BODYWEIGHT_SWAPS.warmup_walk);
    if (!swap) return ex;
    return {
        ...ex,
        num: swap.num,
        name: swap.name,
        equipment: swap.equipment,
        reps: swap.reps,
        gif: gifUrl(swap.gif),
        swappedFrom: ex.name
    };
}

function renderRunningWeek({ path, body, onToggle }) {
    if (!/^running\/maf-plan\/week-.*\.md$/i.test(path)) return null;
    const data = parseRunningWeek(body);
    if (!data) return null;

    const state = loadRunningProgress(path);
    let selectedKey = defaultSelectedDay(data.days);
    let showMarkdown = false;
    let activeTimer = null;
    let guidesCache = null;

    const clearActiveTimer = () => {
        if (!activeTimer) return;
        clearInterval(activeTimer.interval);
        activeTimer.btn.classList.remove('running');
        activeTimer.btn.textContent = `⏱ ${activeTimer.seconds}s`;
        activeTimer = null;
    };

    const sourceWrap = document.createElement('div');
    sourceWrap.className = 'running-markdown-source';
    while (body.firstChild) sourceWrap.append(body.firstChild);
    sourceWrap.hidden = true;

    const hub = document.createElement('section');
    hub.className = 'running-hub';

    const toggleMode = () => {
        showMarkdown = !showMarkdown;
        hub.querySelector('.running-interactive').hidden = showMarkdown;
        sourceWrap.hidden = !showMarkdown;
        const btn = hub.querySelector('.running-mode-btn');
        btn.textContent = showMarkdown ? '✨ Chế độ Tập (Thẻ)' : '📄 Xem Markdown gốc';
        if (onToggle) onToggle();
    };

    const isStrengthDone = day => {
        if (!day.strength) return false;
        const mainEx = day.strength.exercises.filter(ex => !/khởi động|xả cơ/i.test(ex.stage));
        if (!mainEx.length) return false;
        return day.strength.exercises.every((ex, exIdx) => {
            if (/khởi động|xả cơ/i.test(ex.stage)) return true;
            for (let s = 0; s < ex.setsCount; s++) {
                if (!state.sets[`${day.key}:${exIdx}:${s}`]) return false;
            }
            return true;
        });
    };

    const hydrateGuides = async () => {
        if (!guidesCache) guidesCache = await loadExerciseGuides();
        hub.querySelectorAll('.workout-guide[data-num]').forEach(el => {
            const num = parseInt(el.dataset.num, 10);
            const target = el.querySelector('.workout-guide-body');
            if (target && guidesCache[num]) target.innerHTML = guidesCache[num];
            else if (target) el.remove();
        });
    };

    const render = () => {
        clearActiveTimer();
        const runDays = data.days.filter(d => !d.isRest);
        const runsDone = runDays.filter(d => state.runs[d.key]).length;
        const strengthDays = data.days.filter(d => d.strength);
        const strengthDone = strengthDays.filter(isStrengthDone).length;
        const day = data.days.find(d => d.key === selectedKey) || data.days[0];
        const exercises = day.strength ? day.strength.exercises.map(ex => resolveExerciseForMode(ex, state.bodyweight)) : [];

        hub.innerHTML = `
            <div class="running-toolbar">
                <div class="running-stats">
                    <span class="run-stat-pill">🏃 Chạy: <strong>${runsDone}/${runDays.length}</strong></span>
                    <span class="run-stat-pill">💪 Bổ trợ: <strong>${strengthDone}/${strengthDays.length}</strong></span>
                </div>
                <button type="button" class="running-mode-btn">${showMarkdown ? '✨ Chế độ Tập (Thẻ)' : '📄 Xem Markdown gốc'}</button>
            </div>
            <div class="running-interactive" ${showMarkdown ? 'hidden' : ''}>
                ${data.noteHtml ? `<details class="running-note-toggle"><summary>📌 Ghi chú tuần này</summary>${data.noteHtml}</details>` : ''}
                <div class="running-day-strip" role="tablist">
                    ${data.days.map(d => {
                        const done = (!d.isRest && state.runs[d.key]) || (d.isRest && d.strength && isStrengthDone(d));
                        return `<button type="button" role="tab" class="day-pill ${d.key === day.key ? 'active' : ''} ${done ? 'done' : ''}" data-day="${d.key}" aria-selected="${d.key === day.key}">
                            <span class="day-short">${escapeHtml(d.short)}</span>
                            ${d.date ? `<span class="day-date">${escapeHtml(d.date)}</span>` : ''}
                            <span class="day-tag">${d.isRest ? 'Nghỉ' : escapeHtml(d.distance.replace(/\s*✅/g, ''))}${d.strength ? ' · 💪' : ''}</span>
                        </button>`;
                    }).join('')}
                </div>

                <div class="running-day-card ${day.isRest ? 'is-rest' : ''}">
                    <div class="run-card-head">
                        <div>
                            <div class="run-card-kicker">${escapeHtml(day.full)}${day.date ? ` · ${escapeHtml(day.date)}` : ''}</div>
                            <h2 class="run-card-title">${escapeHtml(day.session)}</h2>
                        </div>
                        ${!day.isRest ? `
                            <label class="run-done-check">
                                <input type="checkbox" ${state.runs[day.key] ? 'checked' : ''}>
                                <span>Đã chạy xong</span>
                            </label>` : ''}
                    </div>
                    ${!day.isRest ? `
                        <div class="run-metrics">
                            <div class="run-metric"><span>Cự ly</span><strong>${escapeHtml(day.distance)}</strong></div>
                            <div class="run-metric"><span>Nhịp tim</span><strong>${escapeHtml(day.hrZone)}</strong></div>
                            <div class="run-metric"><span>Pace</span><strong>${escapeHtml(day.pace)}</strong></div>
                            <div class="run-metric"><span>RPE</span><strong>${escapeHtml(day.rpe)}</strong></div>
                        </div>` : ''}
                    ${day.notes ? `<p class="run-card-note">${escapeHtml(day.notes)}</p>` : ''}
                    ${day.runDetailHtml ? `<div class="run-card-details">${day.runDetailHtml}</div>` : ''}
                    ${!day.isRest ? `
                        <div class="run-stretch-grid">
                            <details class="run-stretch-box">
                                <summary>🔥 Khởi động động trước chạy (5p)</summary>
                                <ul class="run-stretch-list">
                                    ${PRE_RUN_WARMUP.map(item => `
                                        <li class="run-stretch-item">
                                            <div class="run-stretch-row">
                                                <label><input type="checkbox"> <span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.detail)}</small></span></label>
                                                <div class="run-stretch-btns">
                                                    ${item.gif ? `<button type="button" class="exercise-gif-btn stretch-gif-btn" data-gif="${escapeHtml(item.gif)}" aria-expanded="false">GIF</button>` : ''}
                                                    ${item.sec ? `<button type="button" class="rest-timer-btn" data-sec="${item.sec}">⏱ ${item.sec}s</button>` : ''}
                                                </div>
                                            </div>
                                            ${item.gif ? `<div class="stretch-gif-preview" hidden></div>` : ''}
                                        </li>`).join('')}
                                </ul>
                            </details>
                            <details class="run-stretch-box">
                                <summary>🧊 Giãn cơ tĩnh sau chạy (5–8p)</summary>
                                <ul class="run-stretch-list">
                                    ${POST_RUN_STRETCH.map(item => `
                                        <li class="run-stretch-item">
                                            <div class="run-stretch-row">
                                                <label><input type="checkbox"> <span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.detail)}</small></span></label>
                                                <div class="run-stretch-btns">
                                                    ${item.gif ? `<button type="button" class="exercise-gif-btn stretch-gif-btn" data-gif="${escapeHtml(item.gif)}" aria-expanded="false">GIF</button>` : ''}
                                                    ${item.sec ? `<button type="button" class="rest-timer-btn" data-sec="${item.sec}">⏱ ${item.sec}s</button>` : ''}
                                                </div>
                                            </div>
                                            ${item.gif ? `<div class="stretch-gif-preview" hidden></div>` : ''}
                                        </li>`).join('')}
                                </ul>
                                <a class="run-stretch-more" href="#doc=running%2Fmobility-routine.md">Xem hướng dẫn chi tiết &amp; bài phục hồi 15p →</a>
                            </details>
                        </div>` : ''}
                </div>

                ${day.strength ? `
                    <div class="strength-section">
                        <div class="strength-head">
                            <div class="strength-head-title">
                                <span class="strength-badge ${day.strength.isOptional ? 'optional' : 'core'}">
                                    ${day.strength.isOptional ? '⭐ Optional' : '🔒 Buổi Chính'}
                                </span>
                                <h3>${escapeHtml(day.strength.title.replace(/^[^\p{L}\p{N}]+/u, ''))}</h3>
                            </div>
                            <button type="button" class="bw-toggle-btn ${state.bodyweight ? 'active' : ''}" aria-pressed="${state.bodyweight}">
                                🧳 ${state.bodyweight ? 'Đang bật: Không dụng cụ' : 'Chế độ Không dụng cụ'}
                            </button>
                        </div>
                        <div class="workout-grid">
                            ${exercises.map((ex, exIdx) => `
                                <article class="workout-card">
                                    ${ex.gif ? `
                                        <div class="workout-gif-wrap">
                                            <img src="${ex.gif}" alt="${escapeHtml(ex.name)}" loading="lazy">
                                        </div>` : ''}
                                    <div class="workout-body">
                                        <div class="workout-top">
                                            <span class="workout-stage">${escapeHtml(ex.stage)}</span>
                                            ${ex.equipment && ex.equipment !== '—' ? `<span class="workout-equip">${escapeHtml(ex.equipment)}</span>` : ''}
                                        </div>
                                        <h4 class="workout-name">${escapeHtml(ex.name)}</h4>
                                        ${ex.swappedFrom ? `<div class="workout-swap-note">Thay cho: ${escapeHtml(ex.swappedFrom)}</div>` : ''}
                                        <p class="workout-reps">${escapeHtml(ex.reps)}</p>
                                        ${ex.muscle ? `<p class="workout-muscle">${escapeHtml(ex.muscle)}</p>` : ''}
                                        ${ex.num ? `
                                            <details class="workout-guide" data-num="${ex.num}">
                                                <summary>📖 Hướng dẫn tập & lỗi cần tránh</summary>
                                                <div class="workout-guide-body">Đang tải hướng dẫn...</div>
                                            </details>` : ''}
                                        <div class="workout-controls">
                                            <div class="workout-sets">
                                                ${Array.from({ length: ex.setsCount }, (_, s) => {
                                                    const k = `${day.key}:${exIdx}:${s}`;
                                                    const checked = Boolean(state.sets[k]);
                                                    return `<button type="button" class="set-pill ${checked ? 'done' : ''}" data-set="${k}">H${s + 1}</button>`;
                                                }).join('')}
                                            </div>
                                            ${ex.restSeconds > 0 ? `<button type="button" class="rest-timer-btn" data-sec="${ex.restSeconds}">⏱ ${ex.restSeconds}s</button>` : ''}
                                        </div>
                                    </div>
                                </article>`).join('')}
                        </div>
                    </div>` : `
                    <div class="strength-empty">
                        <span>🧘 Hôm nay không có bài tập bổ trợ — tập trung chạy đúng nhịp tim & hồi phục.</span>
                    </div>`}
            </div>
        `;

        hub.querySelector('.running-mode-btn').onclick = toggleMode;
        hub.querySelectorAll('.day-pill').forEach(btn => {
            btn.onclick = () => {
                selectedKey = btn.dataset.day;
                render();
            };
        });
        const bwBtn = hub.querySelector('.bw-toggle-btn');
        if (bwBtn) {
            bwBtn.onclick = () => {
                state.bodyweight = !state.bodyweight;
                saveRunningProgress(path, state);
                render();
            };
        }
        const runCheckbox = hub.querySelector('.run-done-check input');
        if (runCheckbox) {
            runCheckbox.onchange = e => {
                state.runs[day.key] = e.target.checked;
                saveRunningProgress(path, state);
                render();
            };
        }
        hub.querySelectorAll('.set-pill').forEach(btn => {
            btn.onclick = () => {
                const k = btn.dataset.set;
                state.sets[k] = !state.sets[k];
                saveRunningProgress(path, state);
                btn.classList.toggle('done', state.sets[k]);
                const doneCount = data.days.filter(d => d.strength).filter(isStrengthDone).length;
                const stat = hub.querySelectorAll('.run-stat-pill strong')[1];
                if (stat) stat.textContent = `${doneCount}/${strengthDays.length}`;
            };
        });
        hub.querySelectorAll('.stretch-gif-btn').forEach(btn => {
            btn.onclick = () => {
                const item = btn.closest('.run-stretch-item');
                const preview = item?.querySelector('.stretch-gif-preview');
                if (!preview) return;
                const open = preview.hidden;
                if (open && !preview.childElementCount) {
                    const img = document.createElement('img');
                    img.src = gifUrl(btn.dataset.gif);
                    img.alt = btn.dataset.gif.replace(/\.gif$/i, '');
                    img.loading = 'lazy';
                    preview.append(img);
                }
                preview.hidden = !open;
                btn.setAttribute('aria-expanded', String(open));
                btn.classList.toggle('open', open);
            };
        });
        hub.querySelectorAll('.rest-timer-btn').forEach(btn => {
            btn.onclick = () => {
                const sec = parseInt(btn.dataset.sec, 10);
                if (activeTimer && activeTimer.btn === btn) {
                    clearActiveTimer();
                    return;
                }
                clearActiveTimer();
                let remain = sec;
                btn.classList.add('running');
                btn.textContent = `⏱ ${remain}s`;
                const interval = setInterval(() => {
                    remain -= 1;
                    if (remain <= 0) {
                        clearInterval(interval);
                        activeTimer = null;
                        btn.classList.remove('running');
                        btn.textContent = '✅ Xong!';
                        playRestDoneBeep();
                        setTimeout(() => {
                            if (btn.textContent === '✅ Xong!') btn.textContent = `⏱ ${sec}s`;
                        }, 2500);
                    } else {
                        btn.textContent = `⏱ ${remain}s`;
                    }
                }, 1000);
                activeTimer = { btn, seconds: sec, interval };
            };
        });
        hydrateGuides();
    };

    render();
    body.append(hub, sourceWrap);
    return clearActiveTimer;
}

// Live Garmin / Intervals.icu Sync Dashboard inside the Running tab
function setupIntervalsSync(showToast, chat) {
    const panel = document.getElementById('intervals-sync-panel');
    if (!panel) return;
    const syncBtn = document.getElementById('intervals-sync-btn');
    const aiBtn = document.getElementById('intervals-ai-btn');
    const statusEl = document.getElementById('intervals-status');
    const kpisEl = document.getElementById('intervals-kpis');
    const chartsEl = document.getElementById('intervals-charts');
    const listEl = document.getElementById('intervals-activities');
    const CACHE_KEY = 'stride:intervals:v1';
    let currentData = null;

    const fmtPace = sec => {
        if (!sec || !Number.isFinite(sec)) return '—';
        const m = Math.floor(sec / 60);
        const s = Math.round(sec % 60);
        return `${m}:${String(s).padStart(2, '0')}/km`;
    };
    const fmtDur = sec => {
        if (!sec) return '—';
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        return h ? `${h}h${String(m).padStart(2, '0')}p` : `${m}p`;
    };
    const sportIcon = type => /run/i.test(type) ? '🏃' : /ride|cycl/i.test(type) ? '🚴' : /swim/i.test(type) ? '🏊' : '💪';
    const weatherIcon = code => {
        if (code == null) return '🌡️';
        if (code === 0) return '☀️';
        if (code <= 3) return '⛅';
        if (code <= 48) return '🌫️';
        if (code <= 67) return '🌧️';
        if (code <= 82) return '🌦️';
        return '⛈️';
    };
    const weatherText = w => {
        if (!w || w.tempC == null) return '';
        const parts = [`${weatherIcon(w.code)} ${w.tempC}°C`];
        if (w.humidity != null) parts.push(`💧${w.humidity}%`);
        if (w.windKmh != null) parts.push(`💨${w.windKmh}km/h`);
        return parts.join(' · ');
    };

    function render(data) {
        if (!data || !data.summary) return;
        currentData = data;
        const s = data.summary;
        const synced = data.syncedAt ? new Date(data.syncedAt).toLocaleString('vi-VN') : '';
        statusEl.textContent = synced ? `Đồng bộ gần nhất: ${synced}` : 'Đã đồng bộ dữ liệu Garmin.';

        let hrvTone = '';
        let hrvHint = 'Chưa có HRV';
        if (s.latestHrv != null) {
            if (s.latestHrv >= 50) { hrvTone = 'good'; hrvHint = 'Balanced · Đủ chuẩn tập'; }
            else if (s.latestHrv >= 45) { hrvTone = 'warn'; hrvHint = 'Low · Giảm nhẹ 2 hiệp'; }
            else { hrvTone = 'bad'; hrvHint = 'Thấp · Ưu tiên hồi phục'; }
        }

        const sleepStr = s.latestSleepSec ? `${(s.latestSleepSec / 3600).toFixed(1)}h` : '—';
        const weightStr = s.latestWeight != null ? `${s.latestWeight} kg` : '—';
        const rhrStr = s.latestRhr != null ? `${s.latestRhr} bpm` : '—';

        kpisEl.innerHTML = `
            <div class="intervals-kpi">
                <span class="ik-label">Chạy tuần này</span>
                <strong class="ik-val">${s.weekKm} km</strong>
                <small>7 ngày gần nhất: ${s.last7Km} km</small>
            </div>
            <div class="intervals-kpi ${hrvTone}">
                <span class="ik-label">HRV mới nhất</span>
                <strong class="ik-val">${s.latestHrv != null ? `${s.latestHrv} ms` : '—'}</strong>
                <small>${s.avgHrv7 != null ? `TB 7 ngày: ${s.avgHrv7} ms · ` : ''}${hrvHint}</small>
            </div>
            <div class="intervals-kpi">
                <span class="ik-label">MAF Pace (≤149 bpm)</span>
                <strong class="ik-val">${fmtPace(s.mafAvgPaceSec)}</strong>
                <small>Mục tiêu Checkpoint T4: ~6:25–6:35</small>
            </div>
            <div class="intervals-kpi">
                <span class="ik-label">Cân nặng · RHR · Ngủ</span>
                <strong class="ik-val">${weightStr}</strong>
                <small>RHR: ${rhrStr} · Ngủ: ${sleepStr}</small>
            </div>
        `;
        kpisEl.hidden = false;

        if (chartsEl) {
            const hrvPts = (Array.isArray(data.wellness) ? data.wellness : [])
                .filter(w => w.hrv != null)
                .slice(0, 14)
                .reverse();
            const weeks = Array.isArray(data.weeklyTotals) ? data.weeklyTotals : [];
            const cards = [];

            if (hrvPts.length >= 2) {
                const W = 320, H = 115, padL = 26, padR = 10, padT = 14, padB = 22;
                const vals = hrvPts.map(p => p.hrv);
                const minV = Math.min(30, ...vals) - 3;
                const maxV = Math.max(60, ...vals) + 3;
                const xOf = i => padL + (i / (hrvPts.length - 1)) * (W - padL - padR);
                const yOf = v => padT + ((maxV - v) / (maxV - minV)) * (H - padT - padB);
                const poly = hrvPts.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.hrv).toFixed(1)}`).join(' ');
                const y50 = yOf(50).toFixed(1);
                const y45 = yOf(45).toFixed(1);
                const dots = hrvPts.map((p, i) => {
                    const cx = xOf(i).toFixed(1), cy = yOf(p.hrv).toFixed(1);
                    const fill = p.hrv >= 50 ? '#08776b' : p.hrv >= 45 ? '#d97706' : '#dc2626';
                    return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${fill}"><title>${p.date}: ${p.hrv} ms</title></circle>`;
                }).join('');
                const firstLbl = hrvPts[0].date.slice(5).replace('-', '/');
                const lastLbl = hrvPts.at(-1).date.slice(5).replace('-', '/');
                cards.push(`
                    <div class="intervals-chart-card">
                        <div class="ic-head"><span>📈 HRV ${hrvPts.length} ngày gần nhất</span><small>Mốc 50ms / 45ms</small></div>
                        <svg viewBox="0 0 ${W} ${H}" class="ic-svg" role="img" aria-label="Biểu đồ HRV">
                            <line x1="${padL}" y1="${y50}" x2="${W - padR}" y2="${y50}" stroke="#08776b" stroke-dasharray="3 3" stroke-opacity="0.5"/>
                            <text x="2" y="${Number(y50) + 3}" font-size="9" fill="#08776b">50</text>
                            <line x1="${padL}" y1="${y45}" x2="${W - padR}" y2="${y45}" stroke="#d97706" stroke-dasharray="3 3" stroke-opacity="0.45"/>
                            <text x="2" y="${Number(y45) + 3}" font-size="9" fill="#d97706">45</text>
                            <polyline fill="none" stroke="var(--accent, #08776b)" stroke-width="2" points="${poly}"/>
                            ${dots}
                            <text x="${padL}" y="${H - 4}" font-size="9" fill="var(--muted, #888)">${firstLbl}</text>
                            <text x="${W - padR}" y="${H - 4}" font-size="9" text-anchor="end" fill="var(--muted, #888)">${lastLbl}</text>
                        </svg>
                    </div>
                `);
            }

            if (weeks.some(w => w.km > 0)) {
                const W = 320, H = 115, padL = 8, padR = 8, padT = 18, padB = 22;
                const maxKm = Math.max(10, ...weeks.map(w => w.km));
                const slot = (W - padL - padR) / weeks.length;
                const barW = Math.max(16, slot * 0.56);
                const bars = weeks.map((w, i) => {
                    const h = Math.max(2, (w.km / maxKm) * (H - padT - padB));
                    const x = padL + i * slot + (slot - barW) / 2;
                    const y = H - padB - h;
                    const isCur = i === weeks.length - 1;
                    return `
                        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4"
                              fill="${isCur ? '#08776b' : 'color-mix(in srgb, var(--accent, #08776b) 42%, transparent)'}"/>
                        <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" font-size="9.5" font-weight="700" text-anchor="middle" fill="var(--title, #222)">${w.km}</text>
                        <text x="${(x + barW / 2).toFixed(1)}" y="${H - 5}" font-size="9" text-anchor="middle" fill="var(--muted, #888)">${w.label}</text>
                    `;
                }).join('');
                cards.push(`
                    <div class="intervals-chart-card">
                        <div class="ic-head"><span>📊 Km chạy 6 tuần gần nhất</span><small>T2 – CN</small></div>
                        <svg viewBox="0 0 ${W} ${H}" class="ic-svg" role="img" aria-label="Biểu đồ km chạy theo tuần">${bars}</svg>
                    </div>
                `);
            }

            if (cards.length) {
                chartsEl.innerHTML = cards.join('');
                chartsEl.hidden = false;
            } else {
                chartsEl.hidden = true;
            }
        }

        const acts = Array.isArray(data.activities) ? data.activities.slice(0, 10) : [];
        if (acts.length) {
            listEl.innerHTML = `
                <div class="intervals-list-head">Hoạt động gần đây (${acts.length})</div>
                <div class="intervals-rows">
                    ${acts.map(a => {
                        const hrClass = a.isRun && a.avgHr ? (a.avgHr <= 147 ? 'hr-ok' : a.avgHr <= 152 ? 'hr-mid' : 'hr-high') : '';
                        const w = a.weather;
                        const wClass = w?.tempC != null ? (w.tempC <= 22 ? 'w-cool' : w.tempC <= 27 ? 'w-warm' : 'w-hot') : '';
                        const wTip = w?.feelsC != null ? `Cảm giác như ${w.feelsC}°C` : '';
                        return `<div class="intervals-row">
                            <span class="ir-date">${escapeHtml(a.date.slice(5).replace('-', '/'))}</span>
                            <span class="ir-name">${sportIcon(a.type)} ${escapeHtml(a.name)}</span>
                            <span class="ir-stat"><strong>${a.distanceKm} km</strong> · ${fmtDur(a.movingSec)}</span>
                            <span class="ir-stat">${a.paceSecPerKm ? fmtPace(a.paceSecPerKm) : escapeHtml(a.type)}</span>
                            <span class="ir-stat ${hrClass}">${a.avgHr != null ? `❤️ ${a.avgHr}` : '—'}${a.cadence ? ` · 👟 ${a.cadence}` : ''}</span>
                            <span class="ir-weather ${wClass}" title="${escapeHtml(wTip)}">${w ? escapeHtml(weatherText(w)) : '—'}</span>
                        </div>`;
                    }).join('')}
                </div>
            `;
            listEl.hidden = false;
        } else {
            listEl.hidden = true;
        }
        aiBtn.hidden = false;
    }

    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (cached) render(cached);
    } catch { /* ignore */ }

    // Load persisted D1 history immediately across devices (no external Intervals.icu call)
    fetch('/api/running/intervals')
        .then(r => r.ok ? r.json() : null)
        .then(data => {
            if (data?.success && (data.activities?.length || data.wellness?.length)) {
                try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
                render(data);
            }
        })
        .catch(() => {});

    syncBtn.onclick = async () => {
        syncBtn.disabled = true;
        syncBtn.textContent = '⏳ Đang đồng bộ...';
        try {
            const res = await fetch('/api/running/intervals?sync=1&days=42');
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                if (data.unconfigured) {
                    statusEl.textContent = 'Chưa đặt INTERVALS_API_KEY trong Cloudflare Worker Secrets.';
                    showToast?.('Hãy thêm INTERVALS_API_KEY vào Cloudflare Secrets rồi thử lại.');
                } else {
                    statusEl.textContent = data.error || 'Không thể đồng bộ Intervals.icu.';
                    showToast?.(data.error || 'Lỗi đồng bộ Intervals.icu.');
                }
                return;
            }
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
            render(data);
            const up = data.upserted;
            showToast?.(up
                ? `Đã đồng bộ & lưu D1 (${up.activities} buổi tập, ${up.wellness} ngày sức khỏe)!`
                : `Đã đồng bộ ${data.activities?.length || 0} hoạt động từ Garmin / Intervals.icu!`);
        } catch (err) {
            statusEl.textContent = `Lỗi kết nối: ${err.message}`;
            showToast?.(`Lỗi kết nối Intervals.icu: ${err.message}`);
        } finally {
            syncBtn.disabled = false;
            syncBtn.textContent = '🔄 Đồng bộ Garmin';
        }
    };

    aiBtn.onclick = () => {
        if (!currentData) return;
        const s = currentData.summary;
        const recent = (currentData.activities || []).slice(0, 7)
            .map(a => {
                const w = a.weather;
                const wStr = w ? ` | Thời tiết: ${w.tempC}°C${w.feelsC != null ? ` (cảm giác ${w.feelsC}°C)` : ''}, ẩm ${w.humidity ?? 'N/A'}%, gió ${w.windKmh ?? 'N/A'} km/h` : '';
                return `- ${a.date} | ${a.type} | ${a.name} | ${a.distanceKm} km | ${a.paceSecPerKm ? fmtPace(a.paceSecPerKm) : fmtDur(a.movingSec)} | AvgHR: ${a.avgHr ?? 'N/A'} | Cadence: ${a.cadence ?? 'N/A'}${wStr}`;
            })
            .join('\n');
        const hrvLine = (currentData.wellness || []).slice(0, 7)
            .filter(w => w.hrv != null)
            .map(w => `${w.date}: ${w.hrv}ms`)
            .join(', ');
        chat?.(`Hãy đóng vai HLV chạy bộ MAF (trần nhịp tim 147 bpm, mục tiêu Danang International Marathon Half Marathon Sub-2:00 ~5:35–5:38/km vào Chủ nhật 21/03/2027) và đánh giá nhanh dữ liệu Garmin/Intervals.icu + thời tiết thực tế tại vị trí chạy vừa đồng bộ của tôi:\n\n- Chạy tuần này: ${s.weekKm} km (7 ngày gần nhất: ${s.last7Km} km)\n- MAF Pace (≤149 bpm): ${fmtPace(s.mafAvgPaceSec)}\n- HRV mới nhất: ${s.latestHrv ?? 'N/A'} ms (TB 7 ngày: ${s.avgHrv7 ?? 'N/A'} ms) [${hrvLine || 'N/A'}]\n- RHR: ${s.latestRhr ?? 'N/A'} bpm | Cân nặng: ${s.latestWeight ?? 'N/A'} kg\n\nHoạt động gần đây (kèm nhiệt độ, độ ẩm, tốc độ gió tại địa điểm chạy):\n${recent}\n\nNhận xét ngắn gọn 3 ý:\n1. Hiệu quả nền hiếu khí MAF (có hiệu chỉnh theo nhiệt độ/độ ẩm/gió)\n2. Tình trạng hồi phục (HRV)\n3. Gợi ý cụ thể cho buổi chạy tiếp theo`);
    };
}
