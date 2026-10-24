<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
ob_start(); 

$current_page = basename($_SERVER['PHP_SELF']);

function getActive($pageName, $current_page) {
    return ($current_page == $pageName) ? 'text-indigo-400 font-extrabold border-b-2 border-indigo-500' : 'text-slate-300 hover:text-white transition-colors';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Math Association - MABC</title>
    <link rel="icon" type="image/png" href="assets/logo.png">
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { background-color: #090d16; }
    .marquee-wrapper { overflow: hidden; display: flex; width: 100%; }
    .animate-marquee { 
        display: flex; 
        white-space: nowrap; 
        /* টেক্সট শেষ হওয়ার আগেই লুপ শুরু করবে */
        animation: scroll-left 25s linear infinite; 
    }
    @keyframes scroll-left { 
        0% { transform: translateX(0); } 
        100% { transform: translateX(-50%); } 
    }
    .animate-marquee:hover { animation-play-state: paused; }
    </style>
</head>
<body class="text-slate-200">
    
    <header class="sticky top-0 z-[100] backdrop-blur-md bg-[#090d16]/90 border-b border-slate-800/60">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            
            <!-- Logo -->
            <a href="index.php" class="flex items-center space-x-3">
                <img src="assets/logo.png" alt="MABC Logo" class="w-12 h-12 object-contain">
                <div class="flex flex-col">
                    <span class="text-xl font-black tracking-tight text-white leading-none">MABC</span>
                    <span class="text-[10px] uppercase font-bold text-indigo-400 tracking-widest">Math Association</span>
                </div>
            </a>
            
            <!-- Desktop Nav -->
            <nav class="hidden lg:flex items-center space-x-6 text-sm font-semibold">
                <a href="index.php" class="<?= getActive('index.php', $current_page) ?>">Home</a>
                <a href="notices.php" class="<?= getActive('notices.php', $current_page) ?>">Notices</a>
                <a href="events.php" class="<?= getActive('events.php', $current_page) ?>">Events</a>
                <a href="books.php" class="<?= getActive('books.php', $current_page) ?>">Books</a>
                <a href="members.php" class="<?= getActive('members.php', $current_page) ?>">Members</a>
                <a href="gallery.php" class="<?= getActive('gallery.php', $current_page) ?>">Gallery</a>
                
                <!-- Arena Dropdown -->
                <div class="relative group">
                    <button class="flex items-center gap-1 <?= ($current_page == 'qa.php' || $current_page == 'quiz.php') ? 'text-indigo-400' : 'text-slate-300' ?> hover:text-white transition">
                        Learn Zone <i class="fas fa-chevron-down text-[10px]"></i>
                    </button>
                    <div class="absolute top-full left-0 w-40 bg-[#161b26] border border-slate-700 rounded-xl py-2 shadow-2xl hidden group-hover:block z-50">
                        <a href="qa.php" class="block px-4 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">Q/A</a>
                        <a href="quiz.php" class="block px-4 py-2 text-slate-300 hover:bg-slate-800 hover:text-white">Quiz</a>
                    </div>
                </div>

                <a href="contact.php" class="<?= getActive('contact.php', $current_page) ?>">Contact</a>
                
                <?php 
                $isLoggedIn = isset($_SESSION['member_id']) || isset($_SESSION['user_id']) || isset($_SESSION['guest_id']);
                $isMember = isset($_SESSION['member_id']);
                ?>

                <?php if($isLoggedIn): ?>
                    <?php if($isMember): ?>
                        <a href="profile.php" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition">Profile</a>
                    <?php else: ?>
                        <a href="logout.php" class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition">Logout</a>
                    <?php endif; ?>
                <?php else: ?>
                    <a href="login.php" class="text-indigo-400 hover:text-white font-bold transition">Login</a>
                <?php endif; ?>
            </nav>

            <button id="menu-btn" onclick="toggleMobileMenu()" class="lg:hidden text-white text-2xl">
                <i class="fas fa-bars"></i>
            </button>
        </div>

        <!-- Mobile Menu -->
        <div id="mobile-menu" class="hidden lg:hidden bg-[#090d16]/95 backdrop-blur-md border-t border-slate-800 px-6 py-5 space-y-3 text-sm font-semibold">
            <a href="index.php" class="block py-2">Home</a>
            <a href="notices.php" class="block py-2">Notices</a>
            <a href="events.php" class="block py-2">Event</a>
            <a href="books.php" class="block py-2">Books</a>
            <a href="members.php" class="block py-2">Members</a>
            <a href="gallery.php" class="block py-2">Gallery</a>
            <a href="qa.php" class="block py-2">Q/A</a>
            <a href="quiz.php" class="block py-2">Quize</a>
            <a href="contact.php" class="block py-2">Contact</a>
            
            <?php if($isLoggedIn): ?>
                <?php if($isMember): ?>
                    <a href="profile.php" class="block py-2 text-indigo-500 font-bold">Profile</a>
                <?php else: ?>
                    <a href="logout.php" class="block py-2 text-red-500 font-bold">Logout</a>
                <?php endif; ?>
            <?php else: ?>
                <a href="login.php" class="block py-2 text-indigo-600 font-bold">Login</a>
            <?php endif; ?>
        </div>

        <div class="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 text-white py-2 text-xs font-bold uppercase tracking-wider marquee-wrapper">
            <div class="animate-marquee" id="urgent-notice-target">
                <!-- জাভাস্ক্রিপ্ট এখানে কন্টেন্ট ইনজেক্ট করবে -->
            </div>
        </div>
    </header>

    <script>
        function toggleMobileMenu() {
            document.getElementById('mobile-menu').classList.toggle('hidden');
        }

        window.addEventListener('DOMContentLoaded', () => {
        const target = document.getElementById('urgent-notice-target');
        
        const updateNotice = (html) => {
            // ডাবল কন্টেন্ট যাতে seamless লুপ হয়
            target.innerHTML = `<span>${html}</span><span>${html}</span>`;
        };

        const cachedData = localStorage.getItem('urgent_notices');
        if (cachedData) {
            updateNotice(cachedData);
        }

        fetch('admin/api.php?table=notices')
    .then(res => res.json())
    .then(data => {
        const urgent = data.filter(n => n.is_urgent == 1);
        let html = '';
        
        if (urgent.length > 0) {
            html = urgent.map(n => 
                `<a href="notices.php?id=${n.id}" class="hover:text-white">
                    &nbsp;&nbsp; &bull; &nbsp;&nbsp; <b>URGENT:</b> ${n.title}
                </a>`
            ).join('');
        } else {
            html = '&nbsp;&nbsp; &bull; &nbsp;&nbsp; Welcome to Math Association of Bangladesh College.';
        }

        updateNotice(html);
        localStorage.setItem('urgent_notices', html);
    })
    .catch(err => console.error("Notice Error:", err));
    });
    </script>
</body>
</html>