import { useState } from "react";

function EventForm({ onCreated, onUnauthorized }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [errors, setErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    setErrors({});

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, date, place })
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401 && onUnauthorized) {
          onUnauthorized();
        }
        setErrors(data.error.details ?? { form: data.error.message });
        return;
      }

      onCreated(data);
      setTitle("");
      setDate("");
      setPlace("");
    } catch {
      setErrors({ form: "Cannot reach the server." });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>Add an event</h2>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      {errors.title && <p className="error">{errors.title}</p>}
      <label>
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      {errors.date && <p className="error">{errors.date}</p>}
      <label>
        Place
        <input value={place} onChange={(e) => setPlace(e.target.value)} />
      </label>
      {errors.place && <p className="error">{errors.place}</p>}
      {errors.form && <p className="error">{errors.form}</p>}
      <button type="submit">Add</button>
    </form>
  );
}

export default EventForm;
