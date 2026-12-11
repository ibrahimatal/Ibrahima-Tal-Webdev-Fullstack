import express from "express";

const app = express();
const PORT = 3000;

// ---- Data (in memory) ----
const events = [
  { id: "e1", title: "Hackathon Kick-off", date: "2026-12-04", place: "Main Hall", going: false },
  { id: "e2", title: "Football: CS vs EE", date: "2026-12-06", place: "Sports Field", going: false },
  { id: "e3", title: "Career Talk: Working Remotely", date: "2026-12-10", place: "Room B12", going: false }
];
let nextId = 4;

function sendError(res, status, code, message, details) {
  const error = { code, message };
  if (details) {
    error.details = details;
  }
  return res.status(status).json({ error });
}

function validateEvent(body) {
  const errors = {};

  if (typeof body.title !== "string" || body.title.trim() === "") {
    errors.title = "A title is required.";
  }
  if (typeof body.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    errors.date = "The date must look like 2026-12-31.";
  }
  if (typeof body.place !== "string" || body.place.trim() === "") {
    errors.place = "A place is required.";
  }

  return errors;
}

// ---- Middleware ----
app.use(express.json());

// ---- Routes ----
app.get("/api/events", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  if (!q) {
    return res.json(events);
  }
  const filtered = events.filter((event) =>
    event.title.toLowerCase().includes(q)
  );
  return res.json(filtered);
});

app.post("/api/events", (req, res) => {
  const body = req.body ?? {};
  const errors = validateEvent(body);

  if (Object.keys(errors).length > 0) {
    return sendError(res, 422, "VALIDATION_ERROR", "Please correct the event.", errors);
  }

  const event = {
    id: `e${nextId++}`,
    title: body.title.trim(),
    date: body.date,
    place: body.place.trim(),
    going: false
  };
  events.push(event);

  return res.status(201).json(event);
});

app.patch("/api/events/:id", (req, res) => {
  const event = events.find((e) => e.id === req.params.id);
  if (!event) {
    return sendError(res, 404, "NOT_FOUND", `No event with id "${req.params.id}".`);
  }

  const body = req.body ?? {};
  if (typeof body.going !== "boolean") {
    return sendError(res, 422, "VALIDATION_ERROR", "Invalid going flag.", {
      going: "going must be a boolean."
    });
  }

  event.going = body.going;
  return res.json(event);
});

app.delete("/api/events/:id", (req, res) => {
  const index = events.findIndex((event) => event.id === req.params.id);

  if (index === -1) {
    return sendError(res, 404, "NOT_FOUND", `No event with id "${req.params.id}".`);
  }

  events.splice(index, 1);
  return res.status(204).end();
});

app.listen(PORT, () => console.log(`Events API on http://localhost:${PORT}`));