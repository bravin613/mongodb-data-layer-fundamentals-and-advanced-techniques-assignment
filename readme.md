# MongoDB Bookstore Project - Week 1

This project demonstrates MongoDB fundamentals including CRUD operations, advanced queries, aggregation pipelines, and indexing using a bookstore database.

## 📋 Database Schema

**Database Name:** `plp_bookstore`  
**Collection Name:** `books`

### Book Document Structure
```javascript
{
  title: String,
  author: String,
  genre: String,
  published_year: Number,
  price: Number,
  in_stock: Boolean,
  pages: Number,
  publisher: String
}
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js installed on your machine
- MongoDB Atlas account OR local MongoDB installation
- MongoDB Shell (mongosh) installed

### Step 1: Install Dependencies
```bash
npm install mongodb
```

### Step 2: Configure Connection
Update the MongoDB connection string in `insert_books.js`:
```javascript
const uri = 'mongodb+srv://username.mongodb.net/';
```

### Step 3: Insert Sample Data
Run the insert script to populate your database with 12 sample books:
```bash
node insert_books.js
```

Expected output:
```
Connected to MongoDB server
12 books were successfully inserted into the database
```

### Step 4: Run Queries
You can run the queries in two ways:

**Option 1: Using MongoDB Shell (mongosh)**
```bash
mongosh "mongodb+srv://root:username.mongodb.net/"
```
Then copy and paste queries from `queries.js`

**Option 2: Using MongoDB Compass**
1. Open MongoDB Compass
2. Connect using your connection string
3. Navigate to `plp_bookstore` database → `books` collection
4. Use the MongoDB shell at the bottom to run queries

## 📝 Query Examples

### Task 2: Basic CRUD Operations

```javascript
// Find books by genre
db.books.find({ genre: "Fiction" })

// Find books published after 1950
db.books.find({ published_year: { $gt: 1950 } })

// Update book price
db.books.updateOne(
  { title: "1984" },
  { $set: { price: 13.99 } }
)

// Delete a book
db.books.deleteOne({ title: "The Catcher in the Rye" })
```

### Task 3: Advanced Queries

```javascript
// Books in stock AND published after 2010
db.books.find({
  in_stock: true,
  published_year: { $gt: 2010 }
})

// Projection (specific fields only)
db.books.find(
  {},
  { title: 1, author: 1, price: 1, _id: 0 }
)

// Sorting
db.books.find().sort({ price: 1 })  // Ascending
db.books.find().sort({ price: -1 }) // Descending

// Pagination (5 per page)
db.books.find().limit(5).skip(0)  // Page 1
db.books.find().limit(5).skip(5)  // Page 2
```

### Task 4: Aggregation Pipeline

```javascript
// Average price by genre
db.books.aggregate([
  {
    $group: {
      _id: "$genre",
      averagePrice: { $avg: "$price" }
    }
  }
])

// Author with most books
db.books.aggregate([
  {
    $group: {
      _id: "$author",
      bookCount: { $sum: 1 }
    }
  },
  { $sort: { bookCount: -1 } },
  { $limit: 1 }
])
```

### Task 5: Indexing

```javascript
// Create indexes
db.books.createIndex({ title: 1 })
db.books.createIndex({ author: 1, published_year: -1 })

// View indexes
db.books.getIndexes()

// Performance analysis
db.books.find({ title: "1984" }).explain("executionStats")
```

## 📊 Sample Data Overview

The database contains 12 classic books including:
- Fiction: "To Kill a Mockingbird", "The Great Gatsby", "The Alchemist"
- Dystopian: "1984", "Brave New World"
- Fantasy: "The Hobbit", "The Lord of the Rings"
- Romance: "Pride and Prejudice"
- And more...

### Books by Genre:
- Fiction: 4 books
- Dystopian: 2 books
- Fantasy: 2 books
- Political Satire: 1 book
- Romance: 1 book
- Adventure: 1 book
- Gothic Fiction: 1 book

### Price Range:
- Minimum: $7.99 (Pride and Prejudice)
- Maximum: $19.99 (The Lord of the Rings)
- Average: ~$11.36

## 🎯 Learning Outcomes

After completing this project, you will understand:

1. **CRUD Operations**: Create, Read, Update, Delete documents
2. **Query Operators**: `$gt`, `$lt`, `$gte`, `$lte`, `$and`, `$or`
3. **Projection**: Selecting specific fields in results
4. **Sorting**: Ordering results by fields
5. **Pagination**: Using `limit()` and `skip()`
6. **Aggregation**: `$group`, `$match`, `$sort`, `$avg`, `$sum`
7. **Indexing**: Creating indexes for performance optimization
8. **Performance Analysis**: Using `explain()` method

## 🔍 Performance Notes

### Without Index:
- Full collection scan (COLLSCAN)
- Examines all documents
- Slower for large datasets

### With Index:
- Index scan (IXSCAN)
- Examines only relevant documents
- Significantly faster for large datasets

## 📁 Project Structure

```
mongodb-bookstore/
│
├── insert_books.js      # Script to populate database
├── queries.js           # All MongoDB queries
├── README.md           # This file
└── screenshots/        # Database screenshots
```



## 👤 Author

Bravin Musali
PLP Academy - Week 1 Assignment

---

