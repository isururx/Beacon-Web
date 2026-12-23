"use client";

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "@/lib/auth";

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
type Member = { id: string; full_name: string; email: string; role: string; student_id: string };
type Assignment = { id: string; member_id: string; assigned_by: string };

type Tab = "applications" | "functions";

export function AdminWorkspace({ initialTab }: { initialTab: "applications" | "functions" }) {
  const tab: Tab = initialTab;
  const [token, setToken] = useState("");
  const [applications, setApplications] = useState<Applicant[]>([]);
  const [functions, setFunctions] = useState<SystemFunction[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedFunction, setSelectedFunction] = useState("");
  const [memberStudentId, setMemberStudentId] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [applicationSearch, setApplicationSearch] = useState("");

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
        const accessToken = await getAccessToken();
        if (!accessToken) { window.location.href = "/login"; return; }
        if (!active) return;
        setToken(accessToken);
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
        if (initialTab === "applications") await loadApplications();
        else await loadFunctionData();
        if (active) setError("");
      } catch (result) {
        if (active) setError(result instanceof Error ? result.message : "Unable to load workspace data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [token, initialTab, loadApplications, loadFunctionData]);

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

  const assignedMemberIds = new Set(assignments.map((item) => item.member_id));

  const matchedMember = members.find(
    (member) => member.student_id.trim().toLowerCase() === memberStudentId.trim().toLowerCase()
  );
  const alreadyAssigned = matchedMember ? assignedMemberIds.has(matchedMember.id) : false;
  const filteredApplications = applications.filter((app) => {
    const query = applicationSearch.trim().toLowerCase();
    if (!query) return true;
    return [app.name_with_initials, app.first_name, app.middle_name, app.last_name, app.email, app.student_id, app.faculty]
      .some((value) => (value || "").toLowerCase().includes(query));
  });

  async function assignMember() {
    if (!selectedFunction || !matchedMember || alreadyAssigned) return;
    setBusy("assignment");
    setError("");
    setNotice("");
    try {
      await api(`/functions/${selectedFunction}/assignments`, {
        method: "POST",
        body: JSON.stringify({ member_id: matchedMember.id }),
      });
      await loadAssignments(selectedFunction);
      setMemberStudentId("");
      setNotice(`Function assigned to ${matchedMember.full_name}.`);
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


  return (
    <main className="min-h-screen bg-transparent px-0 py-0 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">Operations</p><h1 className="mt-2 text-2xl font-extrabold text-slate-900">{initialTab === "applications" ? "Membership review" : "Function assignments"}</h1><p className="mt-2 text-sm text-slate-500">{initialTab === "applications" ? "Review applications and make membership decisions." : "Manage which active members can access Beacon workspace functions."}</p></div>



        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" aria-live="polite" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">{notice}</div>}

        {busy && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/20 p-4 backdrop-blur-[2px]" role="status" aria-live="polite"><div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xl"><span className="h-6 w-6 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600"/><div><p className="text-sm font-bold text-slate-900">Updating Beacon</p><p className="text-xs text-slate-500">Syncing with the database…</p></div></div></div>}
        {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading workspace...</div> :
          tab === "applications" ? (
            <section>
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div><h2 className="text-xl font-semibold">Pending applications</h2><p className="mt-1 text-sm text-slate-500">{applications.length} awaiting review · {filteredApplications.length} shown</p></div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input value={applicationSearch} onChange={(event) => setApplicationSearch(event.target.value)} placeholder="Search name, email, student ID or faculty" aria-label="Search membership applications" className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 sm:w-80" />
                  <button onClick={() => void loadApplications()} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">Refresh queue</button>
                </div>
              </div>
              {applications.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">There are no pending membership applications.</div> : filteredApplications.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">No applications match your search. Try another name, email, student ID or faculty.</div> :
                <div className="space-y-5">
                  {filteredApplications.map((app) => (
                    <article key={app.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><h3 className="text-lg font-semibold">{app.name_with_initials}</h3><p className="mt-1 text-sm text-slate-500">{app.first_name} {app.middle_name || ""} {app.last_name}</p></div>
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
                      <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs font-medium text-slate-500">Motivation for joining</p><p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{app.motivation || "Not provided"}</p></div>
                      <div className="mt-5 border-t border-slate-200 pt-5">
                        <label className="mb-2 block text-xs font-medium text-slate-500">Rejection reason (required only when rejecting)</label>
                        <textarea value={rejectionReasons[app.id] || ""} onChange={(event) => setRejectionReasons((current) => ({ ...current, [app.id]: event.target.value }))} rows={2} placeholder="Explain why this application is being rejected..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-400" />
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
              <div className="mb-5"><h2 className="text-xl font-semibold">Function assignments</h2><p className="mt-1 text-sm text-slate-500">Assign operational responsibilities to active Beacon members. Administrators always retain access.</p></div>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <label className="mb-2 block text-sm text-slate-600">System function</label>
                  <select value={selectedFunction} onChange={(event) => { setSelectedFunction(event.target.value); void loadAssignments(event.target.value); }} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900">
                    {functions.map((item) => <option key={item.id} value={item.key}>{item.name}</option>)}
                  </select>
                  {functions.find((item) => item.key === selectedFunction) && <p className="mt-3 text-sm text-slate-500">{functions.find((item) => item.key === selectedFunction)?.description}</p>}
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <label htmlFor="member-student-id" className="mb-2 block text-sm text-slate-600">Member student ID</label>
                    <input id="member-student-id" type="text" value={memberStudentId} onChange={(event) => setMemberStudentId(event.target.value)} placeholder="Enter student ID" autoComplete="off" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-400" />
                    {memberStudentId.trim() && (
                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
                        {matchedMember ? (
                          <>
                            <p className="font-semibold text-slate-800">{matchedMember.full_name}</p>
                            <p className="mt-1 text-xs text-slate-500">{matchedMember.email} · {matchedMember.role}</p>
                            {alreadyAssigned && <p className="mt-2 text-xs font-medium text-amber-700">This member already has this function assigned.</p>}
                          </>
                        ) : <p className="text-xs text-slate-500">No active member found with this student ID.</p>}
                      </div>
                    )}
                    <button disabled={!matchedMember || alreadyAssigned || !selectedFunction || busy === "assignment"} onClick={() => void assignMember()} className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50">{busy === "assignment" ? "Assigning..." : "Assign function"}</button>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="font-semibold">Currently assigned members</h3>
                  <p className="mt-1 text-sm text-slate-500">All assigned members share the same review queue.</p>
                  <div className="mt-5 space-y-3">
                    {assignments.length === 0 ? <p className="text-sm text-slate-500">No members assigned yet.</p> : assignments.map((assignment) => {
                      const member = members.find((item) => item.id === assignment.member_id);
                      return <div key={assignment.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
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


export default function AdminPage() {
  return <AdminWorkspace initialTab="applications" />;
}
