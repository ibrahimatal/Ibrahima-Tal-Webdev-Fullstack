import { useEffect, useState } from "react";
import EventForm from "./components/EventForm.jsx";

function App() {
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const url = query.trim()
          ? `/api/events?q=${encodeURIComponent(query.trim())}`
          : "/api/events";
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Server answered ${res.status}.`);
        }
        const data = await res.json();
        if (!ignore) {
          setEvents(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [query]);

  function handleCreated(newEvent) {
    setEvents((prev) => [...prev, newEvent]);
  }

  async function handleToggleGoing(event) {
    setError("");
    try {
      const res = await fetch(`/api/events/${event.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ going: !event.going }) }); const data = await res.json(); if (!res.ok) { throw new Error(data.error.message); } setEvents((prev) => prev.map((item) => (item.id === event.id ? data : item)) ); } catch (err) { setError(err.message); } }  async function handleDelete(id) { setError(""); try { const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error.message);
      }
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Campus Events</h1>

      <EventForm onCreated={handleCreated} />

      <div className="search">
        <label>
          Search events
          <input
            type="search"
            placeholder="Filter by title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {loading && <p>Loading events…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No events yet.</p>}

      <ul className="events">
        {events.map((event) => (
          <li key={event.id}>
            <span>
              <strong>{event.title}</strong>
              <br />
              <small>{event.date} · {event.place}</small>
            </span>
            <div className="actions">
              <button onClick={() => handleToggleGoing(event)}>
                {event.going ? "✓ Going" : "Going?"}
              </button>
              <button onClick={() => handleDelete(event.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;