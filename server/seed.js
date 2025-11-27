const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const Recipe = require("./models/Recipe");

const jsonPath = path.join(__dirname, "..", "data", "recipes.json");

if (!fs.existsSync(jsonPath)) {
  console.log("ERROR: recipes.json not found in data/ folder!");
  process.exit(1);
}

mongoose
  .connect("mongodb://127.0.0.1:27017/recipesdb")
  .then(() => console.log("Connected to MongoDB"));

const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const recipes = Object.values(data).map((r) => ({
  cuisine: r.cuisine || null,
  title: r.title || "No Title",
  rating: r.rating === "N/A" || isNaN(r.rating) ? null : Number(r.rating),
  prep_time: isNaN(r.prep_time) ? null : Number(r.prep_time),
  cook_time: isNaN(r.cook_time) ? null : Number(r.cook_time),
  total_time: isNaN(r.total_time) ? null : Number(r.total_time),
  description: r.description || "",
  nutrients: r.nutrients || {},
  serves: r.serves || null,
}));

async function run() {
  await Recipe.deleteMany({});
  await Recipe.insertMany(recipes);
  console.log(`SUCCESS: ${recipes.length} recipes loaded!`);
  mongoose.connection.close();
}
run();
