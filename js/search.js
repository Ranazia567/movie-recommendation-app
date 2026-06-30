// Global Search Logic

document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const searchModal = document.getElementById('search-modal');
    const closeSearch = document.getElementById('close-search');
    const searchInput = document.getElementById('search-input');
    const searchResultsGrid = document.getElementById('search-results-grid');

    if (!searchBtn || !searchModal) return;

    searchBtn.addEventListener('click', () => {
        searchModal.classList.add('active');
        searchInput.focus();
        // Load movies into cache if not already loaded
        fetchMovies();
    });

    closeSearch.addEventListener('click', () => {
        searchModal.classList.remove('active');
        searchInput.value = '';
        searchResultsGrid.innerHTML = '';
    });

    // Close on click outside
    searchModal.addEventListener('click', (e) => {
        if (e.target === searchModal) {
            searchModal.classList.remove('active');
        }
    });

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (query.length < 2) {
            searchResultsGrid.innerHTML = '';
            return;
        }

        const movies = window.MovieData;
        
        // Search by Title, Actor, Director, Genre
        const results = movies.filter(m => {
            const matchTitle = m.title.toLowerCase().includes(query);
            const matchDirector = m.director.toLowerCase().includes(query);
            const matchActor = m.cast.some(actor => actor.toLowerCase().includes(query));
            const matchGenre = m.genres.some(genre => genre.toLowerCase().includes(query));
            return matchTitle || matchDirector || matchActor || matchGenre;
        });

        if (results.length === 0) {
            searchResultsGrid.innerHTML = '<p style="color: var(--text-light); text-align: center; width: 100%;">No movies found.</p>';
            return;
        }

        searchResultsGrid.innerHTML = results.map(movie => `
            <div class="movie-card" onclick="window.location.href='movie.html?id=${movie.id}'">
                <div class="movie-poster-container">
                    <img src="${movie.poster}" alt="${movie.title}" onerror="this.src='https://via.placeholder.com/500x750/FF9EB5/FFFFFF?text=Poster+Not+Found'">
                </div>
                <div class="movie-info">
                    <div class="movie-title">${movie.title}</div>
                    <div class="movie-meta">
                        <span>${movie.releaseYear}</span>
                        <span class="rating"><i class="fas fa-star"></i> ${movie.imdbRating}</span>
                    </div>
                </div>
            </div>
        `).join('');
    });
});
