"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAccessToken } from "@/lib/auth";
import PasswordInput from "@/app/components/PasswordInput";

type Member = {
  id: string;
  email: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  full_name: string;
  phone: string;
  role: string | null;
  account_status: string;
  student_id: string;
  faculty: string;
  academic_year: string;
  joined_at: string;
};

type EditForm = Pick<Member, "first_name" | "middle_name" | "last_name" | "phone" | "student_id" | "faculty" | "academic_year">;

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100";

export default function MembersWorkspacePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [token, setToken] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "deactivated">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Member | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [passwordMember, setPasswordMember] = useState<Member | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [confirmTemporaryPassword, setConfirmTemporaryPassword] = useState("");

  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!apiBase) throw new Error("The API URL is not configured.");
    const response = await fetch(`${apiBase}/member-management/members${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "The request could not be completed.");
    return data;
  }, [apiBase, token]);

  const loadMembers = useCallback(async () => {
    const rows = await api(`?status_filter=${filter}`);
    setMembers(rows as Member[]);
  }, [api, filter]);

  useEffect(() => {
    let active = true;
    getAccessToken().then((value) => {
      if (!active) return;
      if (!value) { window.location.href = "/login"; return; }
      setToken(value);
    }).catch(() => { if (active) window.location.href = "/login"; });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    const timer = window.setTimeout(() => {
      loadMembers().catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load members.");
      }).finally(() => { if (active) setLoading(false); });
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [token, loadMembers]);

  const visibleMembers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return members;
    return members.filter((member) =>
      [member.full_name, member.email, member.student_id, member.faculty, member.phone]
        .some((value) => value?.toLowerCase().includes(term))
    );
  }, [members, search]);

  function startEdit(member: Member) {
    setEditing(member);
    setForm({
      first_name: member.first_name,
      middle_name: member.middle_name || "",
      last_name: member.last_name,
      phone: member.phone,
      student_id: member.student_id,
      faculty: member.faculty,
      academic_year: member.academic_year,
    });
  }

  async function saveMember() {
    if (!editing || !form) return;
    setBusy(editing.id); setError(""); setNotice("");
    try {
      await api(`/${editing.id}`, { method: "PATCH", body: JSON.stringify(form) });
      await loadMembers();
      setEditing(null); setForm(null);
      setNotice("Member details updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update member.");
    } finally { setBusy(""); }
  }

  async function changeStatus(member: Member) {
    const next = member.account_status === "active" ? "deactivated" : "active";
    const action = next === "deactivated" ? "deactivate" : "reactivate";
    if (!window.confirm(`Are you sure you want to ${action} ${member.full_name}?`)) return;
    setBusy(member.id); setError(""); setNotice("");
    try {
      await api(`/${member.id}/status`, { method: "PATCH", body: JSON.stringify({ account_status: next }) });
      await loadMembers();
      setNotice(next === "active" ? "Member account reactivated." : "Member account deactivated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update member status.");
    } finally { setBusy(""); }
  }

  async function setTemporaryMemberPassword() {
    if (!passwordMember) return;
    if (temporaryPassword.length < 8) { setError("Temporary password must contain at least 8 characters."); return; }
    if (temporaryPassword !== confirmTemporaryPassword) { setError("The passwords do not match."); return; }
    setBusy(passwordMember.id); setError(""); setNotice("");
    try {
      const result = await api("/" + passwordMember.id + "/password", { method: "POST", body: JSON.stringify({ temporary_password: temporaryPassword }) });
      setNotice(result.message || "Temporary password sent successfully.");
      setPasswordMember(null); setTemporaryPassword(""); setConfirmTemporaryPassword("");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to set the temporary password."); }
    finally { setBusy(""); }
  }

  const activeCount = members.filter((member) => member.account_status === "active").length;
  const deactivatedCount = members.filter((member) => member.account_status === "deactivated").length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">Administration</p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Member directory</h1>
          <p className="mt-2 text-sm text-slate-500">Manage approved Beacon members and their account details.</p>
        </div>
        <button onClick={() => { setLoading(true); loadMembers().catch((err) => setError(err.message)).finally(() => setLoading(false)); }} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50">Refresh directory</button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Members shown</p><p className="mt-2 text-3xl font-bold text-slate-900">{members.length}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Active accounts</p><p className="mt-2 text-3xl font-bold text-emerald-600">{activeCount}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Deactivated</p><p className="mt-2 text-3xl font-bold text-slate-500">{deactivatedCount}</p></div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {(["all", "active", "deactivated"] as const).map((value) => (
              <button key={value} onClick={() => setFilter(value)} className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition ${filter === value ? "bg-[#203b60] text-white shadow-sm" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}>{value === "all" ? "All members" : value}</button>
            ))}
          </div>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, student ID, faculty..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-400 md:max-w-sm" />
        </div>

        <div className="mt-5 overflow-x-auto">
          {loading ? <div className="py-12 text-center text-sm text-slate-400">Loading member directory…</div> : visibleMembers.length === 0 ? <div className="py-12 text-center"><p className="font-semibold text-slate-700">No members found</p><p className="mt-1 text-sm text-slate-400">Try another search or status filter.</p></div> : (
            <table className="w-full min-w-[760px] text-left">
              <thead><tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400"><th className="px-3 py-3">Member</th><th className="px-3 py-3">Student ID</th><th className="px-3 py-3">Faculty</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {visibleMembers.map((member) => <tr key={member.id} className="transition hover:bg-slate-50/80">
                  <td className="px-3 py-4"><p className="text-sm font-bold text-slate-800">{member.full_name}</p><p className="mt-1 text-xs text-slate-400">{member.email}</p></td>
                  <td className="px-3 py-4 text-sm font-semibold text-slate-600">{member.student_id}</td>
                  <td className="px-3 py-4 text-sm text-slate-600">{member.faculty}</td>
                  <td className="px-3 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${member.account_status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{member.account_status}</span></td>
                  <td className="px-3 py-4"><div className="flex justify-end gap-2"><button onClick={() => startEdit(member)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">Edit</button><button disabled={busy === member.id} onClick={() => { setPasswordMember(member); setTemporaryPassword(""); setConfirmTemporaryPassword(""); setError(""); }} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50">Change password</button><button disabled={busy === member.id} onClick={() => void changeStatus(member)} className={`rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${member.account_status === "active" ? "border-red-200 text-red-600 hover:bg-red-50" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}>{busy === member.id ? "Saving…" : member.account_status === "active" ? "Deactivate" : "Reactivate"}</button></div></td>
                </tr>)}
              </tbody>
            </table>
          )}
        </div>
        <p className="mt-4 text-xs text-slate-400">Showing {visibleMembers.length} of {members.length} members.</p>
      </div>

      {passwordMember && <div className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="temporary-password-title">
        <div className="my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Account security</p>
          <h2 id="temporary-password-title" className="mt-1 text-xl font-extrabold text-slate-900">Set temporary password</h2>
          <p className="mt-2 text-sm text-slate-500">A temporary password will be emailed to {passwordMember.email}. The member must change it before accessing Beacon.</p>
          <div className="mt-5 space-y-4">
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-500">Temporary password</span><PasswordInput autoComplete="new-password" minLength={8} className={inputClass} value={temporaryPassword} onChange={setTemporaryPassword} /></label>
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-500">Confirm temporary password</span><PasswordInput autoComplete="new-password" minLength={8} className={inputClass} value={confirmTemporaryPassword} onChange={setConfirmTemporaryPassword} /></label>
            <p className="text-xs text-amber-700">Use a unique, strong temporary password. It will be sent by email, so the member should replace it immediately.</p>
          </div>
          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <button onClick={() => setPasswordMember(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
            <button disabled={busy === passwordMember.id || temporaryPassword.length < 12 || temporaryPassword !== confirmTemporaryPassword} onClick={() => void setTemporaryMemberPassword()} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">{busy === passwordMember.id ? "Sending…" : "Set password & email member"}</button>
          </div>
        </div>
      </div>}
      {editing && form && <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="edit-member-title">
        <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-sky-700">Member profile</p><h2 id="edit-member-title" className="mt-1 text-xl font-extrabold text-slate-900">Edit member details</h2><p className="mt-1 text-sm text-slate-500">{editing.email}</p></div><button onClick={() => setEditing(null)} aria-label="Close" className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100">×</button></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {(["first_name", "middle_name", "last_name", "phone", "student_id", "faculty", "academic_year"] as const).map((field) => <label key={field} className="block"><span className="mb-1.5 block text-xs font-semibold capitalize text-slate-500">{field.replaceAll("_", " ")}</span><input className={inputClass} value={form[field] || ""} onChange={(event) => setForm((current) => current ? ({ ...current, [field]: event.target.value }) : current)} /></label>)}
          </div>
          <div className="mt-7 flex flex-wrap justify-end gap-3"><button onClick={() => setEditing(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={busy === editing.id} onClick={() => void saveMember()} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">{busy === editing.id ? "Saving changes…" : "Save changes"}</button></div>
        </div>
      </div>}
    </section>
  );
}
