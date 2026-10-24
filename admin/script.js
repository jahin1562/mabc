// Database Schema Map
const dbSchema = {
    members: { serial: 'number', name: 'text', username: 'text', password: 'password', title: 'text', department: 'text', institute: 'text', year: 'text', blood_group: 'text', religion: 'text', phone: 'text', email: 'email', address: 'textarea', about_us: 'textarea', type: ['committee', 'past', 'running', 'teacher', 'advisor'], img_url: 'file', show_on_home: 'checkbox' },
    guest_users: { name: 'text', age: 'number', img_url: 'file', blood_group: 'text', institute: 'text', department: 'text', phone: 'text', email: 'email', username: 'text',password: 'password'},
    notices: { title: 'text', date: 'date', description: 'textarea',img: 'file', is_urgent: 'checkbox' },
    slides: { h1: 'text', p: 'textarea', img_url: 'file', show_on_home: 'checkbox' },
    events: { title: 'text', date: 'date', time: 'time', registration_start: 'date', registration_deadline: 'date', place: 'text', description: 'textarea', img_url: 'file', show_on_home: 'checkbox' },
    books: { name: 'text', writer: 'text', img_url: 'file', description: 'textarea', link: 'text',type: ['book', 'question'],year: ['1st', '2nd', '3rd', '4th'],
    subject: ['bangla', 'english', 'math', 'ict', 'general'], show_on_home: 'checkbox' },
    gallery: { title: 'text', img_url: 'file', show_on_home: 'checkbox' },
    wishes: { name: 'text', title: 'text', type: ['promotion', 'birthday'], msg: 'textarea', img_url: 'file', show_on_home: 'checkbox' },
    quiz_questions: { question: 'textarea', img_url: 'file', option_a: 'text', option_b: 'text', option_c: 'text', option_d: 'text', correct_option: ['a', 'b', 'c', 'd'] },
    quiz_results: { member_name: 'text', department: 'text', institute: 'text', score: 'number', time_taken: 'number' },
    questions: { member_name: 'text', department: 'text', institute: 'text', question: 'textarea', photo_url: 'file' },
    answers: { member_name: 'text', answer: 'textarea' }
};

let currentSection = 'members';
let tableData = [];

const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    sidebar.classList.toggle('-translate-x-full');
    overlay.classList.toggle('hidden');
}

function init() {
    const nav = document.getElementById('nav-links');
    nav.innerHTML = '';
    Object.keys(dbSchema).forEach(key => {
        const btn = document.createElement('button');
        btn.id = `btn-${key}`;
        btn.className = `w-full text-left px-4 py-3 mb-1 rounded-lg capitalize transition-all text-sm font-medium ${key === currentSection ? 'active-tab shadow-sm bg-white' : 'text-gray-600 hover:bg-gray-100'}`;
        btn.innerText = key.replace('_', ' ');
        btn.onclick = () => { 
            // Update Active Class
            document.querySelectorAll('#nav-links button').forEach(b => b.classList.remove('active-tab', 'shadow-sm', 'bg-white'));
            btn.classList.add('active-tab', 'shadow-sm', 'bg-white');
            
            currentSection = key; 
            if(window.innerWidth < 768) toggleSidebar();
            loadData(); 
        };
        nav.appendChild(btn);
    });
    loadData(); 
}

async function loadData() {
    try {
        const res = await fetch(`api.php?table=${currentSection}`);
        tableData = await res.json();
        render(); 
    } catch (e) { console.error("Error: ", e); }
}

function searchData() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const rows = document.querySelectorAll('#list-body > div');
    rows.forEach(row => {
        row.style.display = row.innerText.toLowerCase().includes(query) ? "" : "none";
    });
}

function render() {
    const container = document.getElementById('table-container');
    const readOnlySections = ['quiz_results', 'questions', 'answers'];
    
    let searchHTML = (currentSection === 'members' || currentSection === 'guest_users') ? 
        `<input type="text" id="search-input" onkeyup="searchData()" placeholder="Search..." class="border p-2 rounded text-sm w-48">` : '';

    container.innerHTML = `
        <div class="flex justify-between items-center mb-5">
            <h2 class="text-2xl font-bold capitalize text-gray-800">${currentSection.replace('_', ' ')}</h2>
            <div class="flex gap-2">
                ${searchHTML}
                ${!readOnlySections.includes(currentSection) ? `<button onclick="openModal('add')" class="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm">Add New</button>` : ''}
            </div>
        </div>
        <div id="list-body" class="flex flex-col gap-3"></div>
    `;
    renderTableRows(tableData);
}

function renderTableRows(data) {
    const tbody = document.getElementById('list-body');
    if (!data || data.length === 0) { tbody.innerHTML = `<div class="p-8 text-center text-gray-400">No records found.</div>`; return; }

    tbody.innerHTML = data.map(item => {
        let rawPath = item.img_url || item.photo_url || '';
        let img = (rawPath && !rawPath.startsWith('http')) ? '../' + rawPath : (rawPath || 'https://placehold.co/100x100');
        let mainText = item.name || item.title || item.h1 || item.question || item.member_name || 'Item #' + item.id;
        
        const infoTags = [
            { label: 'Institute', value: item.institute },
            { label: 'Blood', value: item.blood_group },
            { label: 'Type', value: item.type },
            { label: 'Email', value: item.email },
            { label: 'Phone', value: item.phone },
            { label: 'answer', value: item.answer },
            { label: 'question', value: item.question }
        ].filter(i => i.value);

        return `
        <div class="group bg-white/50 backdrop-blur-xl border border-gray-100 p-5 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-xl hover:border-blue-200 transition-all duration-300">
            <div class="flex items-start gap-4">
                <div class="relative">
                    <img src="${img}" class="w-16 h-16 object-cover rounded-2xl shadow-md border-2 border-white">
                    <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <div class="flex-1">
                    <h4 class="text-lg font-extrabold text-gray-800 leading-tight">${mainText}</h4>
                    <p class="text-sm text-blue-600 font-medium mb-3">${item.department || item.title || ''}</p>
                    
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
                        ${infoTags.map(tag => `
                            <div class="flex flex-col bg-gray-50 p-2 rounded-lg">
                                <span class="text-[9px] uppercase tracking-wider text-gray-400 font-bold">${tag.label}</span>
                                <span class="text-xs font-semibold text-gray-700 truncate">${tag.value}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    ${item.hasOwnProperty('show_on_home') ? `
                        <button onclick="toggleHome(${item.id}, ${item.show_on_home})" class="text-[10px] font-black px-3 py-1.5 rounded-full ${item.show_on_home == 1 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'} hover:opacity-80 transition-all">
                            ${item.show_on_home == 1 ? 'HOME' : 'HIDDEN'}
                        </button>` : ''}
                </div>
            </div>
            
            <div class="mt-4 pt-4 border-t border-gray-100 flex justify-end gap-2">
                <button onclick="openModal('edit', ${item.id})" class="flex items-center gap-1 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-bold text-xs transition-all">
                    <span>✏️ Edit</span>
                </button>
                <button onclick="deleteItem(${item.id})" class="flex items-center gap-1 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg font-bold text-xs transition-all">
                    <span>🗑️ Delete</span>
                </button>
            </div>
        </div>`;
    }).join('');
}

async function save(mode, id) {
    const item = mode === 'add' ? {} : {id: id};
    const fields = dbSchema[currentSection];

    for (const key in fields) {
        const el = document.getElementById(`f-${key}`);
        
        if (!el) {
            console.warn(`Element not found: f-${key}`);
            continue;
        }

        if (key === 'type') {
            item[key] = el.value;
        }
        else if (fields[key] === 'file') {
            if (el.files && el.files[0]) item[key] = await toBase64(el.files[0]);
            else if (mode === 'edit') item[key] = tableData.find(x => x.id == id)[key];
        }
        else if (fields[key] === 'checkbox') {
            item[key] = el.checked ? 1 : 0;
        }
        else {
            item[key] = el.value;
        }
    }

    console.log("Payload to server:", item); 

    await fetch(`api.php?table=${currentSection}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(item)
    });

    document.getElementById('modal').classList.add('hidden');
    loadData();
}

function openModal(mode, id = null) {
    const item = id ? tableData.find(x => x.id == id) : {};
    const fields = dbSchema[currentSection];
    let html = "";
    
    Object.entries(fields).forEach(([key, type]) => {
        html += `<div class="mb-4"><label class="block text-sm font-bold capitalize mb-1">${key.replace('_', ' ')}</label>`;
        
        if (Array.isArray(type)) {
            html += `<select id="f-${key}" class="w-full p-2 border rounded">
                ${type.map(o => {
                    const isSelected = (item[key] && item[key].toString().toLowerCase() === o.toLowerCase()) ? 'selected' : '';
                    return `<option value="${o}" ${isSelected}>${o}</option>`;
                }).join('')}
            </select>`;
        } 
        else if (type === 'textarea') {
            html += `<textarea id="f-${key}" class="w-full p-2 border rounded">${item[key] || ''}</textarea>`;
        } 
        else if (type === 'checkbox') {
            html += `<input type="checkbox" id="f-${key}" ${item[key] == 1 ? 'checked' : ''} class="w-6 h-6">`;
        } 
        else if (type === 'file') {
            html += `<input type="file" id="f-${key}" class="w-full p-2 border rounded file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100">`;
        } 
        else {
            html += `<input type="${type}" id="f-${key}" ${type !== 'file' ? `value="${item[key] || ''}"` : ''} class="w-full p-2 border rounded">`;
        }
        html += `</div>`;
    });
    
    document.getElementById('form-fields').innerHTML = html;
    document.getElementById('save-btn').onclick = () => save(mode, id);
    document.getElementById('modal').classList.remove('hidden');
}

async function deleteItem(id) {
    if(confirm('Are you sure?')) {
        await fetch(`api.php?table=${currentSection}&id=${id}`, { method: 'DELETE' });
        loadData();
    }
}

async function toggleHome(id, currentVal) {
    const item = tableData.find(x => x.id == id);
    item.show_on_home = currentVal == 1 ? 0 : 1; 
    await fetch(`api.php?table=${currentSection}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(item)
    });
    loadData();
}

function closeModal() { document.getElementById('modal').classList.add('hidden'); }

init();