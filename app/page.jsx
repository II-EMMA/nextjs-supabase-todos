"use client";

import { useState, useEffect } from "react";

export default function TodoPage() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all todos from /api/todos
  async function getTodos() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/todos");
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to fetch todos");
      if (data.todos) setTodos(data.todos);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Fetch todos automatically when the page loads
  useEffect(() => {
    getTodos();
  }, []);

  // Add a new todo via POST /api/todos
  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to create todo");

      // Clear input and refresh list
      setTitle("");
      await getTodos();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white tracking-wide">
            Supabase Todos
          </h1>
          <button
            onClick={getTodos}
            disabled={loading}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="p-6">
          {/* Error Banner */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">
              <p className="font-medium">Error</p>
              <p>{error}</p>
            </div>
          )}

          {/* Create Todo Form */}
          <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              disabled={submitting}
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 placeholder-slate-400 text-sm transition disabled:bg-slate-100"
            />
            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {submitting ? "Adding..." : "Add"}
            </button>
          </form>

          {/* Todo List */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Task List ({todos.length})
            </h2>

            {loading && todos.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                Loading tasks from Supabase...
              </div>
            ) : todos.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm bg-slate-50 border border-dashed border-slate-200 rounded-lg">
                No tasks found. Add one above!
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {todos.map((todo) => (
                  <li
                    key={todo.id || todo.title}
                    className="p-3.5 bg-white hover:bg-slate-50 flex items-center justify-between text-sm text-slate-700 transition"
                  >
                    <span className="font-medium">{todo.title}</span>
                    <span className="text-xs text-slate-400">
                      {todo.created_at
                        ? new Date(todo.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Just now"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
