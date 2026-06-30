const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static files from the root directory
app.use(express.static(path.join(__dirname, '..')));

// API Endpoint to get all movies
app.get('/api/movies', (req, res) => {
    const moviesPath = path.join(__dirname, 'movies.json');
    fs.readFile(moviesPath, 'utf8', (err, data) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to load movies' });
        }
        res.json(JSON.parse(data));
    });
});

// API Endpoint to add a new movie
app.post('/api/movies', (req, res) => {
    const moviesPath = path.join(__dirname, 'movies.json');
    const newMovie = req.body;
    
    // basic validation
    if (!newMovie || !newMovie.title) {
        return res.status(400).json({ error: 'Movie title is required' });
    }
    
    // Assign random ID if not provided
    if (!newMovie.id) {
        newMovie.id = Math.random().toString(36).substr(2, 9);
    }
    
    fs.readFile(moviesPath, 'utf8', (err, data) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to load movies' });
        }
        let movies = JSON.parse(data);
        movies.push(newMovie);
        
        fs.writeFile(moviesPath, JSON.stringify(movies, null, 2), (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Failed to save movie' });
            }
            res.status(201).json({ message: 'Movie added successfully', movie: newMovie });
        });
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
