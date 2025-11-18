import { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE_URL = "https://testdeployment-production-90e1.up.railway.app";

function Home() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
  });
  const [isFetching, setIsFetching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingUserId, setEditingUserId] = useState(null);

  const sortedUsers = useMemo(
    () =>
      [...users].sort((a, b) => {
        const aDate = new Date(a.createdAt ?? 0).getTime();
        const bDate = new Date(b.createdAt ?? 0).getTime();
        return bDate - aDate;
      }),
    [users]
  );

  const fetchUsers = useCallback(async () => {
    setIsFetching(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`);
      if (!response.ok) {
        throw new Error("Unable to fetch users.");
      }
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err.message || "Something went wrong while fetching users.");
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setSuccessMessage("");
    setError("");
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", age: "" });
    setEditingUserId(null);
  };

  const sharedValidation = () => {
    if (!formData.name || !formData.email || !formData.age) {
      setError("Please fill out every field.");
      return false;
    }
    return true;
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!sharedValidation()) return;

    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");
    try {
      const payload = { ...formData, age: Number(formData.age) };
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const message = await response.json();
        throw new Error(message?.message ?? "Unable to create user.");
      }
      resetForm();
      setSuccessMessage("User added successfully.");
      fetchUsers();
    } catch (err) {
      setError(err.message || "Something went wrong while creating user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!sharedValidation() || !editingUserId) return;

    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");
    try {
      const payload = { ...formData, age: Number(formData.age) };
      const response = await fetch(`${API_BASE_URL}/api/users/${editingUserId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const message = await response.json();
        throw new Error(message?.message ?? "Unable to update user.");
      }
      resetForm();
      setSuccessMessage("User updated successfully.");
      fetchUsers();
    } catch (err) {
      setError(err.message || "Something went wrong while updating user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (user) => {
    setFormData({
      name: user.name ?? "",
      email: user.email ?? "",
      age: user.age?.toString() ?? "",
    });
    setEditingUserId(user._id);
    setSuccessMessage("");
    setError("");
  };

  const handleCancelEdit = () => {
    resetForm();
    setSuccessMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this user? This cannot be undone.");
    if (!confirmed) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const message = await response.json();
        throw new Error(message?.message ?? "Unable to delete user.");
      }
      if (editingUserId === id) {
        resetForm();
      }
      setSuccessMessage("User removed successfully.");
      fetchUsers();
    } catch (err) {
      setError(err.message || "Something went wrong while deleting user.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 text-white lg:flex-row">
        <section className="w-full rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-8 shadow-2xl lg:w-5/12">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white/70">
            Community
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-white md:text-5xl">
            Manage users with a modern, minimal dashboard.
          </h1>
          <p className="mt-4 text-base text-white/70">
            Create, review and maintain user records in a single, delightful experience. Built with React, Express and Tailwind CSS.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-6">
            <div>
              <dt className="text-sm uppercase tracking-widest text-white/60">Registered</dt>
              <dd className="text-4xl font-semibold text-white">
                {isFetching ? "…" : users.length}
              </dd>
            </div>
            <div>
              <dt className="text-sm uppercase tracking-widest text-white/60">First user</dt>
              <dd className="text-2xl font-semibold text-white">
                {sortedUsers[0]?.name ?? "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="w-full space-y-8 rounded-3xl bg-white/5 p-8 backdrop-blur lg:w-7/12">
          <div>
            <h2 className="text-2xl font-semibold text-white">{editingUserId ? "Edit user" : "Add a user"}</h2>
            <p className="text-sm text-white/60">
              {editingUserId ? "Update the selected record and save your changes." : "Provide the basic details below. Duplicate emails are not allowed."}
            </p>
          </div>
          <form
            className="space-y-4"
            onSubmit={editingUserId ? handleUpdateUser : handleCreateUser}
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-white" htmlFor="name">
                Full name
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                id="name"
                name="name"
                type="text"
                placeholder="Jane Miller"
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white" htmlFor="email">
                Email
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                id="email"
                name="email"
                type="email"
                placeholder="jane@example.com"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white" htmlFor="age">
                Age
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                id="age"
                name="age"
                type="number"
                min="1"
                placeholder="29"
                value={formData.age}
                onChange={handleInputChange}
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-400 px-6 py-3 font-semibold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Saving..." : editingUserId ? "Update user" : "Save user"}
              </button>
              {editingUserId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="w-full rounded-2xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:border-white/40"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          {(error || successMessage) && (
            <p
              className={`text-sm font-medium ${
                error ? "text-rose-300" : "text-emerald-300"
              }`}
            >
              {error || successMessage}
            </p>
          )}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-white">Directory</h2>
              <button
                type="button"
                onClick={fetchUsers}
                className="text-sm font-medium text-emerald-300 hover:text-emerald-200"
              >
                Refresh
              </button>
            </div>
            <div className="mt-4 max-h-[420px] overflow-y-auto rounded-2xl border border-white/10 bg-white/5">
              {isFetching ? (
                <div className="flex h-40 items-center justify-center text-white/60">
                  Loading users...
                </div>
              ) : sortedUsers.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center gap-1 px-4 text-center text-white/60">
                  <p>No users yet.</p>
                  <p>Add new records using the form above.</p>
                </div>
              ) : (
                <ul className="divide-y divide-white/5">
                  {sortedUsers.map((user) => (
                    <li key={user._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-base font-semibold text-white">{user.name}</p>
                        <p className="text-sm text-white/60">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-white/60">
                        <span className="rounded-full bg-white/10 px-3 py-1 text-white">
                          {user.age} yrs
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEdit(user)}
                          className={`text-emerald-300 transition hover:text-emerald-200 ${
                            editingUserId === user._id ? "font-semibold" : ""
                          }`}
                        >
                          {editingUserId === user._id ? "Editing…" : "Edit"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user._id)}
                          className="text-rose-300 transition hover:text-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Home;
