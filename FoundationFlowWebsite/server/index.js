require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const morgan = require("morgan")
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors({
    origin: process.env.CORS_ORIGIN || "https://foundationflow.discovery.cs.vt.edu",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.use(express.json());

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,  
    waitForConnections: true,
    connectionLimit: 10,
})

app.use(morgan("combined"));
app.use(express.static('public'));

app.get("/api/health", async (req, res) => {
    res.json({ ok : true});
});

app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT 1");
        res.json({ success: true, message: "Database connection successful" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Database connection failed", error: error.message });
    }
});

app.get("/api/users", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM USERS");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const [rows] = await pool.query(
            "SELECT * FROM USERS WHERE email = ?", 
            [email]
        );

        // 4. Check if we found exactly one user
        if (rows.length > 0 && await bcrypt.compare(password, rows[0].hashed_password)) {
            res.json({ success: true, user: rows[0] });
        } else {
            res.status(401).json({ 
                success: false, 
                message: "Invalid email or password" 
            });
        }
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        const [existing] = await pool.query(
            "SELECT * FROM USERS WHERE email = ?", 
            [email]
        );

        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: "Email already in use" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            "INSERT INTO USERS (name, email, hashed_password, phone, role) VALUES (?, ?, ?, ?, ?)", 
            [name, email, hashedPassword, phone, role]
        );

        const newUser = {
            id: result.insertId,
            name,
            email,
            phone,
            role
        };

        res.json({ success: true, user: newUser });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

// Password Change
app.post("/api/password_change", async (req, res) => {
    try {
        const { user_id, current_password, new_password } = req.body;

        // Validate input
        if (!user_id || !current_password || !new_password) {
            return res.status(400).json({ 
                success: false, 
                message: "User ID, current password, and new password are required" 
            });
        }

        // Validate new password strength (minimum 6 characters)
        if (new_password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: "New password must be at least 6 characters long" 
            });
        }

        // Fetch user from database
        const [rows] = await pool.query(
            "SELECT * FROM USERS WHERE user_id = ?", 
            [user_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: "User not found" 
            });
        }

        const user = rows[0];

        // Verify current password
        const isPasswordValid = await bcrypt.compare(current_password, user.hashed_password);
        
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: "Current password is incorrect" 
            });
        }

        // Prevent using the same password
        const isSamePassword = await bcrypt.compare(new_password, user.hashed_password);
        if (isSamePassword) {
            return res.status(400).json({ 
                success: false, 
                message: "New password cannot be the same as current password" 
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Update password in database
        await pool.query(
            "UPDATE USERS SET hashed_password = ? WHERE user_id = ?", 
            [hashedPassword, user_id]
        );

        res.json({ 
            success: true, 
            message: "Password changed successfully" 
        });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
});

// Once logged in, contractors can look up their projects.
app.post("/api/projects", async (req, res) => {
    try {
        const { user_id, role } = req.body;

        let query = "";
        let params = [user_id];

        // We select all columns from PROJECTS (*) and specifically the fullName from USERS
        const baseQuery = `
            SELECT 
                p.*, 
                u_client.name AS clientName, 
                u_contractor.name AS contractorName
            FROM PROJECTS p
            LEFT JOIN USERS u_client ON p.customer_id = u_client.user_id
            LEFT JOIN USERS u_contractor ON p.contractor_id = u_contractor.user_id
        `;

        if (role === 'Contractor') {
            query = `${baseQuery} WHERE p.contractor_id = ? ORDER BY p.estimated_end_date ASC`;
        } else if (role === 'Client') {
            query = `${baseQuery} WHERE p.customer_id = ? ORDER BY p.estimated_end_date ASC`;
        } else {
            return res.status(400).json({ error: "Invalid role provided" });
        }

        const [rows] = await pool.query(query, params);
        res.json(rows);

    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post("/api/projects/create", async (req, res) => {
    try {
        const {customer_id, title, description, street_address, city, state_province, postal_code, country_code, project_type, estimated_end_date, start_date, contractor_id} = req.body;

        await pool.query("INSERT INTO PROJECTS (customer_id, title, description, street_address, city, state_province, postal_code, country_code, project_type, estimated_end_date, start_date, contractor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [customer_id, title, description, street_address, city, state_province, postal_code, country_code, project_type, estimated_end_date, start_date, contractor_id]);
        res.json({ success: true, message: "Project created successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

app.put("/api/projects/:id", async (req, res) => {
    const projectId = req.params.id;
    const { title, description, street_address, city, state_province, postal_code, country_code, project_type, estimated_end_date, start_date } = req.body;

    try {
        const [result] = await pool.query(
            "UPDATE PROJECTS SET title = ?, description = ?, street_address = ?, city = ?, state_province = ?, postal_code = ?, country_code = ?, project_type = ?, estimated_end_date = ?, start_date = ? WHERE project_id = ?", 
            [title, description, street_address, city, state_province, postal_code, country_code, project_type, estimated_end_date, start_date, projectId]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }
        res.json({ success: true, message: "Project updated successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

app.post("/api/projects/:id", async (req, res) => {
    const projectId = req.params.id;
    const { user_id } = req.body;

    if (!user_id) {
        return res.status(400).json({ error: "User ID is required" });
    }

    try {
        const [rows] = await pool.query (
            "SELECT * FROM PROJECTS WHERE project_id = ? AND (customer_id = ? OR contractor_id = ?)",
             [projectId, user_id, user_id]
        )
        
        if (rows.length === 0) {
            return res.status(403).json({error : "Project not found or access denied"});
        }

        res.json(rows[0]);
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post("/api/projects/:id/documents", async(req, res) => {
    const projectId = req.params.id;
    const { title, document_type, url, uploaded_by } = req.body;

    if (!title || !url || !uploaded_by) {
        return res.status(400).json({ error: "Title, URL, and uploader ID are required" });
    }

    try {
        await pool.query(
            "INSERT INTO DOCUMENTS (project_id, title, document_type, url, uploaded_by) VALUES (?, ?, ?, ?, ?)",
            [projectId, title, document_type, url, uploaded_by]
        );
        res.json({ success: true, message: "Document added successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.get("/api/projects/:id/documents", async (req, res) => {
    const projectId = req.params.id;

    try {
        const [rows] = await pool.query(
            "SELECT * FROM DOCUMENTS WHERE project_id = ?", 
            [projectId]
        )
        res.json(rows);
    }
        catch (error) { 
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.delete("/api/documents/:id", async (req, res) => {
    const document_id = req.params.id;

    try {
        const [result] = await pool.query("DELETE FROM DOCUMENTS WHERE document_id = ?", [document_id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Document not found" });
        }
    }
        catch (error) { 
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.delete("/api/projects/:id", async (req, res) => {
    const projectId = req.params.id;

    try {
        // 1. Delete the children first (the documents)
        await pool.query("DELETE FROM DOCUMENTS WHERE project_id = ?", [projectId]);
        await pool.query("DELETE FROM PROJECTPHOTOS WHERE project_id = ?", [projectId]);

        // 2. Now you can safely delete the parent (the project)
        const [result] = await pool.query("DELETE FROM PROJECTS WHERE project_id = ?", [projectId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        res.json({ success: true, message: "Project and associated documents deleted" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

app.get("/api/projects/:id/photos", async (req, res) => {
    const projectId = req.params.id;
    try {
        const [rows] = await pool.query(
            "SELECT * FROM PROJECTPHOTOS WHERE project_id = ?", 
            [projectId]
        )

        res.json(rows);
    }
        catch (error) { 
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" }
        )
    }
})

app.post("/api/projects/:id/photos", async (req, res ) => {
    const projectId = req.params.id;
    const { caption, url, photo_category, uploaded_by } = req.body;

    if (!caption || !url || !photo_category || !uploaded_by) {
        return res.status(400).json({ error: "Caption, URL, category, and uploader ID are required" });
    }

    try {
        await pool.query(
            "INSERT INTO PROJECTPHOTOS (project_id, uploaded_by, url, caption, photo_category) VALUES (?, ?, ?, ?, ?)",
            [projectId, uploaded_by, url, caption, photo_category]
        )
        res.json({ success: true, message: "Update added successfully" });
    }
        catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.get("/api/projects/:id/messages", async (req, res) => {
    const projectId = req.params.id;
    try {
        const [rows] = await pool.query(
            "SELECT m.*, u.name AS senderName FROM MESSAGES m LEFT JOIN USERS u ON m.sender_id = u.user_id WHERE m.project_id = ? ORDER BY m.sent_at ASC", 
            [projectId]
        )
        res.json(rows);
    } catch (error) { 
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.post("/api/projects/:id/messages", async (req, res) => {
    const projectId = req.params.id;
    const { sender_id, message } = req.body;

    if (!sender_id || !message) {
        return res.status(400).json({ error: "Sender ID and message are required" });
    }

    try {
        await pool.query(
            "INSERT INTO MESSAGES (project_id, sender_id, message) VALUES (?, ?, ?)",
            [projectId, sender_id, message]
        )
        res.json({ success: true, message: "Message sent successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.delete("/api/messages/:id", async (req, res) => {
    const messageId = req.params.id;

    try {
        const [result] = await pool.query("DELETE FROM MESSAGES WHERE message_id = ?", [messageId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Message not found" });
        }

        res.json({ success: true, message: "Message deleted successfully" });
    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

// Serve index.html for all non-API routes (client-side routing)
app.use((req, res, next) => {
    // Skip API requests
    if (req.path.startsWith('/api')) {
        return next();
    }
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

const port = Number(process.env.PORT) || 80;
app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
});