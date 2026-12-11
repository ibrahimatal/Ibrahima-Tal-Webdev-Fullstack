import { useEffect, useState } from "react";
import { api } from "../api.js";

function AdminPanel({ events }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/admin/users")
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, [events]);

  return (
    <section>
      <h2>Admin — Registered Users</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Email</th>
            <th>Role</th>
            <th>Events</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.eventCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default AdminPanel;
