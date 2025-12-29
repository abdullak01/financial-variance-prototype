// Global State Management
const State = {
    selectedEntity: JSON.parse(localStorage.getItem('selectedEntity')) || { id: 'PROJ-1', name: 'OLD RIVER', level: 'PROJECT' },
    selectedPeriod: localStorage.getItem('selectedPeriod') || 'M',
    priorityThreshold: parseInt(localStorage.getItem('priorityThreshold')) || 80,
    codingErrors: JSON.parse(localStorage.getItem('codingErrors')) || [],
    varianceEdits: JSON.parse(localStorage.getItem('varianceEdits')) || {},
    opsEdits: JSON.parse(localStorage.getItem('opsEdits')) || {},
    comments: JSON.parse(localStorage.getItem('comments')) || {},
    cfoCommentary: localStorage.getItem('cfoCommentary') || '',
    
    save() {
        localStorage.setItem('selectedEntity', JSON.stringify(this.selectedEntity));
        localStorage.setItem('selectedPeriod', this.selectedPeriod);
        localStorage.setItem('priorityThreshold', this.priorityThreshold);
        localStorage.setItem('codingErrors', JSON.stringify(this.codingErrors));
        localStorage.setItem('varianceEdits', JSON.stringify(this.varianceEdits));
        localStorage.setItem('opsEdits', JSON.stringify(this.opsEdits));
        localStorage.setItem('comments', JSON.stringify(this.comments));
        localStorage.setItem('cfoCommentary', this.cfoCommentary);
    },

    reset() {
        if (confirm('Are you sure you want to reset all demo data? This will clear all edits and comments.')) {
            localStorage.clear();
            location.reload();
        }
    }
};

// Utility Functions
const formatCurrency = (num) => {
    const absNum = Math.abs(num);
    const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(absNum);
    return num < 0 ? `(${formatted})` : formatted;
};

const formatPercent = (num) => {
    return (num * 100).toFixed(1) + '%';
};

// Data Fetching
async function fetchData(path) {
    try {
        const response = await fetch(path);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (err) {
        console.error('Error fetching data:', err);
        const content = document.getElementById('content');
        if (content) {
            content.innerHTML = `<div style="padding: 2rem; color: #ef4444; background: #fee2e2; border-radius: 8px; border: 1px solid #f87171;">
                <strong>Error loading data:</strong> ${err.message}. Please ensure the mock files exist in the /mocks folder.
            </div>`;
        }
        return null;
    }
}

// Sidebar Hierarchy
let fullTreeData = null;

async function initSidebar() {
    fullTreeData = await fetchData('mocks/entities_tree.json');
    const treeContainer = document.getElementById('hierarchy-tree');
    const searchInput = document.querySelector('.hierarchy-search input');
    
    if (!treeContainer || !fullTreeData) return;

    renderTree(fullTreeData.roots, treeContainer);

    if (searchInput) {
        searchInput.oninput = (e) => {
            const term = e.target.value.toLowerCase();
            treeContainer.innerHTML = '';
            const filtered = filterTree(fullTreeData.roots, term);
            renderTree(filtered, treeContainer, term !== '');
        };
    }
}

function filterTree(nodes, term) {
    return nodes.map(node => {
        const children = node.children ? filterTree(node.children, term) : null;
        const matches = node.name.toLowerCase().includes(term);
        if (matches || (children && children.length > 0)) {
            return { ...node, children };
        }
        return null;
    }).filter(n => n !== null);
}

function renderTree(nodes, container, forceExpand = false) {
    nodes.forEach(node => {
        const div = document.createElement('div');
        div.className = 'tree-node';
        
        const label = document.createElement('div');
        label.className = 'tree-label';
        if (State.selectedEntity.id === node.id) label.classList.add('selected');
        
        const toggle = document.createElement('span');
        toggle.className = 'toggle-icon';
        toggle.textContent = node.children ? (forceExpand ? '▼' : '▶') : '';
        
        label.appendChild(toggle);
        label.append(node.name);
        
        const childrenDiv = document.createElement('div');
        childrenDiv.className = 'tree-children';
        if (forceExpand) childrenDiv.classList.add('expanded');

        label.onclick = (e) => {
            e.stopPropagation();
            if (node.children) {
                childrenDiv.classList.toggle('expanded');
                toggle.textContent = childrenDiv.classList.contains('expanded') ? '▼' : '▶';
            }
            
            document.querySelectorAll('.tree-label').forEach(el => el.classList.remove('selected'));
            label.classList.add('selected');
            State.selectedEntity = { id: node.id, name: node.name, level: node.level };
            State.save();
            updateGlobalUI();
            if (window.onEntityChange) window.onEntityChange();
        };

        div.appendChild(label);

        if (node.children) {
            renderTree(node.children, childrenDiv, forceExpand);
            div.appendChild(childrenDiv);
        }

        container.appendChild(div);
    });
}

// Top Bar UI
async function initTopBar() {
    const periods = await fetchData('mocks/periods.json');
    const periodSelect = document.getElementById('period-select');
    if (periodSelect && periods) {
        periodSelect.innerHTML = '';
        periods.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = p.label;
            if (State.selectedPeriod === p.id) opt.selected = true;
            periodSelect.appendChild(opt);
        });

        periodSelect.onchange = (e) => {
            State.selectedPeriod = e.target.value;
            State.save();
            updateGlobalUI();
            if (window.onPeriodChange) window.onPeriodChange();
        };
    }
    
    // Add Reset Button if not present
    const topControls = document.querySelector('.top-controls');
    if (topControls && !document.getElementById('reset-demo-btn')) {
        const resetBtn = document.createElement('button');
        resetBtn.id = 'reset-demo-btn';
        resetBtn.className = 'btn';
        resetBtn.style.fontSize = '0.75rem';
        resetBtn.style.padding = '0.25rem 0.5rem';
        resetBtn.textContent = 'Reset Demo';
        resetBtn.onclick = () => State.reset();
        topControls.insertBefore(resetBtn, topControls.firstChild);
    }

    updateGlobalUI();
}

function updateGlobalUI() {
    const breadcrumb = document.getElementById('breadcrumb');
    if (breadcrumb) {
        breadcrumb.innerHTML = `<span>${State.selectedEntity.level}</span><span>${State.selectedEntity.name}</span>`;
    }
    
    const rangeLabel = document.getElementById('resolved-range');
    if (rangeLabel) {
        const periodMap = { 
            'M': 'Oct 2025', 
            'Q': 'Q4 2025', 
            'R6': 'Rolling 6: May–Oct 2025', 
            'R9': 'Rolling 9: Feb–Oct 2025', 
            'YTD': 'YTD: Jan–Oct 2025', 
            'FY': 'FY 2025' 
        };
        rangeLabel.textContent = periodMap[State.selectedPeriod] || '';
    }

    const errorCount = document.getElementById('coding-error-count');
    if (errorCount) {
        errorCount.textContent = State.codingErrors.length;
    }
}

// Common Initialization
document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    initTopBar();
});

// Export for page-specific scripts
window.State = State;
window.fetchData = fetchData;
window.formatCurrency = formatCurrency;
window.formatPercent = formatPercent;
window.updateGlobalUI = updateGlobalUI;
