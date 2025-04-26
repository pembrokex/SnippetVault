class SnippetManager {
    constructor() {
        this.snippets = JSON.parse(localStorage.getItem('snippets')) || [];
        if (this.snippets.length === 0) {
            this.loadSampleData();
        }
        this.init();
    }

    loadSampleData() {
        const samples = [
            {
                id: 1,
                title: "Array Map Example",
                language: "javascript",
                code: "const numbers = [1, 2, 3, 4, 5];\nconst doubled = numbers.map(n => n * 2);\nconsole.log(doubled); // [2, 4, 6, 8, 10]",
                tags: ["array", "map", "es6"],
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                title: "Python List Comprehension",
                language: "python",
                code: "# Create a list of squares\nsquares = [x**2 for x in range(10)]\nprint(squares)  # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]",
                tags: ["list", "comprehension", "loop"],
                createdAt: new Date().toISOString()
            }
        ];
        this.snippets = samples;
        this.saveToStorage();
    }

    init() {
        this.bindEvents();
        this.renderSnippets();
    }

    bindEvents() {
        const form = document.getElementById('snippet-form');
        const searchInput = document.getElementById('search');
        const filterSelect = document.getElementById('filter-language');
        const exportBtn = document.getElementById('export-btn');
        const importFile = document.getElementById('import-file');

        form.addEventListener('submit', (e) => this.handleSubmit(e));
        searchInput.addEventListener('input', () => this.filterSnippets());
        filterSelect.addEventListener('change', () => this.filterSnippets());
        exportBtn.addEventListener('click', () => this.exportSnippets());
        importFile.addEventListener('change', (e) => this.importSnippets(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 's':
                        e.preventDefault();
                        document.getElementById('title').focus();
                        break;
                    case 'f':
                        e.preventDefault();
                        document.getElementById('search').focus();
                        break;
                }
            }
        });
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

    copySnippet(id) {
        const snippet = this.snippets.find(s => s.id === id);
        if (snippet) {
            navigator.clipboard.writeText(snippet.code).then(() => {
                alert('Code copied to clipboard!');
            }).catch(() => {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = snippet.code;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('Code copied to clipboard!');
            });
        }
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
                        <button class="copy-btn" onclick="app.copySnippet(${snippet.id})">Copy</button>
                        <button class="delete-btn" onclick="app.deleteSnippet(${snippet.id})">Delete</button>
                    </div>
                </div>
                <div class="snippet-code ${snippet.language}">${this.highlightCode(snippet.code, snippet.language)}</div>
                <div class="snippet-tags">
                    ${snippet.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                </div>
            </div>
        `).join('');
    }

    highlightCode(code, language) {
        let highlighted = this.escapeHtml(code);

        // Basic syntax highlighting for common languages
        switch(language) {
            case 'javascript':
                highlighted = highlighted
                    .replace(/\b(function|const|let|var|if|else|for|while|return|class|extends|import|export|from|async|await)\b/g, '<span class="keyword">$1</span>')
                    .replace(/\b(true|false|null|undefined)\b/g, '<span class="literal">$1</span>')
                    .replace(/(\/\/.*$)/gm, '<span class="comment">$1</span>')
                    .replace(/(['"`])(.*?)\1/g, '<span class="string">$1$2$1</span>');
                break;
            case 'python':
                highlighted = highlighted
                    .replace(/\b(def|class|if|else|elif|for|while|return|import|from|as|try|except|finally|with|lambda|pass|break|continue)\b/g, '<span class="keyword">$1</span>')
                    .replace(/\b(True|False|None)\b/g, '<span class="literal">$1</span>')
                    .replace(/(#.*$)/gm, '<span class="comment">$1</span>')
                    .replace(/(['"`])(.*?)\1/g, '<span class="string">$1$2$1</span>');
                break;
            case 'html':
                highlighted = highlighted
                    .replace(/(&lt;\/?[^&gt;]+&gt;)/g, '<span class="html-tag">$1</span>')
                    .replace(/(&lt;!--.*?--&gt;)/g, '<span class="comment">$1</span>');
                break;
            case 'css':
                highlighted = highlighted
                    .replace(/([a-zA-Z-]+)(\s*:\s*)/g, '<span class="css-property">$1</span>$2')
                    .replace(/(\/\*.*?\*\/)/g, '<span class="comment">$1</span>')
                    .replace(/(\{|\})/g, '<span class="css-bracket">$1</span>');
                break;
        }

        return highlighted;
    }

    exportSnippets() {
        const dataStr = JSON.stringify(this.snippets, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `snippets_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }

    importSnippets(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSnippets = JSON.parse(e.target.result);

                if (!Array.isArray(importedSnippets)) {
                    alert('Invalid file format. Please select a valid snippets JSON file.');
                    return;
                }

                // Validate snippet structure
                const validSnippets = importedSnippets.filter(snippet =>
                    snippet.title && snippet.code && snippet.language
                );

                if (validSnippets.length === 0) {
                    alert('No valid snippets found in the file.');
                    return;
                }

                // Assign new IDs to prevent conflicts
                validSnippets.forEach(snippet => {
                    snippet.id = Date.now() + Math.random();
                    snippet.createdAt = snippet.createdAt || new Date().toISOString();
                    snippet.tags = snippet.tags || [];
                });

                this.snippets = [...this.snippets, ...validSnippets];
                this.saveToStorage();
                this.renderSnippets();

                alert(`Successfully imported ${validSnippets.length} snippets!`);
            } catch (error) {
                alert('Error reading file. Please make sure it\'s a valid JSON file.');
            }
        };

        reader.readAsText(file);
        event.target.value = ''; // Reset file input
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