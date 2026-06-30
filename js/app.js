// Global Utilities & UI Logic

// --- Dark Mode ---
const darkModeToggle = document.getElementById('dark-mode-toggle');
const body = document.body;

// Check local storage for theme
const currentTheme = localStorage.getItem('theme');
if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    if(darkModeToggle) darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
}

if(darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        let theme = 'light';
        if (body.classList.contains('dark-mode')) {
            theme = 'dark';
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
        localStorage.setItem('theme', theme);
    });
}

// --- Header Scroll Effect ---
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// --- Toast Notifications ---
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if(!toast) return;
    
    toastMsg.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// --- Global Movie Data Cache ---
window.MovieData = [];
async function fetchMovies() {
    if (window.MovieData.length > 0) return window.MovieData;
    try {
        const res = await fetch('api/movies.json');
        const data = await res.json();
        window.MovieData = data;
        return data;
    } catch (err) {
        console.error("Failed to fetch movies", err);
        return [];
    }
}
