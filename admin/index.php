<?php
session_start();

// Login kora na thakle login.php te pathiye dibe
if (!isset($_SESSION['is_logged_in']) || $_SESSION['is_logged_in'] !== true) {
    header("Location: login.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Modern Admin Dashboard</title>
    <link rel="icon" type="image/png" href="/mabc_club/assets/logo.png">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        .active-tab { border-left: 4px solid #2563eb; background-color: #eff6ff; color: #2563eb; font-weight: 600; }
        .thumbnail { width: 50px; height: 50px; object-fit: cover; border-radius: 8px; }
        .file-input-wrapper { position: relative; overflow: hidden; display: inline-block; }
        .file-input-wrapper input[type=file] { position: absolute; left: 0; top: 0; opacity: 0; cursor: pointer; height: 100%; width: 100%; }
    </style>
</head>
<body class="bg-gray-50 flex h-screen text-gray-900">

    <aside class="w-64 bg-white border-r border-gray-200 flex flex-col justify-between">
        <div>
            <div class="p-6 text-xl font-black text-blue-600 tracking-tight border-b">Mabc Admin Panel</div>
            <nav id="nav-links" class="overflow-y-auto p-4 space-y-1">
                </nav>
        </div>
        
        <div class="p-4 border-t border-gray-200">
            <a href="logout.php" class="block w-full text-center bg-red-50 text-red-600 font-semibold py-2 rounded-lg hover:bg-red-100 transition">
                Logout
            </a>
        </div>
    </aside>

    <main class="flex-1 overflow-y-auto p-8">
        <div id="content-area" class="max-w-6xl mx-auto">
            <h1 class="text-3xl font-bold mb-6" id="section-title">Dashboard</h1>
            <div id="table-container" class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                </div>
        </div>
    </main>

    <div id="modal" class="hidden fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h3 id="modal-title" class="text-xl font-bold mb-6">Manage Item</h3>
            <div id="form-fields" class="space-y-4"></div>
            <div class="mt-8 flex justify-end gap-3">
                <button onclick="closeModal()" class="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200">Cancel</button>
                <button id="save-btn" class="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Save Changes</button>
            </div>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>