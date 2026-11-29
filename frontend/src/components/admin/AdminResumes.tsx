"use client";

import { useEffect, useState } from "react";
import type { AdminResumeItem, AdminResumePage } from "@resume/shared/types/api";
import { api, ApiError } from "@/lib/api-client";
import { Modal, Notice } from "../ui";

function ResumePreview({ resume, onClose }: { resume: AdminResumeItem; onClose: () => void }) {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<{ text: string }>(`/api/admin/resumes/${resume.id}`, { signal: controller.signal })
      .then((result) => setText(result.text))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : "Couldn't open the resume.");
      });
    return () => controller.abort();
  }, [resume.id]);

  return (
    <Modal open onClose={onClose} title={resume.name} wide>
      {error ? <Notice tone="error">{error}</Notice> : text === null ? (
        <p role="status">Loading resume…</p>
      ) : (
        <pre className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 font-sans text-sm">
          {text.trim() ? text : "This resume is empty."}
        </pre>
      )}
    </Modal>
  );
}

export function AdminResumes() {
  const [search, setSearch] = useState("");
  const [request, setRequest] = useState({ query: "", page: 1 });
  const [data, setData] = useState<AdminResumePage | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<AdminResumeItem | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ q: request.query, page: String(request.page) });
    api<AdminResumePage>(`/api/admin/resumes?${params}`, { signal: controller.signal })
      .then(setData)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err instanceof ApiError ? err.message : "Couldn't load saved resumes.");
      });
    return () => controller.abort();
  }, [request]);

  function load(query: string, page: number) {
    setData(null);
    setError("");
    setRequest({ query, page });
  }

  return (
    <section className="card space-y-3 p-4" aria-labelledby="saved-resumes-h">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="saved-resumes-h" className="text-lg font-bold">Saved resumes</h2>
        <form className="flex items-center gap-2" onSubmit={(event) => { event.preventDefault(); load(search.trim(), 1); }}>
          <label className="sr-only" htmlFor="admin-resume-search">Search by candidate, account, or resume name</label>
          <input id="admin-resume-search" type="search" className="field min-w-0" placeholder="Search by name" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} />
          <button className="btn-secondary">Search</button>
        </form>
      </div>
      {error ? <Notice tone="error">{error}</Notice> : data === null ? (
        <p className="text-sm text-slate-500" role="status">Loading resumes…</p>
      ) : data.resumes.length === 0 ? (
        <p className="text-sm text-slate-500">No saved resumes found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-slate-500">
              <tr><th scope="col" className="py-2 pr-4">Resume</th><th scope="col" className="pr-4">Candidate</th><th scope="col" className="pr-4">Account</th><th scope="col">Updated</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.resumes.map((resume) => (
                <tr key={resume.id}>
                  <td className="py-2 pr-4">
                    <button type="button" className="text-left font-semibold text-brand-700 hover:underline" onClick={() => setSelected(resume)}>{resume.name}</button>
                    <div className="text-xs capitalize text-slate-500">{resume.kind}</div>
                  </td>
                  <td className="pr-4">{resume.candidateName || "—"}</td>
                  <td className="pr-4">{resume.accountName === null ? "Deleted account" : resume.accountName || "—"}</td>
                  <td>{new Date(resume.updatedAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {request.page > 1 || data?.hasMore ? (
        <div className="flex items-center gap-3 text-sm">
          <button type="button" className="btn-secondary" disabled={request.page === 1} onClick={() => load(request.query, request.page - 1)}>Previous</button>
          <span>Page {request.page}</span>
          <button type="button" className="btn-secondary" disabled={!data?.hasMore} onClick={() => load(request.query, request.page + 1)}>Next</button>
        </div>
      ) : null}
      {selected ? <ResumePreview key={selected.id} resume={selected} onClose={() => setSelected(null)} /> : null}
    </section>
  );
}
