// queries.js - MongoDB Queries for plp_bookstore database


const { MongoClient } = require('mongodb');

// Connection URI
const uri = 'mongodb+srv://root:username.mongodb.net/';
const dbName = 'plp_bookstore';
const collectionName = 'books';

async function runQueries() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db(dbName);
    const books = db.collection(collectionName);

    // ============================================
    // TASK 2: Basic CRUD Operations
    // ============================================
    console.log("=== TASK 2: Basic CRUD Operations ===\n");

    // 1. Find all books in a specific genre
    console.log("1. Find all books in Fiction genre:");
    const fictionBooks = await books.find({ genre: "Fiction" }).toArray();
    console.log(fictionBooks);
    console.log(`Found ${fictionBooks.length} fiction books\n`);

    // 2. Find books published after 1950
    console.log("2. Find books published after 1950:");
    const recentBooks = await books.find({ published_year: { $gt: 1950 } }).toArray();
    console.log(recentBooks);
    console.log(`Found ${recentBooks.length} books published after 1950\n`);

    // 3. Find books by George Orwell
    console.log("3. Find books by George Orwell:");
    const orwellBooks = await books.find({ author: "George Orwell" }).toArray();
    console.log(orwellBooks);
    console.log(`Found ${orwellBooks.length} books by George Orwell\n`);

    // 4. Update the price of "1984"
    console.log("4. Update the price of '1984' to $13.99:");
    const updateResult = await books.updateOne(
      { title: "1984" },
      { $set: { price: 13.99 } }
    );
    console.log(`Matched: ${updateResult.matchedCount}, Modified: ${updateResult.modifiedCount}`);
    
    const updated1984 = await books.findOne({ title: "1984" });
    console.log("Updated book:", updated1984);
    console.log();

    // 5. Delete "The Catcher in the Rye"
    console.log("5. Delete 'The Catcher in the Rye':");
    const deleteResult = await books.deleteOne({ title: "The Catcher in the Rye" });
    console.log(`Deleted ${deleteResult.deletedCount} book(s)`);
    
    const totalBooks = await books.countDocuments();
    console.log(`Total books remaining: ${totalBooks}\n`);

    // ============================================
    // TASK 3: Advanced Queries
    // ============================================
    console.log("=== TASK 3: Advanced Queries ===\n");

    // 1. Books in stock AND published after 2010
    console.log("1. Books in stock AND published after 2010:");
    const inStockRecent = await books.find({
      in_stock: true,
      published_year: { $gt: 2010 }
    }).toArray();
    console.log(inStockRecent);
    console.log(`Found ${inStockRecent.length} books\n`);

    // 2. Projection - only title, author, and price
    console.log("2. Projection - only title, author, and price:");
    const projectedBooks = await books.find(
      {},
      { projection: { title: 1, author: 1, price: 1, _id: 0 } }
    ).toArray();
    console.log(projectedBooks);
    console.log();

    // 3a. Sort by price (ascending)
    console.log("3a. Sort books by price (ascending):");
    const sortedAsc = await books.find().sort({ price: 1 }).toArray();
    sortedAsc.forEach(book => {
      console.log(`  - ${book.title}: $${book.price}`);
    });
    console.log();

    // 3b. Sort by price (descending)
    console.log("3b. Sort books by price (descending):");
    const sortedDesc = await books.find().sort({ price: -1 }).toArray();
    sortedDesc.forEach(book => {
      console.log(`  - ${book.title}: $${book.price}`);
    });
    console.log();

    // 4. Pagination - 5 books per page
    console.log("4a. Pagination - Page 1 (5 books per page):");
    const page1 = await books.find()
      .sort({ title: 1 })
      .limit(5)
      .skip(0)
      .toArray();
    page1.forEach((book, i) => {
      console.log(`  ${i + 1}. ${book.title}`);
    });
    console.log();

    console.log("4b. Pagination - Page 2:");
    const page2 = await books.find()
      .sort({ title: 1 })
      .limit(5)
      .skip(5)
      .toArray();
    page2.forEach((book, i) => {
      console.log(`  ${i + 1}. ${book.title}`);
    });
    console.log();

    console.log("4c. Pagination - Page 3:");
    const page3 = await books.find()
      .sort({ title: 1 })
      .limit(5)
      .skip(10)
      .toArray();
    page3.forEach((book, i) => {
      console.log(`  ${i + 1}. ${book.title}`);
    });
    console.log();

    // ============================================
    // TASK 4: Aggregation Pipeline
    // ============================================
    console.log("=== TASK 4: Aggregation Pipeline ===\n");

    // 1. Average price by genre
    console.log("1. Average price of books by genre:");
    const avgByGenre = await books.aggregate([
      {
        $group: {
          _id: "$genre",
          averagePrice: { $avg: "$price" },
          bookCount: { $sum: 1 }
        }
      },
      {
        $sort: { averagePrice: -1 }
      }
    ]).toArray();
    console.log(avgByGenre);
    console.log();

    // 2. Author with most books
    console.log("2. Author with the most books:");
    const topAuthor = await books.aggregate([
      {
        $group: {
          _id: "$author",
          bookCount: { $sum: 1 },
          books: { $push: "$title" }
        }
      },
      {
        $sort: { bookCount: -1 }
      },
      {
        $limit: 1
      }
    ]).toArray();
    console.log(topAuthor);
    console.log();

    // 2b. All authors with book counts
    console.log("2b. All authors with their book counts:");
    const allAuthors = await books.aggregate([
      {
        $group: {
          _id: "$author",
          bookCount: { $sum: 1 },
          books: { $push: "$title" }
        }
      },
      {
        $sort: { bookCount: -1 }
      }
    ]).toArray();
    console.log(allAuthors);
    console.log();

    // 3. Books by publication decade
    console.log("3. Books grouped by publication decade:");
    const byDecade = await books.aggregate([
      {
        $addFields: {
          decade: {
            $concat: [
              { $toString: { $multiply: [{ $floor: { $divide: ["$published_year", 10] } }, 10] } },
              "s"
            ]
          }
        }
      },
      {
        $group: {
          _id: "$decade",
          bookCount: { $sum: 1 },
          books: { $push: { title: "$title", year: "$published_year" } }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]).toArray();
    console.log(JSON.stringify(byDecade, null, 2));
    console.log();

    // ============================================
    // TASK 5: Indexing
    // ============================================
    console.log("=== TASK 5: Indexing ===\n");

    // 1. Create index on title
    console.log("1. Creating index on title field:");
    await books.createIndex({ title: 1 });
    console.log("✅ Index created on title\n");

    // 2. Create compound index on author and published_year
    console.log("2. Creating compound index on author and published_year:");
    await books.createIndex({ author: 1, published_year: -1 });
    console.log("✅ Compound index created\n");

    // 3. View all indexes
    console.log("3. All indexes on books collection:");
    const indexes = await books.indexes();
    console.log(indexes);
    console.log();

    // 4. Performance analysis with explain()
    console.log("4a. Query performance WITH index on title:");
    const explainWithIndex = await books.find({ title: "1984" })
      .explain("executionStats");
    console.log(`Execution time: ${explainWithIndex.executionStats.executionTimeMillis}ms`);
    console.log(`Documents examined: ${explainWithIndex.executionStats.totalDocsExamined}`);
    console.log(`Index used: ${explainWithIndex.executionStats.executionStages.stage}\n`);

    console.log("4b. Compound index - query by author:");
    const explainAuthor = await books.find({ author: "J.R.R. Tolkien" })
      .explain("executionStats");
    console.log(`Execution time: ${explainAuthor.executionStats.executionTimeMillis}ms`);
    console.log(`Documents examined: ${explainAuthor.executionStats.totalDocsExamined}`);
    console.log();

    console.log("4c. Compound index - query by author and year:");
    const explainCompound = await books.find({ 
      author: "J.R.R. Tolkien",
      published_year: { $gte: 1950 }
    }).explain("executionStats");
    console.log(`Execution time: ${explainCompound.executionStats.executionTimeMillis}ms`);
    console.log(`Documents examined: ${explainCompound.executionStats.totalDocsExamined}`);
    console.log();

    // ============================================
    // BONUS: Additional Queries
    // ============================================
    console.log("=== BONUS: Additional Queries ===\n");

    // Most expensive book
    console.log("1. Most expensive book:");
    const mostExpensive = await books.find().sort({ price: -1 }).limit(1).toArray();
    console.log(mostExpensive);
    console.log();

    // Books with more than 300 pages
    console.log("2. Books with more than 300 pages:");
    const longBooks = await books.find({ pages: { $gt: 300 } }).toArray();
    console.log(`Found ${longBooks.length} books:`);
    longBooks.forEach(book => {
      console.log(`  - ${book.title}: ${book.pages} pages`);
    });
    console.log();

    // Out of stock books
    console.log("3. Out-of-stock books:");
    const outOfStock = await books.find({ in_stock: false }).toArray();
    console.log(`Found ${outOfStock.length} books:`);
    outOfStock.forEach(book => {
      console.log(`  - ${book.title}`);
    });
    console.log();

    // Books within price range
    console.log("4. Books between $10 and $15:");
    const priceRange = await books.find({
      price: { $gte: 10, $lte: 15 }
    }).toArray();
    priceRange.forEach(book => {
      console.log(`  - ${book.title}: $${book.price}`);
    });
    console.log();

    // Total value of books in stock
    console.log("5. Total value of books in stock:");
    const totalValue = await books.aggregate([
      {
        $match: { in_stock: true }
      },
      {
        $group: {
          _id: null,
          totalValue: { $sum: "$price" },
          bookCount: { $sum: 1 }
        }
      }
    ]).toArray();
    console.log(totalValue);
    console.log();

    console.log("=== All Queries Completed Successfully! ===");

  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await client.close();
    console.log('\n🔌 Connection closed');
  }
}

// Run the queries
runQueries().catch(console.error);