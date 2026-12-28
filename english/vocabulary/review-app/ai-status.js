function aiLabel(result) {
    if (!result?.provider) return '';
    const name = result.provider === 'groq' ? 'Groq'
        : `Gemini${result.credential === 'paid' ? ' Pay' : result.credential === 'free' ? ' Free' : ''}`;
    return `${name}${result.model ? ` · ${result.model}` : ''}${result.fallback ? ' · dự phòng' : ''}` +
        (result.attempts > 1 ? ` · ${result.attempts} lượt gọi` : '');
}

let selectedAIModel = '';
try { selectedAIModel = localStorage.getItem('ai:preferred-model') || ''; } catch {}
function preferredAIModel() { return selectedAIModel; }
let knownAIModels = [];
function bindAIModelSelect(select) {
    select.replaceChildren(new Option('Tự động theo tác vụ', ''),
        ...knownAIModels.map(model => new Option(model.name, model.id)));
    select.value = selectedAIModel;
    select.onchange = () => {
        selectedAIModel = select.value;
        try { localStorage.setItem('ai:preferred-model', selectedAIModel); } catch {}
        for (const other of document.querySelectorAll('[data-ai-model]')) other.value = selectedAIModel;
    };
}
function configureAIModels(data) {
    knownAIModels = Array.isArray(data.supportedModels) ? data.supportedModels : [];
    if (!knownAIModels.some(model => model.id === selectedAIModel)) selectedAIModel = '';
    for (const select of document.querySelectorAll('[data-ai-model]')) bindAIModelSelect(select);
}
