import { MongoClient, ObjectId } from "mongodb";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

// Load environment variables
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = "corporatesaathi";

const client = new MongoClient(MONGO_URI);

// Convert string IDs to ObjectIds recursively
const convertToObjectId = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(convertToObjectId);
  } else if (obj !== null && typeof obj === "object") {
    const newObj = {};
    for (const [key, value] of Object.entries(obj)) {
      // Convert _id and fields ending with _id to ObjectId
      if (key === "_id" || key.endsWith("_id")) {
        // Only convert if it's a 24-character hex string and not null
        if (
          value &&
          typeof value === "string" &&
          /^[0-9a-f]{24}$/i.test(value)
        ) {
          newObj[key] = new ObjectId(value);
        } else {
          newObj[key] = value;
        }
      } else {
        newObj[key] = convertToObjectId(value);
      }
    }
    return newObj;
  }
  return obj;
};

const seedDatabase = async () => {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB");

    const db = client.db(DB_NAME);

    // Load JSON file
    const filePath = path.join(process.cwd(), "database.json");
    if (!fs.existsSync(filePath)) {
      throw new Error("database.json file not found!");
    }
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    console.log("\n🗑️  Clearing existing collections...");

    // Insert data into collections
    for (const [collectionName, documents] of Object.entries(data)) {
      const collection = db.collection(collectionName);

      // Clear existing documents
      const deleteResult = await collection.deleteMany({});
      console.log(
        `   Cleared ${deleteResult.deletedCount} documents from ${collectionName}`
      );

      // Skip if no documents to insert
      if (!documents || documents.length === 0) {
        console.log(`   ℹ️  No documents to insert into ${collectionName}`);
        continue;
      }

      // Convert string IDs to ObjectIds
      const convertedDocuments = convertToObjectId(documents);

      await collection.insertMany(convertedDocuments);
      console.log(
        `   ✅ Inserted ${documents.length} documents into ${collectionName}`
      );
    }

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   Database: ${DB_NAME}`);
    console.log(`   Collections seeded: ${Object.keys(data).length}`);

    process.exit(0);
  } catch (err) {
    console.error("\n❌ Error seeding database:", err.message);
    console.error(err);
    process.exit(1);
  }
};

seedDatabase();
