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
function configureAIModels(data) {
    const models = Array.isArray(data.supportedModels) ? data.supportedModels : [];
    if (!models.some(model => model.id === selectedAIModel)) selectedAIModel = '';
    const controls = [...document.querySelectorAll('[data-ai-model]')];
    for (const select of controls) {
        select.replaceChildren(new Option('Tự động theo tác vụ', ''),
            ...models.map(model => new Option(model.name, model.id)));
        select.value = selectedAIModel;
        select.onchange = () => {
            selectedAIModel = select.value;
            try { localStorage.setItem('ai:preferred-model', selectedAIModel); } catch {}
            for (const other of controls) other.value = selectedAIModel;
        };
    }
}
