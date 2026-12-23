"use client";

import { useCallback, useEffect, useState } from "react";

type Account = {
  id: number;
  username: string;
  fullName: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
};

type FormState = {
  id: number | null;
  username: string;
  password: string;
  fullName: string;
  role: string;
  isActive: boolean;
};

const EMPTY: FormState = {
  id: null,
  username: "",
  password: "",
  fullName: "",
  role: "staff",
  isActive: true,
};

export default function AccountsPanel() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/accounts");
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error ?? "Could not load accounts.");
        setAccounts([]);
        return;
      }
      setError("");
      setAccounts(data.accounts ?? []);
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setForm(EMPTY);
    setError("");
    setNotice("");
    setOpen(true);
  }

  function openEdit(account: Account) {
    setForm({
      id: account.id,
      username: account.username,
      password: "",
      fullName: account.fullName ?? "",
      role: account.role,
      isActive: account.isActive,
    });
    setError("");
    setNotice("");
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setError("");
    setNotice("");
    setBusy(true);

    try {
      const editing = form.id !== null;
      const payload: Record<string, unknown> = {
        username: form.username.trim(),
        fullName: form.fullName.trim(),
        role: form.role,
        isActive: form.isActive,
      };
      // A blank password on an edit means "leave it as it is".
      if (form.password) payload.password = form.password;

      const response = await fetch(
        editing ? `/api/accounts/${form.id}` : "/api/accounts",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data?.error ?? "Could not save the account.");
        return;
      }

      setOpen(false);
      setForm(EMPTY);
      setNotice(editing ? "Account updated." : "Account added.");
      await load();
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(account: Account) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/accounts/${account.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !account.isActive }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error ?? "Could not change the account.");
        return;
      }
      await load();
    } catch {
      setError("Cannot reach the server.");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100";
  const labelClass =
    "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            Staff accounts
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Add or change the logins used on this system.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:bg-teal-700 dark:hover:bg-teal-600 dark:focus:ring-offset-gray-900"
        >
          Add account
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-4 rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 text-sm text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-300">
          {notice}
        </div>
      )}

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
        >
          <h3 className="mb-3 text-sm font-bold text-gray-900 dark:text-gray-100">
            {form.id !== null ? "Edit account" : "New account"}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="acc-username" className={labelClass}>
                Username
              </label>
              <input
                id="acc-username"
                className={inputClass}
                value={form.username}
                autoComplete="off"
                required
                onChange={(event) =>
                  setForm({ ...form, username: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="acc-fullname" className={labelClass}>
                Full name
              </label>
              <input
                id="acc-fullname"
                className={inputClass}
                value={form.fullName}
                onChange={(event) =>
                  setForm({ ...form, fullName: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="acc-password" className={labelClass}>
                {form.id !== null ? "New password (leave blank to keep)" : "Password"}
              </label>
              <input
                id="acc-password"
                type="password"
                className={inputClass}
                value={form.password}
                autoComplete="new-password"
                required={form.id === null}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="acc-role" className={labelClass}>
                Role
              </label>
              <select
                id="acc-role"
                className={inputClass}
                value={form.role}
                onChange={(event) => setForm({ ...form, role: event.target.value })}
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>
            </div>
          </div>

          <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm({ ...form, isActive: event.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
            />
            Can sign in
          </label>

          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-700 dark:hover:bg-teal-600"
            >
              {busy ? "Saving..." : "Save account"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setForm(EMPTY);
                setError("");
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading accounts...</p>
      ) : accounts.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">No accounts yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:bg-gray-900 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Full name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {accounts.map((account) => (
                <tr
                  key={account.id}
                  className="text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/40"
                >
                  <td className="px-4 py-3 font-mono font-medium">{account.username}</td>
                  <td className="px-4 py-3">{account.fullName ?? "—"}</td>
                  <td className="px-4 py-3 capitalize">{account.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        account.isActive
                          ? "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200"
                          : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {account.isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(account)}
                      className="mr-3 text-teal-600 hover:underline dark:text-teal-400"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(account)}
                      className="text-gray-600 hover:underline dark:text-gray-400"
                    >
                      {account.isActive ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
