# Simple Inventory Management System

A beginner-friendly Inventory Management System built using **Node.js**, **Express**, **Bootstrap**, and **SQLite**.

## Features

- Add new products with name, description, and quantity.
- View all products in a table.
- Edit existing products.
- Delete products from the inventory.

## Tech Stack

- **Backend:** Node.js + Express
- **Frontend:** HTML + Bootstrap
- **Database:** SQLite

## Installation Steps

1. Clone this repository or create a folder for your project:

   ```bash
   mkdir inventory-system
   cd inventory-system
   ```

2. Initialize npm and install dependencies:

   ```bash
   npm init -y
   npm install express sqlite3 ejs body-parser
   ```

3. Create the project structure:

   ```
   inventory-system/
   ├── views/
   │   ├── index.ejs
   │   ├── add.ejs
   │   └── edit.ejs
   ├── public/
   │   └── css/
   ├── app.js
   ├── database.db
   └── README.md
   ```

4. Run the application:
   ```bash
   node app.js
   ```
   Your app will run on [http://localhost:5000](http://localhost:5000).

## Sample Products Data

Here are some example entries you can use:

| Name               | Description                 | Quantity |
| ------------------ | --------------------------- | -------- |
| Apple iPhone 15    | Latest Apple smartphone     | 10       |
| Samsung Galaxy S24 | Flagship Samsung phone      | 8        |
| Lenovo ThinkPad    | Durable business laptop     | 5        |
| Logitech Mouse     | Wireless ergonomic mouse    | 25       |
| Sony Headphones    | Noise-cancelling headphones | 12       |

You can insert them into the database with SQL:

```sql
INSERT INTO products (name, description, quantity) VALUES
('Apple iPhone 15', 'Latest Apple smartphone', 10),
('Samsung Galaxy S24', 'Flagship Samsung phone', 8),
('Lenovo ThinkPad', 'Durable business laptop', 5),
('Logitech Mouse', 'Wireless ergonomic mouse', 25),
('Sony Headphones', 'Noise-cancelling headphones', 12);
```
