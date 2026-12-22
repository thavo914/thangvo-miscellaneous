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
    const storageKey = 'study-hub:dictation:v1';
    let entries = [];
    try {
        const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(data)) entries = data.filter(item =>
            typeof item?.attempt === 'string' && typeof item.answer === 'string');
    } catch {
        showToast('Không đọc được sổ nghe sai trên trình duyệt này.');
    }

    function compare() {
        result.textContent = compareDictation(attempt.value, answer.value);
    }

    function updateEntries(next) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
            entries = next;
            renderEntries();
        } catch {
            showToast('Không thể lưu. Kiểm tra bộ nhớ trình duyệt.');
        }
    }

    function renderEntries() {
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
            remove.onclick = () => updateEntries(entries.filter(item => item !== entry));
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
        updateEntries([entry, ...entries.filter(item => item.answer !== entry.answer)]);
    };
    document.getElementById('dictation-coach').onclick = () => {
        if (!attempt.value.trim() || !answer.value.trim()) return showToast('Nhập cả câu nghe được và đáp án.');
        askCoach(`Review this TOEIC dictation with me. Explain the main difference in Vietnamese.
What I heard: ${attempt.value.trim()}
Transcript: ${answer.value.trim()}
Show the core meaning, then split the transcript into short sound blocks with /. Point out one useful verb or time phrase. You only have text, so label possible listening causes as guesses. Ask me one follow-up question in English so I can reuse the phrase.`);
    };
    renderEntries();
}
