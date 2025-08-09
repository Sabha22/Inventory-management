const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// SQLite DB (file-based)
const db = new sqlite3.Database(path.join(__dirname, 'inventory.db'), (err) => {
  if (err) {
    console.error('Failed to connect to DB', err);
    process.exit(1);
  }
  console.log('✅ Connected to SQLite database.');
});

// Helper Promise wrappers
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Create table if not exists
const createTableSQL = `
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  price REAL NOT NULL DEFAULT 0,
  category TEXT
)`;
run(createTableSQL).then(() => console.log('✅ products table ready')).catch(console.error);

// API routes

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const rows = await all('SELECT * FROM products ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Add product
app.post('/api/products', async (req, res) => {
  try {
    const { name, quantity = 0, price = 0, category = '' } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const result = await run(
      'INSERT INTO products (name, quantity, price, category) VALUES (?, ?, ?, ?)',
      [name, parseInt(quantity, 10), parseFloat(price), category]
    );
    const product = await get('SELECT * FROM products WHERE id = ?', [result.id]);
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add product' });
  }
});

// Update product
app.put('/api/products/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { name, quantity = 0, price = 0, category = '' } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    await run(
      'UPDATE products SET name = ?, quantity = ?, price = ?, category = ? WHERE id = ?',
      [name, parseInt(quantity, 10), parseFloat(price), category, id]
    );
    const product = await get('SELECT * FROM products WHERE id = ?', [id]);
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product
app.delete('/api/products/:id', async (req, res) => {
  try {
    await run('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete' });
  }
});

// Fallback to serve frontend index.html 
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Start
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
