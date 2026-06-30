// Recommendation Engine Logic

window.runRecommendationEngine = function() {
    const grid = document.getElementById('recommendation-grid');
    const countDisplay = document.getElementById('results-count');
    const loader = document.getElementById('loader');
    
    if (!grid) return;
    
    grid.innerHTML = '';
    loader.style.display = 'flex';
    
    setTimeout(() => {
        const movies = window.MovieData;
        let scoredMovies = [];

        // If no filters selected, show all sorted by popularity
        const isFiltersEmpty = Object.values(FilterState).every(arr => arr.length === 0);
        
        if (isFiltersEmpty) {
            scoredMovies = movies.map(m => ({ ...m, score: 0 })).sort((a, b) => b.popularity - a.popularity);
        } else {
            movies.forEach(movie => {
                let score = 0;
                let isValid = true;
                
                // --- HARD FILTERS (Must match ALL selected criteria types) ---
                
                // 1. Language Filter (OR within category, AND between categories)
                if (FilterState.language.length > 0) {
                    if (!FilterState.language.includes(movie.language)) {
                        isValid = false;
                    } else {
                        score += 1;
                    }
                }
                
                // 2. Year Filter
                if (FilterState.year.length > 0 && isValid) {
                    let yearMatch = false;
                    FilterState.year.forEach(range => {
                        if (range === '1980-1999' && movie.releaseYear >= 1980 && movie.releaseYear <= 1999) yearMatch = true;
                        if (range === '2000-2010' && movie.releaseYear >= 2000 && movie.releaseYear <= 2010) yearMatch = true;
                        if (range === '2011-2020' && movie.releaseYear >= 2011 && movie.releaseYear <= 2020) yearMatch = true;
                        if (range === '2021+' && movie.releaseYear >= 2021) yearMatch = true;
                    });
                    if (!yearMatch) isValid = false;
                    else score += 1;
                }
                
                // 3. IMDb Filter
                if (FilterState.imdb.length > 0 && isValid) {
                    let ratingMatch = false;
                    FilterState.imdb.forEach(r => {
                        if (r === '9+' && movie.imdbRating >= 9.0) ratingMatch = true;
                        if (r === '8.5+' && movie.imdbRating >= 8.5) ratingMatch = true;
                        if (r === '8+' && movie.imdbRating >= 8.0) ratingMatch = true;
                    });
                    if (!ratingMatch) isValid = false;
                    else score += 1;
                }
                
                // 4. Ending Type
                if (FilterState.ending.length > 0 && isValid) {
                    if (!FilterState.ending.includes(movie.endingType)) {
                        isValid = false;
                    } else {
                        score += 1;
                    }
                }

                // --- SMART MULTI-MATCH FILTERS (ALL must match) ---
                
                // 5. Genre Filter (MUST MATCH ALL SELECTED GENRES)
                if (FilterState.genre.length > 0 && isValid) {
                    const allGenresMatch = FilterState.genre.every(g => movie.genres.includes(g));
                    if (!allGenresMatch) {
                        isValid = false;
                    } else {
                        // Bonus points for matching all genres
                        score += (FilterState.genre.length * 2);
                    }
                }

                // 6. Mood Filter (MUST MATCH ALL SELECTED MOODS)
                if (FilterState.mood.length > 0 && isValid) {
                    const allMoodsMatch = FilterState.mood.every(m => movie.moodTags && movie.moodTags.includes(m));
                    if (!allMoodsMatch) {
                        isValid = false;
                    } else {
                        score += (FilterState.mood.length * 2);
                    }
                }
                
                if (isValid) {
                    scoredMovies.push({ ...movie, score });
                }
            });

            // Sort logic: Match Score (DESC) -> IMDb (DESC) -> Popularity (DESC)
            scoredMovies.sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                if (b.imdbRating !== a.imdbRating) return b.imdbRating - a.imdbRating;
                return b.popularity - a.popularity;
            });
        }
        
        loader.style.display = 'none';
        countDisplay.textContent = `${scoredMovies.length} results`;
        
        if (scoredMovies.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <i class="fas fa-search"></i>
                    <h2>No exact matches found</h2>
                    <p>Try adjusting or removing some filters to find more movies.</p>
                </div>
            `;
            return;
        }

        // Calculate Ranking by primary genre for display
        const rankByGenre = {};
        movies.forEach(m => {
            const primaryGenre = m.genres[0];
            if (!rankByGenre[primaryGenre]) rankByGenre[primaryGenre] = [];
            rankByGenre[primaryGenre].push(m);
        });
        Object.keys(rankByGenre).forEach(genre => {
            rankByGenre[genre].sort((a, b) => b.imdbRating - a.imdbRating);
        });

        grid.innerHTML = scoredMovies.map(movie => {
            const primaryGenre = movie.genres[0];
            const rank = rankByGenre[primaryGenre].findIndex(m => m.id === movie.id) + 1;
            
            return `
            <div class="movie-card" onclick="window.location.href='movie.html?id=${movie.id}'">
                <div class="movie-poster-container">
                    <img src="${movie.poster}" alt="${movie.title}" onerror="this.src='https://via.placeholder.com/500x750/FF9EB5/FFFFFF?text=Poster+Not+Found'">
                    <div class="movie-overlay">
                        <a href="movie.html?id=${movie.id}" class="btn">View Details</a>
                    </div>
                </div>
                <div class="movie-info">
                    <div class="movie-title">${movie.title}</div>
                    <div class="movie-meta">
                        <span>${movie.releaseYear}</span>
                        <span class="rating"><i class="fas fa-star"></i> ${movie.imdbRating}</span>
                    </div>
                    <div class="movie-genres" style="margin-bottom: 0.5rem;">
                        <span class="genre-tag" style="background: var(--accent-color); color: white;"><i class="fas fa-trophy"></i> #${rank} in ${primaryGenre}</span>
                    </div>
                    <div class="movie-genres">
                        ${movie.genres.slice(0, 3).map(g => `<span class="genre-tag">${g}</span>`).join('')}
                    </div>
                </div>
            </div>
            `;
        }).join('');

    }, 400); // Simulate slight loading delay for smoother UX
}
