const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// 1. DATABASE CONNECTION
// Change 'YourPassword' to your actual MySQL root password
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'TARUN@2006', 
    database: 'ProductivityDB'
});

db.connect(err => {
    if (err) {
        console.error("❌ MySQL Connection Failed: " + err.message);
    } else {
        console.log("✅ Connected to MySQL Database: ProductivityDB");
    }
});

// 2. CLASSIFICATION LOGIC
const classifyWebsite = (url) => {
    const productiveSites = ['github.com', 'stackoverflow.com', 'leetcode.com', 'linkedin.com', 'w3schools.com', 'microsoft.com'];
    const unproductiveSites = ['facebook.com', 'instagram.com', 'youtube.com', 'netflix.com', 'twitter.com', 'reddit.com'];

    if (productiveSites.some(site => url.includes(site))) return 'Productive';
    if (unproductiveSites.some(site => url.includes(site))) return 'Unproductive';
    return 'Neutral';
};

// 3. API: RECEIVE LOGS FROM EXTENSION
app.post('/api/log', (req, res) => {
    const { url, timeSpent } = req.body;
    
    if (!url || !timeSpent) {
        return res.status(400).send({ error: "Missing data" });
    }

    const category = classifyWebsite(url);
    const sql = "INSERT INTO logs (url, duration, category, date) VALUES (?, ?, ?, NOW())";

    db.query(sql, [url, timeSpent, category], (err, result) => {
        if (err) {
            console.error("❌ Error inserting data:", err);
            return res.status(500).send(err);
        }
        console.log(`Log Saved: ${url} | ${timeSpent}s | ${category}`);
        res.send({ status: "Success", category });
    });
});

// 4. API: FETCH STATS FOR DASHBOARD (Chart.js)
app.get('/api/stats', (req, res) => {
    const sql = "SELECT category, SUM(duration) as total_time FROM logs GROUP BY category";
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// START SERVER
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend Server running at http://localhost:${PORT}`);
});