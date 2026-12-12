import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";

const app = express();
const port = process.env.PORT || 3000;
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));

const todos = [
  {
    _id: 1,
    title: "Learn Node.js",
    description: "Learn Node.js from scratch",
    date: new Date().toLocaleDateString(),
  },
  {
    _id: 2,
    title: "Plan the week",
    description: "Write down the most important tasks for this week",
    date: new Date().toLocaleDateString(),
  },
  {
    _id: 3,
    title: "Take a break",
    description: "Make time to rest and recharge",
    date: new Date().toLocaleDateString(),
  },
];

app.set("view engine", "ejs");
app.set("views", path.join(projectDirectory, "views"));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(projectDirectory, "public")));

app.get("/", (req, res) => {
  const searchQuery = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const normalizedQuery = searchQuery.toLocaleLowerCase();
  const matchingTodos = normalizedQuery
    ? todos.filter(({ title, description }) =>
        `${title} ${description}`.toLocaleLowerCase().includes(normalizedQuery),
      )
    : todos;

  res.render("home", { todos: matchingTodos, searchQuery });
});

app.post("/todo", (req, res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string" ? req.body.description.trim() : "";

  if (!title || !description) {
    return res.status(400).send("Please provide both a title and a description.");
  }

  todos.unshift({
    _id: Date.now(),
    title,
    description,
    date: new Date().toLocaleDateString(),
  });

  res.redirect("/");
});

app.post("/todo/:id/edit", (req, res) => {
  const todo = todos.find((item) => String(item._id) === req.params.id);

  if (!todo) {
    return res.status(404).send("That task could not be found.");
  }

  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string" ? req.body.description.trim() : "";

  if (!title || !description) {
    return res.status(400).send("Please provide both a title and a description.");
  }

  todo.title = title;
  todo.description = description;

  const searchQuery = typeof req.body.search === "string" ? req.body.search.trim() : "";
  res.redirect(searchQuery ? `/?search=${encodeURIComponent(searchQuery)}` : "/");
});

app.post("/todo/:id/delete", (req, res) => {
  const todoIndex = todos.findIndex((todo) => String(todo._id) === req.params.id);

  if (todoIndex === -1) {
    return res.status(404).send("That task could not be found.");
  }

  todos.splice(todoIndex, 1);

  const searchQuery = typeof req.body.search === "string" ? req.body.search.trim() : "";
  res.redirect(searchQuery ? `/?search=${encodeURIComponent(searchQuery)}` : "/");
});

app.get("/users", (req, res) => {
  res.json("users");
});

app.listen(port, () => {
  console.log(`Server is running at: http://localhost:${port}`);
});
