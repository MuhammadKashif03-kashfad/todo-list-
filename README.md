# Todo List

A small Express, EJS, and MongoDB todo app. Tasks can be added, searched, edited, and removed.

## Run locally

```sh
npm install
npm run dev
```

Create a `.env` file with your MongoDB connection settings:

```env
MONGO_URI=your-mongodb-connection-string
MONGO_DB_NAME=todo-list
```

Then open [http://localhost:3000](http://localhost:3000). Todos are stored in MongoDB and remain available after the server restarts.
