import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [systemStatus, setSystemStatus] = useState({
    api: "checking",
    database: "checking"
  });

  const remaining = useMemo(
    () => todos.filter((todo) => !todo.completed).length,
    [todos]
  );
  const completed = useMemo(
    () => todos.filter((todo) => todo.completed).length,
    [todos]
  );
  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((todo) => !todo.completed);
    if (filter === "completed") return todos.filter((todo) => todo.completed);
    return todos;
  }, [todos, filter]);

  const fetchTodos = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/todos");
      setTodos(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load todos");
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemStatus = async () => {
    try {
      const { data } = await api.get("/health");
      setSystemStatus({
        api: data.status || "ok",
        database: data.database || "connected"
      });
    } catch (_err) {
      setSystemStatus({
        api: "down",
        database: "disconnected"
      });
    }
  };

  useEffect(() => {
    fetchTodos();
    fetchSystemStatus();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    setError("");

    try {
      const { data } = await api.post("/todos", { title: title.trim() });
      setTodos((previous) => [data, ...previous]);
      setTitle("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add todo");
    }
  };

  const toggleTodo = async (todo) => {
    setError("");

    try {
      const { data } = await api.put(`/todos/${todo._id}`, {
        completed: !todo.completed
      });

      setTodos((previous) =>
        previous.map((item) => (item._id === data._id ? data : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update todo");
    }
  };

  const deleteTodo = async (id) => {
    setError("");

    try {
      await api.delete(`/todos/${id}`);
      setTodos((previous) => previous.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete todo");
    }
  };

  const clearCompleted = async () => {
    setError("");
    const completedTodos = todos.filter((todo) => todo.completed);

    try {
      await Promise.all(completedTodos.map((todo) => api.delete(`/todos/${todo._id}`)));
      setTodos((previous) => previous.filter((todo) => !todo.completed));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear completed tasks");
    }
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-10 md:px-6">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <div className="bg-orb bg-orb-c" />

      <div className="mx-auto w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl backdrop-blur-xl md:p-8">
        <header className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-cyan-300">{today}</p>
            <h1 className="mt-2 text-4xl font-semibold text-white md:text-5xl">Task Orbit</h1>
            <p className="mt-2 text-sm text-slate-300">
              {remaining} active, {completed} completed
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200">
            API: {systemStatus.api} | DB: {systemStatus.database}
          </div>
        </header>

        <form className="mb-4 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 rounded-xl border border-white/15 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-cyan-300"
          />
          <button
            type="submit"
            className="rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200"
          >
            Add Task
          </button>
        </form>

        <div className="mb-5 flex flex-wrap items-center gap-2">
          {["all", "active", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-sm capitalize transition ${
                filter === tab
                  ? "bg-cyan-300 text-slate-950"
                  : "bg-white/5 text-slate-200 hover:bg-white/10"
              }`}
            >
              {tab}
            </button>
          ))}
          {completed > 0 && (
            <button
              onClick={clearCompleted}
              className="ml-auto rounded-lg bg-rose-400/15 px-3 py-1.5 text-sm text-rose-200 transition hover:bg-rose-400/25"
            >
              Clear Completed
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-300/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </div>
        )}

        <div>
          {loading ? (
            <p className="text-slate-300">Loading tasks...</p>
          ) : filteredTodos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-7 text-center text-slate-300">
              No tasks in this view.
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredTodos.map((todo, index) => (
                <li
                  key={todo._id}
                  className="task-card animate-rise flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3"
                  style={{ animationDelay: `${Math.min(index * 60, 320)}ms` }}
                >
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo)}
                      className="h-4 w-4 rounded border-slate-400 bg-transparent text-cyan-300"
                    />
                    <span className={todo.completed ? "text-slate-500 line-through" : "text-slate-100"}>
                      {todo.title}
                    </span>
                  </label>
                  <button
                    onClick={() => deleteTodo(todo._id)}
                    className="rounded-lg bg-rose-400/15 px-3 py-1.5 text-sm text-rose-200 transition hover:bg-rose-400/25"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
