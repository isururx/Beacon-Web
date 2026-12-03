"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Applicant = {
  id: string;
  email: string;
  name_with_initials: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  phone: string;
  student_id: string;
  faculty: string;
  academic_year: string;
  motivation: string | null;
  status: string;
  submitted_at: string;
};

type SystemFunction = { id: string; key: string; name: string; description: string; is_active: boolean };
type Member = { id: string; full_name: string; email: string; role: string };
type Assignment = { id: string; member_id: string; assigned_by: string };

type Tab = "applications" | "functions";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("applications");
  const [token, setToken] = useState("");
  const [applications, setApplications] = useState<Applicant[]>([]);
  const [functions, setFunctions] = useState<SystemFunction[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedFunction, setSelectedFunction] = useState("");
  const [selectedMember, setSelectedMember] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const apiBase = process.env.NEXT_PUBLIC_API_URL;

  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!apiBase) throw new Error("The API URL is not configured.");
    const response = await fetch(`${apiBase}/admin${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "The request could not be completed.");
    return data;
  }, [apiBase, token]);

  const loadApplications = useCallback(async () => {
    const data = await api("/membership-applications?status_filter=pending");
    setApplications(data as Applicant[]);
  }, [api]);

  const loadFunctionData = useCallback(async () => {
    const [functionRows, memberRows] = await Promise.all([
      api("/functions"),
      api("/members"),
    ]);
    setFunctions(functionRows as SystemFunction[]);
    setMembers(memberRows as Member[]);
    const chosen = (functionRows as SystemFunction[])[0];
    if (chosen) {
      setSelectedFunction(chosen.key);
      const assigned = await api(`/functions/${chosen.key}/assignments`);
      setAssignments(assigned as Assignment[]);
    }
  }, [api]);

  const loadAssignments = useCallback(async (key: string) => {
    const data = await api(`/functions/${key}/assignments`);
    setAssignments(data as Assignment[]);
  }, [api]);

  useEffect(() => {
    let active = true;
    async function initialise() {
      try {
        if (!supabase) throw new Error("Authentication is not configured.");
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !data.session) {
          window.location.href = "/login";
          return;
        }
        if (!active) return;
        setToken(data.session.access_token);
      } catch (err) {
        if (active) { setError(err instanceof Error ? err.message : "Unable to load admin portal."); setLoading(false); }
      }
    }
    void initialise();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function load() {
      try {
        await Promise.all([loadApplications(), loadFunctionData()]);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load admin data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [token, loadApplications, loadFunctionData]);

  async function decide(applicationId: string, decision: "approve" | "reject") {
    setBusy(applicationId);
    setError("");
    setNotice("");
    try {
      const body = decision === "reject"
        ? { rejection_reason: (rejectionReasons[applicationId] || "").trim() }
        : undefined;
      await api(`/membership-applications/${applicationId}/${decision}`, {
        method: "POST",
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      setNotice(decision === "approve" ? "Application approved. The applicant is now a Club Member." : "Application rejected.");
      await loadApplications();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process this application.");
    } finally {
      setBusy("");
    }
  }

  async function assignMember() {
    if (!selectedFunction || !selectedMember) return;
    setBusy("assignment");
    setError("");
    setNotice("");
    try {
      await api(`/functions/${selectedFunction}/assignments`, {
        method: "POST",
        body: JSON.stringify({ member_id: selectedMember }),
      });
      await loadAssignments(selectedFunction);
      setNotice("Function assigned successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to assign function.");
    } finally {
      setBusy("");
    }
  }

  async function removeAssignment(memberId: string) {
    if (!selectedFunction) return;
    setBusy(memberId);
    setError("");
    setNotice("");
    try {
      await api(`/functions/${selectedFunction}/assignments/${memberId}`, { method: "DELETE" });
      await loadAssignments(selectedFunction);
      setNotice("Function assignment removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove assignment.");
    } finally {
      setBusy("");
    }
  }

  async function signOut() {
    await supabase?.auth.signOut();
    window.location.href = "/";
  }

  const assignedMemberIds = new Set(assignments.map((item) => item.member_id));

  return (
    <main className="min-h-screen bg-[#020817] px-5 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
            <h1 className="mt-2 text-3xl font-semibold">Admin Portal</h1>
            <p className="mt-2 text-sm text-slate-400">Manage membership reviews and operational responsibilities.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5">View website</Link>
            <button onClick={signOut} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5">Sign out</button>
          </div>
        </header>

        <div className="mb-6 flex gap-2 border-b border-white/10">
          <button onClick={() => setTab("applications")} className={`border-b-2 px-4 py-3 text-sm font-medium ${tab === "applications" ? "border-blue-400 text-white" : "border-transparent text-slate-400"}`}>Membership applications</button>
          <button onClick={() => setTab("functions")} className={`border-b-2 px-4 py-3 text-sm font-medium ${tab === "functions" ? "border-blue-400 text-white" : "border-transparent text-slate-400"}`}>Function assignments</button>
        </div>

        {error && <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">{error}</div>}
        {notice && <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-200">{notice}</div>}

        {loading ? <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-sm text-slate-400">Loading admin workspace...</div> :
          tab === "applications" ? (
            <section>
              <div className="mb-5 flex items-end justify-between">
                <div><h2 className="text-xl font-semibold">Pending applications</h2><p className="mt-1 text-sm text-slate-400">Shared review queue · {applications.length} awaiting review</p></div>
                <button onClick={() => void loadApplications()} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5">Refresh</button>
              </div>
              {applications.length === 0 ? <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-sm text-slate-400">There are no pending membership applications.</div> :
                <div className="space-y-5">
                  {applications.map((app) => (
                    <article key={app.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h3 className="text-lg font-semibold">{app.name_with_initials}</h3><p className="mt-1 text-sm text-slate-400">{app.first_name} {app.middle_name || ""} {app.last_name}</p></div>
                        <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">PENDING</span>
                      </div>
                      <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div><dt className="text-xs text-slate-500">Email</dt><dd className="mt-1 break-all">{app.email}</dd></div>
                        <div><dt className="text-xs text-slate-500">Mobile</dt><dd className="mt-1">{app.phone}</dd></div>
                        <div><dt className="text-xs text-slate-500">Student ID</dt><dd className="mt-1">{app.student_id}</dd></div>
                        <div><dt className="text-xs text-slate-500">Faculty / Institution</dt><dd className="mt-1">{app.faculty}</dd></div>
                        <div><dt className="text-xs text-slate-500">Academic year</dt><dd className="mt-1">{app.academic_year}</dd></div>
                        <div><dt className="text-xs text-slate-500">Submitted</dt><dd className="mt-1">{new Date(app.submitted_at).toLocaleString()}</dd></div>
                      </dl>
                      <div className="mt-5 rounded-xl bg-black/20 p-4"><p className="text-xs font-medium text-slate-500">Motivation for joining</p><p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{app.motivation || "Not provided"}</p></div>
                      <div className="mt-5 border-t border-white/10 pt-5">
                        <label className="mb-2 block text-xs font-medium text-slate-400">Rejection reason (required only when rejecting)</label>
                        <textarea value={rejectionReasons[app.id] || ""} onChange={(event) => setRejectionReasons((current) => ({ ...current, [app.id]: event.target.value }))} rows={2} placeholder="Explain why this application is being rejected..." className="w-full rounded-xl border border-white/10 bg-[#080f20] px-4 py-3 text-sm text-white outline-none focus:border-blue-400" />
                        <div className="mt-4 flex flex-wrap justify-end gap-3">
                          <button disabled={busy === app.id} onClick={() => void decide(app.id, "reject")} className="rounded-xl border border-red-400/30 px-5 py-2.5 text-sm font-semibold text-red-200 hover:bg-red-400/10 disabled:opacity-50">Reject application</button>
                          <button disabled={busy === app.id} onClick={() => void decide(app.id, "approve")} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50">{busy === app.id ? "Processing..." : "Approve application"}</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              }
            </section>
          ) : (
            <section>
              <div className="mb-5"><h2 className="text-xl font-semibold">Function assignments</h2><p className="mt-1 text-sm text-slate-400">Assign operational responsibilities to active Beacon members. Administrators always retain access.</p></div>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <label className="mb-2 block text-sm text-slate-300">System function</label>
                  <select value={selectedFunction} onChange={(event) => { setSelectedFunction(event.target.value); void loadAssignments(event.target.value); }} className="w-full rounded-xl border border-white/10 bg-[#080f20] px-4 py-3 text-sm text-white">
                    {functions.map((item) => <option key={item.id} value={item.key}>{item.name}</option>)}
                  </select>
                  {functions.find((item) => item.key === selectedFunction) && <p className="mt-3 text-sm text-slate-400">{functions.find((item) => item.key === selectedFunction)?.description}</p>}
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <label className="mb-2 block text-sm text-slate-300">Assign to member</label>
                    <select value={selectedMember} onChange={(event) => setSelectedMember(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#080f20] px-4 py-3 text-sm text-white">
                      <option value="">Select a member</option>
                      {members.filter((member) => !assignedMemberIds.has(member.id)).map((member) => <option key={member.id} value={member.id}>{member.full_name} · {member.role}</option>)}
                    </select>
                    <button disabled={!selectedMember || !selectedFunction || busy === "assignment"} onClick={() => void assignMember()} className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50">{busy === "assignment" ? "Assigning..." : "Assign function"}</button>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <h3 className="font-semibold">Currently assigned members</h3>
                  <p className="mt-1 text-sm text-slate-400">All assigned members share the same review queue.</p>
                  <div className="mt-5 space-y-3">
                    {assignments.length === 0 ? <p className="text-sm text-slate-500">No members assigned yet.</p> : assignments.map((assignment) => {
                      const member = members.find((item) => item.id === assignment.member_id);
                      return <div key={assignment.id} className="flex items-center justify-between gap-3 rounded-xl bg-black/20 p-3">
                        <div><p className="text-sm font-medium">{member?.full_name || assignment.member_id}</p><p className="mt-1 text-xs text-slate-500">{member?.email || ""}</p></div>
                        <button disabled={busy === assignment.member_id} onClick={() => void removeAssignment(assignment.member_id)} className="text-xs font-medium text-red-300 hover:text-red-200 disabled:opacity-50">Remove</button>
                      </div>;
                    })}
                  </div>
                </div>
              </div>
            </section>
          )
        }
      </div>
    </main>
  );
}
