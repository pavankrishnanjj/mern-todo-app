import "./App.css";
import { useState, useEffect } from "react";

// Locally: "/api/todos" (Vite proxy). Online: the Render backend URL from .env.production
const API = (import.meta.env.VITE_API_URL || "") + "/api/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "active" | "completed"
  const [editingId, setEditingId] = useState(null); // which todo is being edited
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);

  // Load todos when the page opens
  useEffect(() => {
    fetch(API)
      .then((res) => res.json())
      .then((data) => {
        setTodos(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Add a todo
  function handleAdd(e) {
    e.preventDefault();
    if (text.trim() === "") return;

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }),
    })
      .then((res) => res.json())
      .then((newTodo) => {
        setTodos([...todos, newTodo]);
        setText("");
      });
  }

  // Tick / untick a todo
  function handleToggle(todo) {
    fetch(`${API}/${todo._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    })
      .then((res) => res.json())
      .then((updatedTodo) => {
        setTodos(todos.map((t) => (t._id === updatedTodo._id ? updatedTodo : t)));
      });
  }

  // Delete a todo
  function handleDelete(id) {
    fetch(`${API}/${id}`, { method: "DELETE" }).then(() => {
      setTodos(todos.filter((t) => t._id !== id));
    });
  }

  // Start editing a todo
  function startEdit(todo) {
    setEditingId(todo._id);
    setEditText(todo.text);
  }

  // Save the edited text
  function saveEdit(id) {
    const newText = editText.trim();
    if (newText === "") {
      setEditingId(null);
      return;
    }

    fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newText }),
    })
      .then((res) => res.json())
      .then((updatedTodo) => {
        setTodos(todos.map((t) => (t._id === updatedTodo._id ? updatedTodo : t)));
        setEditingId(null);
      });
  }

  // Delete all completed todos
  function handleClearCompleted() {
    const completed = todos.filter((t) => t.completed);

    Promise.all(
      completed.map((t) => fetch(`${API}/${t._id}`, { method: "DELETE" }))
    ).then(() => {
      setTodos(todos.filter((t) => !t.completed));
    });
  }

  // Numbers for the header and progress bar
  const total = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = total - completedCount;
  const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  // Which todos to show, based on the filter
  const visibleTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  // Today's date, e.g. "Wednesday, 2 December"
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="page">
      <div className="app">
        {/* Header */}
        <header className="header">
          <div>
            <p className="date">{today}</p>
            <h1>My Todos</h1>
          </div>
          <div className="badge">{activeCount} left</div>
        </header>

        {/* Progress bar */}
        <div className="progress">
          <div className="progress-fill" style={{ width: `${percent}%` }}></div>
        </div>
        <p className="progress-text">
          {completedCount} of {total} done · {percent}%
        </p>

        {/* Add form */}
        <form className="add-form" onSubmit={handleAdd}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What needs to be done?"
          />
          <button type="submit">+ Add</button>
        </form>

        {/* Filter buttons */}
        <div className="filters">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              className={filter === f ? "filter active" : "filter"}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Todo list */}
        {loading ? (
          <p className="empty">Loading...</p>
        ) : visibleTodos.length === 0 ? (
          <p className="empty">
            {filter === "completed"
              ? "Nothing completed yet."
              : filter === "active"
              ? "All done! 🎉"
              : "No todos yet. Add one above!"}
          </p>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <li key={todo._id} className={todo.completed ? "todo done" : "todo"}>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggle(todo)}
                  />
                  <span className="checkmark"></span>
                </label>

                {editingId === todo._id ? (
                  <input
                    className="edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={() => saveEdit(todo._id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(todo._id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    autoFocus
                  />
                ) : (
                  <span className="todo-text" onDoubleClick={() => startEdit(todo)}>
                    {todo.text}
                  </span>
                )}

                <button className="icon-btn edit" onClick={() => startEdit(todo)} title="Edit">
                  ✎
                </button>
                <button
                  className="icon-btn delete"
                  onClick={() => handleDelete(todo._id)}
                  title="Delete"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Footer */}
        <footer className="footer">
          <span>Double-click a todo to edit</span>
          {completedCount > 0 && (
            <button className="clear-btn" onClick={handleClearCompleted}>
              Clear completed
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

export default App;