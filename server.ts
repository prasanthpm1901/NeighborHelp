import express from "express";
import { createServer as createViteServer } from "vite";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("neighborhelp.db");
const JWT_SECRET = process.env.JWT_SECRET || "neighbor-help-secret-123";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address TEXT,
    area TEXT,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS help_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    location TEXT,
    urgency TEXT,
    datetime DATETIME,
    status TEXT DEFAULT 'open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    availability_days TEXT,
    availability_time TEXT,
    location TEXT,
    price REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER,
    reviewer_id INTEGER,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (reviewer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER,
    receiver_id INTEGER,
    content TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (receiver_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  app.use(express.json());
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  // WebSocket Chat Logic
  const clients = new Map<number, WebSocket>();

  wss.on("connection", (ws, req) => {
    let userId: number | null = null;

    ws.on("message", (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "auth") {
          try {
            const decoded = jwt.verify(data.token, JWT_SECRET) as any;
            userId = decoded.id;
            if (userId) clients.set(userId, ws);
          } catch (e) {
            ws.close();
          }
        } else if (data.type === "chat" && userId) {
          const { receiverId, content } = data;
          if (!receiverId || !content) return;
          
          const sender = db.prepare("SELECT name FROM users WHERE id = ?").get(userId) as any;
          
          db.prepare("INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)")
            .run(userId, receiverId, content);
          
          const receiverWs = clients.get(receiverId);
          if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
            receiverWs.send(JSON.stringify({
              type: "chat",
              senderId: userId,
              senderName: sender?.name || "Neighbor",
              content,
              timestamp: new Date().toISOString()
            }));
          }
        }
      } catch (err) {
        console.error("WS Message Error:", err);
      }
    });

    ws.on("close", () => {
      if (userId) clients.delete(userId);
    });
  });

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { name, email, phone, address, area, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }
    const hash = bcrypt.hashSync(password, 10);
    try {
      const result = db.prepare("INSERT INTO users (name, email, phone, address, area, password_hash) VALUES (?, ?, ?, ?, ?, ?)")
        .run(name, email, phone, address, area, hash);
      res.json({ id: result.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address, area: user.area } });
  });

  app.put("/api/users/profile", authenticate, (req: any, res) => {
    const { name, phone, address, area } = req.body;
    try {
      db.prepare("UPDATE users SET name = ?, phone = ?, address = ?, area = ? WHERE id = ?")
        .run(name, phone, address, area, req.user.id);
      
      const updatedUser = db.prepare("SELECT id, name, email, phone, address, area, role FROM users WHERE id = ?").get(req.user.id) as any;
      res.json(updatedUser);
    } catch (e) {
      res.status(400).json({ error: "Failed to update profile" });
    }
  });

  // Requests Routes
  app.get("/api/requests", (req, res) => {
    const { category, area, urgency } = req.query;
    let query = "SELECT r.*, u.name as user_name FROM help_requests r JOIN users u ON r.user_id = u.id WHERE 1=1";
    const params: any[] = [];
    if (category) { query += " AND category = ?"; params.push(category); }
    if (area) { query += " AND location LIKE ?"; params.push(`%${area}%`); }
    if (urgency) { query += " AND urgency = ?"; params.push(urgency); }
    query += " ORDER BY created_at DESC";
    const requests = db.prepare(query).all(...params);
    res.json(requests);
  });

  app.post("/api/requests", authenticate, (req: any, res) => {
    const { title, description, category, location, urgency, datetime } = req.body;
    const result = db.prepare("INSERT INTO help_requests (user_id, title, description, category, location, urgency, datetime) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(req.user.id, title, description, category, location, urgency, datetime);
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/requests/:id/status", authenticate, (req: any, res) => {
    const { status } = req.body;
    const { id } = req.params;
    
    if (!['open', 'accepted', 'completed'].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    try {
      const request = db.prepare("SELECT user_id FROM help_requests WHERE id = ?").get(id) as any;
      if (!request) return res.status(404).json({ error: "Request not found" });
      
      // Only owner or admin can update status
      if (request.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: "Unauthorized" });
      }

      db.prepare("UPDATE help_requests SET status = ? WHERE id = ?").run(status, id);
      res.json({ success: true, status });
    } catch (e) {
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // Services Routes
  app.get("/api/services", (req, res) => {
    const { category, area } = req.query;
    let query = "SELECT s.*, u.name as user_name FROM services s JOIN users u ON s.user_id = u.id WHERE 1=1";
    const params: any[] = [];
    if (category) { query += " AND category = ?"; params.push(category); }
    if (area) { query += " AND location LIKE ?"; params.push(`%${area}%`); }
    const services = db.prepare(query).all(...params);
    res.json(services);
  });

  app.post("/api/services", authenticate, (req: any, res) => {
    const { title, description, category, availability_days, availability_time, location, price } = req.body;
    const result = db.prepare("INSERT INTO services (user_id, title, description, category, availability_days, availability_time, location, price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(req.user.id, title, description, category, availability_days, availability_time, location, price);
    res.json({ id: result.lastInsertRowid });
  });

  // Messages History
  app.get("/api/messages/:otherId", authenticate, (req: any, res) => {
    const messages = db.prepare(`
      SELECT * FROM messages 
      WHERE (sender_id = ? AND receiver_id = ?) 
      OR (sender_id = ? AND receiver_id = ?)
      ORDER BY timestamp ASC
    `).all(req.user.id, req.params.otherId, req.params.otherId, req.user.id);
    res.json(messages);
  });

  // Admin Routes
  app.get("/api/admin/stats", authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
    const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
    const requestCount = db.prepare("SELECT COUNT(*) as count FROM help_requests").get() as any;
    const serviceCount = db.prepare("SELECT COUNT(*) as count FROM services").get() as any;
    res.json({ users: userCount.count, requests: requestCount.count, services: serviceCount.count });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
