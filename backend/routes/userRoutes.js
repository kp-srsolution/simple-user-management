const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Simple user registration API

router.get("/test", (req, res) => {
    res.json({message: "This is test api"});
})

router.get("/getallusers", (req, res) => {
    const sql = "Select * from users";
    db.query(sql, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error registering user" });
        }
        res.json(result);
    });
})



router.post('/register', async (req, res) => {
    const { firstname, lastname, email, password, type } = req.body;

    if (!firstname || !lastname || !email || !password || !type) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO users (firstname, lastname, email, password, type) VALUES (?, ?, ?, ?, ?)";
    db.query(sql, [firstname, lastname, email, hashedPassword, type], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error registering user" });
        }
        res.json({ message: "User registered successfully", userId: result.insertId });
    });
} catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
} 
});

// login api

router.post('/login', (req, res) => {
    const { email, password, type } = req.body;

    if (!email || !password || !type) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Server error" });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const user = results[0];

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch || type !== user.type) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // Create JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email, type: user.type },
            "your_jwt_secret", // store in .env for security
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                firstname: user.firstname,
                lastname: user.lastname,
                email: user.email,
                type: user.type
            }
        });
    });
});

// VERIFY TOKEN API
router.get('/verify', (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1]; // format: Bearer <token>

    jwt.verify(token, "your_jwt_secret", (err, decoded) => {
        if (err) {
            return res.status(402).json({ message: "Invalid or expired token" });
        }
        res.json({ message: "Token is valid", user: decoded });
    });
});

// GET all users (filter by type)
router.get('/all', (req, res) => {
    let { type } = req.query;

    let sql = "SELECT id, firstname, lastname, email, type FROM users";
    let params = [];

    if (type && type !== "all") {
        sql += " WHERE type = ?";
        params.push(type);
    }

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error fetching users" });
        }
        res.json(results);
    });
});

// GET USERS with pagination & role filter (Admin only)
router.get("/", async (req, res) => {
        let { type, page, limit } = req.query;

        type = type || "all";
        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let query = "SELECT * FROM users";
        let params = [];

        if (type !== "all") {
            query += " WHERE type = ?";
            params.push(type);
        }

        query += " LIMIT ? OFFSET ?";
        params.push(limit, offset);

        db.query(query, params, (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Database error" });
            }

        // Get total count
            let countQuery = "SELECT COUNT(*) AS total FROM users";
            let countParams = [];
            if (type !== "all") {
                countQuery += " WHERE type = ?";
                countParams.push(type);
            }

            db.query(countQuery, countParams, (err2, countResult) => {
                if (err2) {
                    console.error(err2);
                    return res.status(500).json({ error: "Database error" });
                }

                const total = countResult[0].total;
                const totalPages = Math.ceil(total / limit);

                res.json({
                page,
                limit,
                total,
                totalPages,
                data: results
                });
            });
        });
    });

module.exports = router;