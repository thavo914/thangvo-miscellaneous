// Align words so a single missed word doesn't shift the rest of the sentence.
function compareDictation(attempt, answer) {
    const words = text => text.toLowerCase().replaceAll('’', "'").match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) || [];
    const heard = words(attempt);
    const expected = words(answer);
    if (!heard.length || !expected.length) return '';

    const lengths = Array.from({ length: heard.length + 1 }, () => new Uint16Array(expected.length + 1));
    for (let i = 1; i <= heard.length; i++) {
        for (let j = 1; j <= expected.length; j++) {
            lengths[i][j] = heard[i - 1] === expected[j - 1]
                ? lengths[i - 1][j - 1] + 1
                : Math.max(lengths[i - 1][j], lengths[i][j - 1]);
        }
    }
    const missing = [], extra = [];
    let i = heard.length, j = expected.length;
    while (i || j) {
        if (i && j && heard[i - 1] === expected[j - 1]) {
            i--;
            j--;
        } else if (!j || (i && lengths[i - 1][j] >= lengths[i][j - 1])) {
            extra.unshift(heard[--i]);
        } else {
            missing.unshift(expected[--j]);
        }
    }
    return [
        missing.length && `Cần thêm: ${missing.join(' · ')}`,
        extra.length && `Cần bỏ: ${extra.join(' · ')}`
    ].filter(Boolean).join('\n') || 'Đúng từng từ!';
}

function setupDictation(askCoach, showToast) {
    const attempt = document.getElementById('dictation-attempt');
    const answer = document.getElementById('dictation-answer');
    const result = document.getElementById('dictation-result');
    const saved = document.getElementById('dictation-saved');

    function compare() {
        result.textContent = compareDictation(attempt.value, answer.value);
    }

    function renderEntries() {
        const entries = learningStore.entries('dict:').reverse().map(([answer, attempt]) => ({ answer, attempt }));
        saved.textContent = entries.length ? '' : 'Chưa có câu nào.';
        for (const entry of entries) {
            const row = document.createElement('div');
            const open = document.createElement('button');
            open.textContent = entry.attempt;
            open.onclick = () => {
                attempt.value = entry.attempt;
                answer.value = entry.answer;
                compare();
                attempt.focus();
            };
            const remove = document.createElement('button');
            remove.textContent = 'Xóa';
            remove.onclick = () => {
                learningStore.set(`dict:${entry.answer}`, null);
                renderEntries();
            };
            row.append(open, remove);
            saved.append(row);
        }
    }

    attempt.oninput = answer.oninput = compare;
    document.getElementById('dictation-clear').onclick = () => {
        attempt.value = answer.value = '';
        compare();
        attempt.focus();
    };
    document.getElementById('dictation-save').onclick = () => {
        const entry = { attempt: attempt.value.trim(), answer: answer.value.trim() };
        if (!entry.attempt || !entry.answer) return showToast('Nhập cả câu nghe được và đáp án.');
        learningStore.set(`dict:${entry.answer}`, entry.attempt);
        renderEntries();
    };
    document.getElementById('dictation-coach').onclick = () => {
        if (!attempt.value.trim() || !answer.value.trim()) return showToast('Nhập cả câu nghe được và đáp án.');
        askCoach(`Review this TOEIC dictation with me. Explain the main difference in Vietnamese.
What I heard: ${attempt.value.trim()}
Transcript: ${answer.value.trim()}
Show the core meaning, then split the transcript into short sound blocks with /. Point out one useful verb or time phrase. You only have text, so label possible listening causes as guesses. Ask me one follow-up question in English so I can reuse the phrase.`);
    };
    renderEntries();
    setupToeicSchedule(showToast);
}

// Daily TOEIC Part 3 & 4 Scheduler (4 Dictation + 4 Listen-Only, 2 new free lessons/day)
// Interleaved DailyDictation order: Conv 1-9 -> ST 1-9 -> Conv 11-19 -> ST 11-19 ... (skips Pro 10, 20, ...)
function buildToeicFreeList() {
    const list = [];
    for (let block = 0; block < 30; block++) {
        const base = block * 10;
        for (let i = 1; i <= 9; i++) list.push(`Conversation ${base + i}`);
        for (let i = 1; i <= 9; i++) list.push(`Short Talk ${base + i}`);
    }
    return list;
}

function setupToeicSchedule(showToast) {
    const panel = document.getElementById('toeic-schedule');
    if (!panel) return;
    const metaEl = document.getElementById('toeic-sched-meta');
    const gridEl = document.getElementById('toeic-sched-grid');
    const prevBtn = document.getElementById('toeic-sched-prev');
    const doneBtn = document.getElementById('toeic-sched-done');
    const jumpSel = document.getElementById('toeic-sched-jump');

    const FREE_LIST = buildToeicFreeList(); // 540 lessons; index 117 = Short Talk 61
    const DEFAULT_IDX = 117;
    const STORE_KEY = 'toeic:schedule';

    const load = () => {
        const saved = learningStore.get(STORE_KEY);
        const nextIdx = typeof saved?.nextIdx === 'number' && saved.nextIdx >= 0 && saved.nextIdx < FREE_LIST.length
            ? saved.nextIdx : DEFAULT_IDX;
        const checked = saved?.checked && typeof saved.checked === 'object' ? { ...saved.checked } : {};
        return { nextIdx, checked };
    };

    const state = load();
    const save = () => learningStore.set(STORE_KEY, { nextIdx: state.nextIdx, checked: state.checked });

    // Populate jump selector cleanly
    jumpSel.innerHTML = FREE_LIST.map((name, idx) => `<option value="${idx}">${name}</option>`).join('');

    function render() {
        const idx = state.nextIdx;
        const remaining = Math.max(0, FREE_LIST.length - idx);
        const estDays = Math.ceil(remaining / 2);
        const newItems = [idx, idx + 1].filter(i => i < FREE_LIST.length);
        const reDictItems = [idx - 2, idx - 1].filter(i => i >= 0);
        const listenItems = [idx - 6, idx - 5, idx - 4, idx - 3].filter(i => i >= 0);
        const allIndices = [...newItems, ...reDictItems, ...listenItems];
        const doneCount = allIndices.filter(i => state.checked[i]).length;

        metaEl.textContent = `Tiến độ hôm nay: ${doneCount}/${allIndices.length} bài · Còn ${remaining}/${FREE_LIST.length} bài Free (~${estDays} ngày)`;
        jumpSel.value = String(idx);
        prevBtn.disabled = idx <= 0;
        doneBtn.disabled = idx >= FREE_LIST.length - 1;

        const renderGroup = (title, badge, indices) => `
            <div class="toeic-sched-col">
                <div class="toeic-col-head"><span>${title}</span><small>${badge}</small></div>
                <div class="toeic-chip-list">
                    ${indices.length ? indices.map(i => {
                        const checked = Boolean(state.checked[i]);
                        return `<label class="toeic-chip ${checked ? 'checked' : ''}">
                            <input type="checkbox" data-idx="${i}" ${checked ? 'checked' : ''}>
                            <span>${FREE_LIST[i]}</span>
                        </label>`;
                    }).join('') : '<small class="toeic-empty">—</small>'}
                </div>
            </div>
        `;

        gridEl.innerHTML =
            renderGroup('✍️ Chép mới', 'Lần 1', newItems) +
            renderGroup('✍️ Chép lại', 'Lần 2', reDictItems) +
            renderGroup('🎧 Nghe lại không chữ', 'Lần 3 & 4', listenItems);

        gridEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.onchange = () => {
                const i = Number(cb.dataset.idx);
                if (cb.checked) state.checked[i] = true;
                else delete state.checked[i];
                save();
                render();
            };
        });
    }

    prevBtn.onclick = () => {
        state.nextIdx = Math.max(0, state.nextIdx - 2);
        state.checked = {};
        save();
        render();
    };

    doneBtn.onclick = () => {
        state.nextIdx = Math.min(FREE_LIST.length - 1, state.nextIdx + 2);
        state.checked = {};
        save();
        window.recordStudyActivity?.('toeic');
        render();
        showToast?.(`🎉 Xong lịch TOEIC hôm nay! Bài mới tiếp theo: ${FREE_LIST[state.nextIdx]}`);
    };

    jumpSel.onchange = () => {
        state.nextIdx = Number(jumpSel.value);
        state.checked = {};
        save();
        render();
    };

    render();
}
