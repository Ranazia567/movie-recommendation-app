// Favorites Management using LocalStorage

const Favorites = {
    key: 'movieverse_favorites',
    
    getAll: function() {
        const favs = localStorage.getItem(this.key);
        return favs ? JSON.parse(favs) : [];
    },
    
    isFavorite: function(id) {
        const favs = this.getAll();
        return favs.includes(id);
    },
    
    add: function(id) {
        const favs = this.getAll();
        if (!favs.includes(id)) {
            favs.push(id);
            localStorage.setItem(this.key, JSON.stringify(favs));
        }
    },
    
    remove: function(id) {
        let favs = this.getAll();
        favs = favs.filter(favId => favId !== id);
        localStorage.setItem(this.key, JSON.stringify(favs));
    },
    
    toggle: function(id) {
        if (this.isFavorite(id)) {
            this.remove(id);
        } else {
            this.add(id);
        }
    },
    
    clear: function() {
        localStorage.removeItem(this.key);
    }
};
