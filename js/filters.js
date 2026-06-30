// Explore Page Filters Logic

const FilterState = {
    genre: [],
    language: [],
    imdb: [],
    year: [],
    mood: [],
    ending: []
};

document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('explore-layout') && !document.querySelector('.explore-layout')) return;

    const movies = await fetchMovies();
    
    // Extract unique values
    const genres = new Set();
    const moods = new Set();
    const endings = new Set();
    
    movies.forEach(m => {
        m.genres.forEach(g => genres.add(g));
        if (m.moodTags) m.moodTags.forEach(mood => moods.add(mood));
        if (m.endingType) endings.add(m.endingType);
    });

    // Populate Filters
    populateCheckboxes('genre-filters', Array.from(genres).sort(), 'genre');
    populateCheckboxes('mood-filters', Array.from(moods).sort(), 'mood');
    populateCheckboxes('ending-filters', Array.from(endings).sort(), 'ending');

    // Add Event Listeners to all checkboxes
    document.querySelectorAll('.filter-sidebar input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const type = e.target.dataset.type;
            const value = e.target.value;
            
            if (e.target.checked) {
                if (!FilterState[type].includes(value)) {
                    FilterState[type].push(value);
                }
            } else {
                FilterState[type] = FilterState[type].filter(v => v !== value);
            }
            
            updateSelectedTagsUI();
            
            // Trigger recommendation engine
            if(window.runRecommendationEngine) {
                window.runRecommendationEngine();
            }
        });
    });
    
    // Run initial empty search to show all
    if(window.runRecommendationEngine) {
        window.runRecommendationEngine();
    }
});

function populateCheckboxes(containerId, items, type) {
    const container = document.getElementById(containerId);
    if(!container) return;
    
    items.forEach(item => {
        const label = document.createElement('label');
        label.className = 'checkbox-label';
        label.innerHTML = `<input type="checkbox" value="${item}" data-type="${type}"> <div class="custom-checkbox"></div> ${item}`;
        container.appendChild(label);
    });
}

function updateSelectedTagsUI() {
    const container = document.getElementById('selected-tags');
    if (!container) return;
    
    container.innerHTML = '';
    
    Object.keys(FilterState).forEach(type => {
        FilterState[type].forEach(value => {
            const tag = document.createElement('div');
            tag.className = 'selected-tag';
            tag.innerHTML = `${value} <i class="fas fa-times" onclick="removeFilter('${type}', '${value}')"></i>`;
            container.appendChild(tag);
        });
    });
}

// Global function to remove filter from tag click
window.removeFilter = function(type, value) {
    FilterState[type] = FilterState[type].filter(v => v !== value);
    
    // Uncheck the checkbox
    const checkbox = document.querySelector(`input[data-type="${type}"][value="${value}"]`);
    if (checkbox) checkbox.checked = false;
    
    updateSelectedTagsUI();
    if(window.runRecommendationEngine) {
        window.runRecommendationEngine();
    }
}
