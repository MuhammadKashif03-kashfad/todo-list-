import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import path from "node:path";

const app = express();
const port = process.env.PORT || 3000;
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false },
);

const Todo = mongoose.model("Todo", todoSchema);

app.set("view engine", "ejs");
app.set("views", path.join(projectDirectory, "views"));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(projectDirectory, "public")));

app.get("/", async (req, res, next) => {
  try {
    const searchQuery = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const filter = searchQuery
      ? {
          $or: [
            { title: { $regex: escapeRegex(searchQuery), $options: "i" } },
            { description: { $regex: escapeRegex(searchQuery), $options: "i" } },
          ],
        }
      : {};

    const records = await Todo.find(filter).sort({ date: -1, _id: -1 }).lean();
    const todos = records.map((todo) => ({
      ...todo,
      date: new Date(todo.date).toLocaleDateString(),
    }));

    res.render("home", { todos, searchQuery });
  } catch (error) {
    next(error);
  }
});

app.post("/todo", async (req, res, next) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string" ? req.body.description.trim() : "";

  if (!title || !description) {
    return res.status(400).send("Please provide both a title and a description.");
  }

  try {
    await Todo.create({ title, description });
    res.redirect("/");
  } catch (error) {
    next(error);
  }
});

app.post("/todo/:id/edit", async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).send("That task could not be found.");
  }

  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string" ? req.body.description.trim() : "";

  if (!title || !description) {
    return res.status(400).send("Please provide both a title and a description.");
  }

  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true, runValidators: true },
    );

    if (!todo) {
      return res.status(404).send("That task could not be found.");
    }

    redirectToList(res, req.body.search);
  } catch (error) {
    next(error);
  }
});

app.post("/todo/:id/delete", async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).send("That task could not be found.");
  }

  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);

    if (!todo) {
      return res.status(404).send("That task could not be found.");
    }

    redirectToList(res, req.body.search);
  } catch (error) {
    next(error);
  }
});

app.get("/users", (req, res) => {
  res.json("users");
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function redirectToList(res, search) {
  const searchQuery = typeof search === "string" ? search.trim() : "";
  res.redirect(searchQuery ? `/?search=${encodeURIComponent(searchQuery)}` : "/");
}

async function startServer() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing from the .env file.");
  }

  await mongoose.connect(mongoUri, {
    dbName: process.env.MONGO_DB_NAME || "todo-list",
  });
  console.log("Connected to MongoDB.");

  app.listen(port, () => {
    console.log(`Server is running at: http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error(`Unable to start the app (${error.name}). Check the MongoDB URI, Atlas network access, and database user permissions.`);
  process.exitCode = 1;
});
