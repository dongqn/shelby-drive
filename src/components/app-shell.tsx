"use client";

import { useEffect, useMemo, useState } from "react";
import { initialFiles, tags } from "@/lib/demo-data";
import { isShelbyConfigured } from "@/lib/shelby-client";
import type { AccessMode, ShelbyFile } from "@/lib/types";

const STORAGE_KEY = "shelby-drive-files";

export function AppShell() {
  const [files, setFiles] = useState<ShelbyFile[]>(() => {
    if (typeof window === "undefined") return initialFiles;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialFiles;

    try {
      const parsed = JSON.parse(raw) as ShelbyFile[];
      return parsed.length ? parsed : initialFiles;
    } catch {
      return initialFiles;
    }
  });
  const [selectedId, setSelectedId] = useState(() => initialFiles[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [walletConnected, setWalletConnected] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
  }, [files]);

  const filtered = useMemo(() => {
    return files.filter((file) => {
      const tagMatch = activeTag === "All" || file.tag === activeTag;
      const searchMatch =
        search.trim() === "" ||
        `${file.name} ${file.tag} ${file.kind}`.toLowerCase().includes(search.toLowerCase());
      return tagMatch && searchMatch;
    });
  }, [files, search, activeTag]);

  const selected = filtered.find((file) => file.id === selectedId) ?? filtered[0] ?? files[0];

  async function onUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files ?? []);
    if (!incoming.length) return;

    setUploadMessage(null);

    const localFiles = incoming.map<ShelbyFile>((file, index) => ({
      id: `${file.name}-${Date.now()}-${index}`,
      name: file.name,
      kind: guessKind(file.name, file.type),
      tag: "Research",
      updatedAt: "Just now",
      access: "Private",
      sizeLabel: formatBytes(file.size),
      owner: "Đông QN",
      previewText: isShelbyConfigured()
        ? "Queued for Shelby upload."
        : "Stored locally only. Add SHELBY_API_KEY and SHELBY_PRIVATE_KEY to enable real uploads.",
      uploadState: isShelbyConfigured() ? "uploading" : "complete",
      progress: isShelbyConfigured() ? 30 : 100,
      localOnly: !isShelbyConfigured(),
    }));

    setFiles((current) => [...localFiles, ...current]);
    setSelectedId(localFiles[0].id);

    if (!isShelbyConfigured()) {
      setUploadMessage("Shelby credentials are missing. Files were kept locally only.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      for (const file of incoming) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const payload = (await response.json()) as { blobName?: string; owner?: string; error?: string };

        if (!response.ok) {
          throw new Error(payload.error ?? `Failed to upload ${file.name}`);
        }

        setFiles((current) =>
          current.map((entry) =>
            entry.id.startsWith(`${file.name}-`)
              ? {
                  ...entry,
                  owner: payload.owner ?? entry.owner,
                  previewText: `Uploaded to Shelby as ${payload.blobName}.`,
                  localOnly: false,
                  uploadState: "complete",
                  progress: 100,
                }
              : entry,
          ),
        );
      }

      setUploadMessage(`Uploaded ${incoming.length} file(s) to Shelby.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed";
      setUploadMessage(message);
      setFiles((current) =>
        current.map((entry) =>
          localFiles.some((file) => file.id === entry.id)
            ? {
                ...entry,
                previewText: `Shelby upload failed: ${message}`,
                uploadState: "ready",
                progress: 0,
                localOnly: true,
              }
            : entry,
        ),
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function updateAccess(id: string, access: AccessMode) {
    setFiles((current) => current.map((file) => (file.id === id ? { ...file, access } : file)));
    setShareId(null);
  }

  function removeFile(id: string) {
    setFiles((current) => current.filter((file) => file.id !== id));
    setShareId(null);
  }

  const shelbyReady = isShelbyConfigured();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(54,105,255,0.18),_transparent_25%),radial-gradient(circle_at_top_right,_rgba(137,88,255,0.14),_transparent_18%),linear-gradient(180deg,_#06101c,_#0a1220_35%,_#07101b_100%)] text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-white/10 bg-slate-950/40 p-6 xl:border-r xl:border-b-0">
          <div className="flex h-full flex-col justify-between gap-8">
            <div>
              <div className="mb-8 flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-blue-400 to-violet-500 font-black text-white shadow-lg shadow-blue-900/30">
                  S
                </div>
                <div>
                  <h1 className="text-xl font-bold">Shelby Drive</h1>
                  <p className="text-sm text-slate-400">Drive-like app with Shelby-ready wiring</p>
                </div>
              </div>

              <label className={`flex cursor-pointer items-center justify-center rounded-2xl px-4 py-3 font-semibold text-white shadow-lg shadow-blue-950/30 ${uploading ? "bg-slate-700" : "bg-linear-to-r from-blue-500 to-violet-500"}`}>
                {uploading ? "Uploading..." : "+ Upload files"}
                <input className="hidden" type="file" multiple onChange={onUpload} disabled={uploading} />
              </label>
              {uploadMessage && <p className="mt-3 text-sm text-slate-300">{uploadMessage}</p>}

              <div className="mt-8 space-y-2">
                {["My Drive", "Shared with me", "Recent", "Starred", "Trash"].map((item, index) => (
                  <button
                    key={item}
                    className={`w-full rounded-xl px-3 py-2 text-left text-sm ${index === 0 ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="mt-8">
                <p className="mb-3 text-xs uppercase tracking-[0.25em] text-slate-500">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setActiveTag(tag)}
                      className={`rounded-full border px-3 py-1 text-xs ${
                        activeTag === tag
                          ? "border-blue-400/40 bg-blue-400/15 text-blue-100"
                          : "border-white/10 bg-white/5 text-slate-300"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Shelby status</span>
                <strong>{shelbyReady ? "Upload ready" : "Env missing"}</strong>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full ${shelbyReady ? "bg-emerald-400" : "bg-amber-400"}`} style={{ width: shelbyReady ? "84%" : "38%" }} />
              </div>
              <p className="mt-3 text-sm text-slate-400">
                {shelbyReady
                  ? "Server-side Shelby upload route is enabled. Files can be pushed to the protocol when credentials are present."
                  : "Add SHELBY_API_KEY and SHELBY_PRIVATE_KEY in .env.local to enable real Shelby uploads."}
              </p>
            </div>
          </div>
        </aside>

        <main className="p-6 lg:p-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">MVP app</p>
              <h2 className="text-3xl font-semibold tracking-tight">Upload, browse, preview, and manage access</h2>
              <p className="mt-2 max-w-3xl text-slate-400">
                This is now a working Next.js application with local persistence, interactive file management,
                and a real server-side Shelby upload path.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files, tags, types..."
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button
                onClick={() => setWalletConnected((value) => !value)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium"
              >
                {walletConnected ? "Wallet Connected · 0x71A9...F3C1" : "Connect wallet"}
              </button>
            </div>
          </div>

          <section className="mt-6 grid gap-5 lg:grid-cols-3">
            <Metric title="Total files" value={String(files.length)} note="Including uploaded local items" />
            <Metric title="Visible results" value={String(filtered.length)} note="Reflects current tag and search filters" />
            <Metric title="Upload mode" value={shelbyReady ? "Shelby live" : "Local-only"} note="Real protocol upload uses a server-side API route and signer." />
          </section>

          <section className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1.4fr)_420px]">
            <div className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5 shadow-2xl shadow-black/20">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">My Drive</p>
                  <h3 className="text-xl font-semibold">Interactive file table</h3>
                </div>
                <div className="text-sm text-slate-400">Home / My Drive / Shelby / Demo</div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-white/5 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Tag</th>
                      <th className="px-4 py-3 font-medium">Updated</th>
                      <th className="px-4 py-3 font-medium">Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((file) => (
                      <tr
                        key={file.id}
                        onClick={() => setSelectedId(file.id)}
                        className={`cursor-pointer border-t border-white/10 transition hover:bg-white/5 ${selected?.id === file.id ? "bg-blue-500/10" : ""}`}
                      >
                        <td className="px-4 py-3 font-medium">{file.name}</td>
                        <td className="px-4 py-3 text-slate-300">{file.kind}</td>
                        <td className="px-4 py-3"><TagPill>{file.tag}</TagPill></td>
                        <td className="px-4 py-3 text-slate-300">{file.updatedAt}</td>
                        <td className="px-4 py-3 text-slate-300">{file.access}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!filtered.length && <div className="px-4 py-8 text-center text-sm text-slate-400">No files match the current filters.</div>}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5 shadow-2xl shadow-black/20">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Preview</p>
                    <h3 className="text-xl font-semibold">{selected?.name ?? "No file selected"}</h3>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">{selected?.kind ?? "-"}</span>
                </div>
                <div className="grid min-h-56 place-items-center rounded-3xl border border-white/10 bg-linear-to-br from-blue-500/10 to-violet-500/10 p-6 text-center">
                  <div>
                    <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-white/10 text-2xl">▶</div>
                    <p className="max-w-sm text-sm text-slate-300">{selected?.previewText ?? "Select a file to inspect details and sharing controls."}</p>
                  </div>
                </div>
                {selected && (
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm xl:grid-cols-3">
                    <Stat label="Size" value={selected.sizeLabel} />
                    <Stat label="Owner" value={selected.owner} />
                    <Stat label="Access" value={selected.access} />
                  </div>
                )}
              </div>

              <div className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5 shadow-2xl shadow-black/20">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Actions</p>
                <h3 className="mt-1 text-xl font-semibold">Share and manage</h3>
                <div className="mt-4 grid gap-3">
                  <button
                    disabled={!selected}
                    onClick={() => setShareId(selected?.id ?? null)}
                    className="rounded-2xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-700"
                  >
                    Open share controls
                  </button>
                  <button
                    disabled={!selected}
                    onClick={() => selected && removeFile(selected.id)}
                    className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove selected file
                  </button>
                </div>
                <p className="mt-4 text-sm text-slate-400">
                  Upload now flows through a real server-side Shelby route. If credentials are missing, the app falls back to local-only mode.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>

      {shareId && (
        <ShareModal
          onClose={() => setShareId(null)}
          onPick={(mode) => updateAccess(shareId, mode)}
          file={files.find((file) => file.id === shareId) ?? null}
        />
      )}
    </div>
  );
}

function Metric({ title, value, note }: { title: string; value: string; note: string }) {
  return (
    <article className="rounded-[28px] border border-white/10 bg-slate-950/40 p-5 shadow-2xl shadow-black/20">
      <p className="text-sm text-slate-400">{title}</p>
      <strong className="mt-3 block text-3xl font-semibold">{value}</strong>
      <p className="mt-2 text-sm text-slate-500">{note}</p>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
      <div className="mt-1 font-medium text-slate-100">{value}</div>
    </div>
  );
}

function TagPill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-xs text-blue-100">{children}</span>;
}

function ShareModal({ file, onClose, onPick }: { file: ShelbyFile | null; onClose: () => void; onPick: (mode: AccessMode) => void }) {
  if (!file) return null;

  const modes: AccessMode[] = ["Private", "Link share", "Restricted"];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Share</p>
            <h3 className="mt-1 text-xl font-semibold">{file.name}</h3>
            <p className="mt-2 text-sm text-slate-400">Choose how this file should be exposed in the app.</p>
          </div>
          <button onClick={onClose} className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300">
            Close
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          {modes.map((mode) => (
            <button
              key={mode}
              onClick={() => onPick(mode)}
              className={`rounded-2xl border px-4 py-3 text-left ${file.access === mode ? "border-blue-400/30 bg-blue-500/10" : "border-white/10 bg-white/5"}`}
            >
              <div className="font-medium text-white">{mode}</div>
              <div className="mt-1 text-sm text-slate-400">
                {mode === "Private" && "Visible only inside your workspace."}
                {mode === "Link share" && "Sharable with anyone holding the URL."}
                {mode === "Restricted" && "Intended for allowlisted wallets or collaborators."}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function guessKind(name: string, mime: string): ShelbyFile["kind"] {
  const value = `${name} ${mime}`.toLowerCase();
  if (value.includes("pdf")) return "PDF";
  if (value.includes("ppt") || value.includes("presentation")) return "Slides";
  if (value.includes("video") || value.includes("mp4") || value.includes("mov")) return "Video";
  if (value.includes("image") || value.includes("png") || value.includes("jpg") || value.includes("jpeg")) return "Image";
  if (value.includes("zip") || value.includes("tar") || value.includes("rar")) return "Archive";
  return "Document";
}
