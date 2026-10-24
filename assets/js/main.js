/* ==========================================================================
   1. GLOBAL DATA SCOPE
   ========================================================================== */
let allEventsData = [];
let allMembersData = [];
let allBooksData = [];

async function fetchData(table) {
    try {
        const response = await fetch(`admin/api.php?table=${table}`);
        return await response.json();
    } catch (e) { return []; }
}

/* ==========================================================================
   2. INITIALIZATION ENGINE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
    const [slides, events, books, members, gallery, wishes] = await Promise.all([
        fetchData('slides'), fetchData('events'), fetchData('books'), fetchData('members'), fetchData('gallery'), fetchData('wishes')
    ]);

    allEventsData = events;
    allMembersData = members;
    allBooksData = books;

    // --- HERO SLIDER ---
    const heroSlider = document.getElementById('hero-slider');
    if (heroSlider) {
        heroSlider.innerHTML = slides.filter(s => s.show_on_home == 1).map((slide, idx) => `
            <div class="slide absolute inset-0 transition-opacity duration-1000 ease-in-out flex items-center ${idx===0 ? 'opacity-100' : 'opacity-0'}">
                <div class="absolute inset-0 bg-cover bg-center opacity-90" style="background-image: url('${slide.img_url}')"></div>
                
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
                    <h1 class="text-4xl sm:text-6xl font-black text-white leading-tight max-w-3xl">${slide.h1}</h1>
                    <p class="mt-4 text-slate-400 text-lg max-w-xl">${slide.p}</p>
                </div>
            </div>`).join('');
    }

    renderWishes(wishes.filter(w => w.show_on_home == 1));
    animateWishes();
    renderEvents(allEventsData);
    
    // Books
    if(document.getElementById('book-slider')) {
        document.getElementById('book-slider').innerHTML = books.filter(b => b.show_on_home == 1).map(bk => `
            <div class="min-w-[200px] bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center cursor-pointer" onclick="openBookModal('${bk.id}')">
                <img src="${bk.img_url}" class="w-32 h-48 object-cover mx-auto rounded-lg">
                <h3 class="text-sm font-bold text-white mt-3">${bk.name}</h3>
            </div>`).join('');
    }

    // Members
    if(document.getElementById('member-slider')) {
        document.getElementById('member-slider').innerHTML = members.filter(m => m.show_on_home == 1).map(mb => `
            <div class="min-w-[180px] h-[200px] bg-slate-900 p-5 rounded-2xl border border-slate-800 text-center flex flex-col items-center justify-center cursor-pointer" onclick="openMemberModal('${mb.id}')">
                <img src="${mb.img_url}" class="w-28 h-28 rounded-full mx-auto object-cover border-2 border-slate-700">
                <h3 class="text-sm font-bold text-white mt-3">${mb.name}</h3>
                <p class="text-[11px] text-indigo-400 font-medium mt-1 uppercase tracking-wider">${mb.title || ''}</p>
            </div>`).join('');
    }

    // Gallery (Fixed and Merged perfectly with HTML layout)
    if(document.getElementById('full-gallery-grid') && (window.location.pathname.includes('index.php') || window.location.pathname === '/' || window.location.pathname.includes('home.php'))) {
    
    document.getElementById('full-gallery-grid').innerHTML = gallery.filter(g => g.show_on_home == 1).slice(0, 8).map(g => `
        <div class="relative overflow-hidden rounded-xl border border-slate-800 cursor-pointer group mb-4 break-inside-avoid" onclick="openZoom('${g.img_url}', '${g.title || ''}')">
            <img src="${g.img_url}" class="w-full h-auto transition-transform duration-500 group-hover:scale-105">
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <p class="text-white text-sm font-semibold truncate drop-shadow-md">${g.title || ''}</p>
            </div>
        </div>`).join('');
}

    startAutoAnimations();
    setTimeout(initUniversalInfiniteSliders, 1000); 
});

/* ==========================================================================
   3. AUTO ANIMATIONS (Hero & Wishes)
   ========================================================================== */
function animateWishes() {
    const cards = document.querySelectorAll('#wishes-fade-container > div');
    if (cards.length <= 1) return;
    let currentWish = 0;
    setInterval(() => {
        cards[currentWish].classList.replace('opacity-100', 'opacity-0');
        currentWish = (currentWish + 1) % cards.length;
        cards[currentWish].classList.replace('opacity-0', 'opacity-100');
    }, 5000);
}

function startAutoAnimations() {
    setInterval(() => {
        const slides = document.querySelectorAll('.slide');
        if(slides.length > 0) {
            let sIdx = Array.from(slides).findIndex(s => s.classList.contains('opacity-100'));
            slides[sIdx].classList.replace('opacity-100', 'opacity-0');
            sIdx = (sIdx + 1) % slides.length;
            slides[sIdx].classList.replace('opacity-0', 'opacity-100');
        }
    }, 5000);
}

/* ==========================================================================
   4. INFINITE SLIDER ENGINE (Drag & Auto-Scroll)
   ========================================================================== */
function initUniversalInfiniteSliders() {
    ['event-slider', 'book-slider', 'member-slider'].forEach(id => {
        const slider = document.getElementById(id);
        if (!slider) return;
        slider.innerHTML += slider.innerHTML;

        let isDown = false, startX, scrollLeft, isPaused = false;

        slider.addEventListener('mouseenter', () => isPaused = true);
        slider.addEventListener('mouseleave', () => isPaused = false);
        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.style.scrollBehavior = 'auto';
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });
        slider.addEventListener('mouseleave', () => { isDown = false; });
        slider.addEventListener('mouseup', () => { isDown = false; });
        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            slider.scrollLeft = scrollLeft - (e.pageX - slider.offsetLeft - startX);
        });

        function autoScroll() {
            if (!isPaused && !isDown) {
                slider.scrollLeft += 1;
                if (slider.scrollLeft >= (slider.scrollWidth / 2)) slider.scrollLeft = 0;
            }
            requestAnimationFrame(autoScroll);
        }
        autoScroll();
    });
}

/* ==========================================================================
   5. MODAL HANDLERS
   ========================================================================== */
// Event Modal
window.openEventModal = (id) => {
    const e = allEventsData.find(x => x.id == id);
    if (!e) return;
    
    const modal = document.getElementById('event-modal');
    if (modal) {
        document.getElementById('modal-img').src = e.img_url;
        document.getElementById('modal-title').innerText = e.title;
        document.getElementById('modal-desc').innerText = e.description || 'No description';
        document.getElementById('modal-place').innerText = e.place || 'TBA';
        document.getElementById('modal-date').innerText = e.date || 'TBA';
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
};
window.closeEventModal = () => { 
    const modal = document.getElementById('event-modal');
    if(modal) { modal.classList.add('hidden'); document.body.style.overflow = 'auto'; }
};

// Book Modal
window.openBookModal = (id) => {
    const b = allBooksData.find(x => x.id == id);
    if (!b) return;

    const modal = document.getElementById('book-modal');
    if (modal) {
        document.getElementById('book-modal-img')?.setAttribute('src', b.img_url || 'https://placehold.co/400x600');
        document.getElementById('book-modal-title') && (document.getElementById('book-modal-title').innerText = b.name || 'Untitled Book');
        document.getElementById('book-modal-writer') && (document.getElementById('book-modal-writer').innerText = "By " + (b.writer || 'Unknown'));
        document.getElementById('book-modal-desc') && (document.getElementById('book-modal-desc').innerText = b.description || 'No description available.');
        document.getElementById('book-modal-link') && (document.getElementById('book-modal-link').href = b.link || '#');

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
};
window.closeBookModal = () => { 
    const modal = document.getElementById('book-modal');
    if(modal) { modal.classList.add('hidden'); document.body.style.overflow = 'auto'; }
};

// Member Modal
window.openMemberModal = (id) => {
    const m = allMembersData.find(x => x.id == id);
    if(!m) return;

    const modal = document.getElementById('member-modal');
    if (modal) {
        document.getElementById('m-modal-img')?.setAttribute('src', m.img_url || 'https://placehold.co/150x150');
        document.getElementById('m-modal-name') && (document.getElementById('m-modal-name').innerText = m.name || 'Unknown');
        document.getElementById('m-modal-title') && (document.getElementById('m-modal-title').innerText = m.title || '');
        document.getElementById('m-modal-dept') && (document.getElementById('m-modal-dept').innerText = m.department || 'N/A');
        document.getElementById('m-modal-email') && (document.getElementById('m-modal-email').innerText = m.email || 'N/A');
        document.getElementById('m-modal-about') && (document.getElementById('m-modal-about').innerText = m.about_us || 'No info available');

        document.getElementById('m-modal-blood') && (document.getElementById('m-modal-blood').innerText = m.blood || 'N/A');
        document.getElementById('m-modal-year') && (document.getElementById('m-modal-year').innerText = m.year || 'N/A');
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
};
window.closeMemberModal = () => { 
    const modal = document.getElementById('member-modal');
    if(modal) { modal.classList.add('hidden'); document.body.style.overflow = 'auto'; }
};

/* ==========================================================================
   6. HELPERS & UI
   ========================================================================== */

/* ==========================================================================
    const today = new Date(); today.setHours(0,0,0,0);
    const d = new Date(date); d.setHours(0,0,0,0);
    return d > today ? 'upcoming' : (d < today ? 'past' : 'running');
}

function getStatusColor(status) {
    switch (status.toLowerCase()) {
        case 'upcoming': return 'blue';
        case 'running': return 'green';
        case 'past': return 'slate';
        default: return 'gray';
    }
}

function getStatusByDate(date) {
   ========================================================================== */   
   


function renderEvents(events, filter = 'all') {
    const container = document.getElementById('event-slider');
    if (!container) return;
    
    const filtered = events.filter(e => e.show_on_home == 1); 
    
    container.innerHTML = filtered.map(e => {
        return `
        <div class="min-w-[300px] bg-slate-900 rounded-2xl border border-slate-800 p-5 cursor-pointer" onclick="openEventModal('${e.id}')">
            <img src="${e.img_url}" class="w-full h-40 object-cover rounded-xl">
            <h3 class="text-white font-bold mt-4">${e.title}</h3>
            <p class="text-slate-400 text-xs">${e.place}</p>
        </div>`;
    }).join('');
}

function renderWishes(wishesData) {
    const section = document.getElementById('wishes-section');
    const container = document.getElementById('wishes-fade-container');
    if (!section || !container) return;
    if (!wishesData || wishesData.length === 0) { section.classList.add('hidden'); return; }
    section.classList.remove('hidden');
    container.innerHTML = wishesData.map((w, index) => `
        <div class="absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === 0 ? 'opacity-100' : 'opacity-0'} flex items-center justify-center">
            <div class="w-full max-w-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-8 shadow-2xl flex flex-col md:flex-row items-center gap-8">
                <div class="w-40 h-40 shrink-0"><img src="${w.img_url}" class="w-full h-full object-cover rounded-2xl shadow-lg border-2 border-slate-700"></div>
                <div class="flex flex-col items-center md:items-start text-center md:text-left">
                    <span class="px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${w.type === 'birthday' ? 'bg-pink-500/20 text-pink-400' : 'bg-indigo-500/20 text-indigo-400'} mb-4">${w.type}</span>
                    <h3 class="text-3xl font-bold text-white mb-1">${w.name}</h3>
                    <p class="text-slate-300 font-medium mb-4 italic">${w.title}</p>
                    <p class="text-slate-400 text-sm leading-relaxed border-t border-slate-800 pt-4">"${w.msg}"</p>
                </div>
            </div>
        </div>`).join('');
}

window.filterHomeEvents = (status, btn) => {
    document.querySelectorAll('.event-filter-btn').forEach(b => {
        b.classList.remove('bg-indigo-600', 'text-white');
        b.classList.add('bg-slate-900', 'text-slate-400');
    });
    btn.classList.remove('bg-slate-900', 'text-slate-400');
    btn.classList.add('bg-indigo-600', 'text-white');
    renderEvents(allEventsData, status);
};

/* ==========================================================================
   7. GALLERY ZOOM MODAL HANDLERS (Fixed)
   ========================================================================== */
function openZoom(url, title) { 
    document.getElementById('gz-img').src = url; 
    document.getElementById('gz-title').innerText = title || ''; 
    document.getElementById('gallery-zoom-modal').classList.remove('hidden'); 
    document.body.style.overflow = 'hidden'; 
}

function closeZoom() { 
    document.getElementById('gallery-zoom-modal').classList.add('hidden'); 
    document.body.style.overflow = 'auto'; 
}