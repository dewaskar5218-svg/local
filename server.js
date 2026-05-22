const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database("./database.db");

// CREATE TABLES

db.serialize(() => {

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      mobile TEXT UNIQUE,
      password TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller TEXT,
      itemName TEXT,
      price TEXT,
      category TEXT,
      foodType TEXT,
      image TEXT,
      description TEXT
    )
  `);

});

// REGISTER

app.post("/register", (req, res) => {

  const { name, mobile, password } = req.body;

  db.run(
    `
    INSERT INTO users (name, mobile, password)
    VALUES (?, ?, ?)
    `,
    [name, mobile, password],
    function(err) {

      if (err) {

        res.status(500).json({
          success: false,
          message: "User already exists"
        });

      } else {

        res.json({
          success: true
        });

      }

    }
  );

});

// LOGIN

app.post("/login", (req, res) => {

  const { mobile, password } = req.body;

  db.get(
    `
    SELECT * FROM users
    WHERE mobile = ? AND password = ?
    `,
    [mobile, password],
    (err, row) => {

      if (row) {

        res.json({
          success: true,
          user: row
        });

      } else {

        res.json({
          success: false,
          message: "Invalid credentials"
        });

      }

    }
  );

});

// ADD ITEM

app.post("/add-item", (req, res) => {

  const {
    seller,
    itemName,
    price,
    category,
    foodType,
    image,
    description
  } = req.body;

  db.run(
    `
    INSERT INTO items
    (seller, itemName, price, category, foodType, image, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [
      seller,
      itemName,
      price,
      category,
      foodType,
      image,
      description
    ],
    function(err) {

      if (err) {

        res.status(500).json({
          success: false
        });

      } else {

        res.json({
          success: true
        });

      }

    }
  );

});

// GET ITEMS

app.get("/items", (req, res) => {

  db.all(
    "SELECT * FROM items ORDER BY id DESC",
    [],
    (err, rows) => {

      res.json(rows);

    }
  );

});

// HOME PAGE

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/local.html");
});

// START SERVER

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});