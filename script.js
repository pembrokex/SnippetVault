class SnippetManager {
    constructor() {
        this.snippets = JSON.parse(localStorage.getItem('snippets')) || [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderSnippets();
    }

    bindEvents() {
        const form = document.getElementById('snippet-form');
        const searchInput = document.getElementById('search');
        const filterSelect = document.getElementById('filter-language');

        form.addEventListener('submit', (e) => this.handleSubmit(e));
        searchInput.addEventListener('input', () => this.filterSnippets());
        filterSelect.addEventListener('change', () => this.filterSnippets());
    }

    handleSubmit(e) {
        e.preventDefault();

        const title = document.getElementById('title').value.trim();
        const language = document.getElementById('language').value;
        const code = document.getElementById('code').value.trim();
        const tags = document.getElementById('tags').value.split(',').map(tag => tag.trim()).filter(tag => tag);

        if (!title || !code) {
            alert('Please fill in both title and code');
            return;
        }

        const snippet = {
            id: Date.now(),
            title,
            language,
            code,
            tags,
            createdAt: new Date().toISOString()
        };

        this.snippets.push(snippet);
        this.saveToStorage();
        this.renderSnippets();
        this.clearForm();
    }

    clearForm() {
        document.getElementById('snippet-form').reset();
    }

    deleteSnippet(id) {
        if (confirm('Are you sure you want to delete this snippet?')) {
            this.snippets = this.snippets.filter(snippet => snippet.id !== id);
            this.saveToStorage();
            this.renderSnippets();
        }
    }

    saveToStorage() {
        localStorage.setItem('snippets', JSON.stringify(this.snippets));
    }

    filterSnippets() {
        const searchTerm = document.getElementById('search').value.toLowerCase();
        const selectedLanguage = document.getElementById('filter-language').value;

        let filteredSnippets = this.snippets;

        if (searchTerm) {
            filteredSnippets = filteredSnippets.filter(snippet =>
                snippet.title.toLowerCase().includes(searchTerm) ||
                snippet.code.toLowerCase().includes(searchTerm) ||
                snippet.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        if (selectedLanguage) {
            filteredSnippets = filteredSnippets.filter(snippet =>
                snippet.language === selectedLanguage
            );
        }

        this.renderSnippets(filteredSnippets);
    }

    renderSnippets(snippetsToRender = this.snippets) {
        const container = document.getElementById('snippets-container');

        if (snippetsToRender.length === 0) {
            container.innerHTML = '<div class="empty-state">No snippets found. Add your first snippet to get started!</div>';
            return;
        }

        container.innerHTML = snippetsToRender.map(snippet => `
            <div class="snippet-card">
                <div class="snippet-header">
                    <span class="snippet-title">${this.escapeHtml(snippet.title)}</span>
                    <div>
                        <span class="snippet-language">${snippet.language}</span>
                        <button class="delete-btn" onclick="app.deleteSnippet(${snippet.id})">Delete</button>
                    </div>
                </div>
                <div class="snippet-code">${this.escapeHtml(snippet.code)}</div>
                <div class="snippet-tags">
                    ${snippet.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                </div>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SnippetManager();
});