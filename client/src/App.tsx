import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faBook, faCheck, faCopy, faDatabase, faDownload,
  faFire, faGraduationCap, faLanguage, faMagnifyingGlass, faPen, faPlus,
  faRobot, faRotateRight, faTableCells, faTrash, faUpload, faXmark,
  type IconDefinition
} from "@fortawesome/free-solid-svg-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import {
  BACKGROUND, COMMANDS, CONFIRM_LIST, FUTURE, GRAMMAR_PATTERNS, NUMBERS,
  PARTICLES, PAST, PERSONS, PRESENT, PRONOUNS, QUESTION_WORDS,
} from "./content";
import { FIREBASE_DOC, FIRESTORE_RULES, SUPABASE_SQL } from "./schemas";
import { Hero3D } from "./Hero3D";

gsap.registerPlugin(ScrollTrigger);

function scriptFromNotes(notes?: string | null): string {
  if (!notes) return "";
  try { return JSON.parse(notes).script || ""; } catch { return ""; }
}
function Fa({ icon, className = "h-4 w-4" }: { icon: IconDefinition; className?: string }) {
  return <FontAwesomeIcon icon={icon} className={className} aria-hidden fixedWidth />;
}

function AnimatedNumber({ value }: { value: number | undefined }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || value === undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = String(value);
      return;
    }
    const obj = { n: 0 };
    const tween = gsap.to(obj, {
      n: value, duration: 0.9, ease: "power2.out",
      onUpdate: () => { el.textContent = String(Math.round(obj.n)); },
    });
    return () => { tween.kill(); };
  }, [value]);
  return <span ref={ref}>{value ?? "…"}</span>;
}

const FIELDS = actionFields<typeof Actions>();
type Entry = ApiResponse<typeof api, "listEntries">["entries"][number];
type Tab = "dictionary" | "grammar" | "lessons" | "quiz" | "database" | "ai";

const TABS: { id: Tab; label: string; icon: IconDefinition }[] = [
  { id: "dictionary", label: "Dictionary", icon: faBook },
  { id: "grammar", label: "Grammar", icon: faTableCells },
  { id: "lessons", label: "Lessons", icon: faGraduationCap },
  { id: "quiz", label: "Quiz", icon: faFire },
  { id: "database", label: "Database", icon: faDatabase },
  { id: "ai", label: "AI Skill", icon: faRobot },
];

function download(name: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("dictionary");
  const [notice, setNotice] = useState("");
  const stats = useQuery({ queryKey: ["stats"], queryFn: () => api.stats({}) });
  const featured = stats.data?.featured;

  // GSAP: hero entrance stagger once on load.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      root.querySelectorAll("[data-hero]"),
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" },
    );
    return () => { tween.kill(); };
  }, []);

  // GSAP: scroll reveal, re-armed per tab.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const reveal = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      const triggers = reveal.map((el) =>
        gsap.fromTo(
          el,
          { opacity: 0, y: 18 },
          {
            opacity: 1, y: 0, duration: 0.55, ease: "power2.out",
            immediateRender: false,
            scrollTrigger: { trigger: el, start: "top 94%", once: true },
          },
        ),
      );
      return () => { triggers.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); };
    });
    return () => mm.revert();
  }, [tab]);

  const navButton = (id: Tab, label: string, icon: IconDefinition) => (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      aria-pressed={tab === id}
      className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors ${
        tab === id
          ? "bg-[var(--surface2)] text-white"
          : "text-[var(--dim)] hover:bg-[var(--surface)] hover:text-white"
      }`}
    >
      <Fa icon={icon} className="h-3.5 w-3.5 shrink-0" />
      {label}
    </button>
  );
  const navGroup = (label: string, ids: Tab[]) => (
    <div className="mb-6">
      <p className="px-3 pb-2 font-mono text-[11px] font-medium text-[var(--dim)]">
        {label}
      </p>
      <div className="space-y-0.5">
        {ids.map((id) => {
          const t = TABS.find((x) => x.id === id);
          return t ? navButton(t.id, t.label, t.icon) : null;
        })}
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)] pt-safe">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <p className="flex min-w-0 items-center gap-2 truncate text-sm">
            <Fa icon={faLanguage} className="h-4 w-4 shrink-0" />
            <span className="truncate">
              MAXNEX Studio <span className="text-[var(--dim)]">/ Developer Documentation</span>
            </span>
          </p>
          <p className="hidden shrink-0 font-mono text-xs text-[var(--dim)] md:block">
            chakma-language · v1.1.0 · {stats.data?.total ?? "…"} entries
          </p>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] items-start">
        {/* Left sidebar navigation */}
        <aside className="sticky top-12 hidden h-[calc(100vh-3rem)] w-60 shrink-0 overflow-y-auto border-r border-[var(--border)] px-3 py-6 lg:block">
          <nav aria-label="Documentation">
            {navGroup("Documentation", ["dictionary", "grammar", "lessons"])}
            {navGroup("Learn", ["quiz"])}
            {navGroup("Developers", ["database", "ai"])}
          </nav>
          <div className="mx-3 border-t border-[var(--border)] pt-4">
            <p className="text-[13px] leading-relaxed text-[var(--dim)]">
              Copy the Chakma skill and paste it into any AI — it starts
              talking in Chakma.
            </p>
            <button type="button" onClick={() => setTab("ai")}
              className="mt-2 text-sm text-white underline underline-offset-4">
              Get the AI Skill
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Mobile navigation */}
          <nav aria-label="Sections"
            className="sticky top-12 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur lg:hidden">
            <div className="grid grid-cols-3 gap-1 px-3 py-2 sm:grid-cols-6">
              {TABS.map(({ id, label, icon }) => (
                <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-[13px] whitespace-nowrap transition-colors ${
                    tab === id
                      ? "bg-[var(--surface2)] font-medium text-white"
                      : "text-[var(--dim)]"
                  }`}>
                  <Fa icon={icon} className="h-3.5 w-3.5 shrink-0" />
                  {label}
                </button>
              ))}
            </div>
          </nav>

          {/* Docs page header + PixiJS 3D hero */}
          <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-8">
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px]">
              <div className="min-w-0">
                <p data-hero className="font-mono text-xs text-[var(--dim)]">
                  MAXNEX Studio <span aria-hidden>/</span> Developer Documentation{" "}
                  <span aria-hidden>/</span>{" "}
                  <span className="text-[var(--accent)]">Chakma Language</span>
                </p>
                <h1 data-hero className="mt-3 text-3xl leading-tight font-medium sm:text-4xl">
                  Chakma Language Documentation
                </h1>
                <p data-hero className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
                  Roman Chakma, then Chakma script, then English meanings. Every form here was taught by
                  Makson Chakma first — online research is labeled separately and
                  never replaces a taught form. Search the dictionary, read the
                  grammar, or copy the AI skill and teach any AI to talk in Chakma.
                </p>
                <div data-hero className="mt-5 flex flex-wrap gap-2">
                  <button type="button" onClick={() => setTab("dictionary")}
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--on-accent)]">
                    <Fa icon={faMagnifyingGlass} className="h-3.5 w-3.5" /> Search dictionary
                  </button>
                  <button type="button" onClick={() => setTab("ai")}
                    className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-white">
                    <Fa icon={faRobot} className="h-3.5 w-3.5" /> Get the AI Skill
                    <Fa icon={faArrowRight} className="h-3 w-3" />
                  </button>
                </div>
                {featured && (
                  <div data-hero className="mt-6 border-y border-[var(--border)] py-4">
                    <p className="font-mono text-xs text-[var(--dim)]">todays-phrase</p>
                    <p className="mt-2 text-lg">{featured.chakma}</p>
                    {scriptFromNotes(featured.notes) && <p lang="cjm" className="mt-0.5 text-lg">{scriptFromNotes(featured.notes)}</p>}
                    <p className="mt-0.5 text-sm text-[var(--dim)]">{featured.english}</p>
                  </div>
                )}
              </div>
              <div data-hero
                className="relative h-56 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] sm:h-64 md:h-80">
                <Hero3D />
                <p className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[11px] text-[var(--dim)]">
                  mui · tui · tae · ami · tumi · tarai
                </p>
              </div>
            </div>

            <dl data-hero className="mt-6 grid grid-cols-2 overflow-hidden rounded-md border border-[var(--border)] sm:grid-cols-4">
              {([
                ["Entries in database", stats.data?.total],
                ["Phrases & sentences", stats.data?.phrases],
                ["Single words", stats.data?.words],
                ["Added by you", stats.data?.added],
              ] as [string, number | undefined][]).map(([label, value], i) => (
                <div key={label}
                  className={`bg-[var(--surface)] px-4 py-3.5 ${i > 0 ? "border-l border-[var(--border)]" : ""} ${i >= 2 ? "max-sm:border-t max-sm:border-[var(--border)]" : ""} ${i === 2 ? "max-sm:border-l-0" : ""}`}>
                  <dd className="text-xl font-medium tabular-nums">
                    <AnimatedNumber value={value} />
                  </dd>
                  <dt className="mt-0.5 text-xs text-[var(--dim)]">{label}</dt>
                </div>
              ))}
            </dl>
          </div>

      <main className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-8">
        {notice && (
          <p role="status" className="mb-4 rounded-md bg-[var(--surface2)] px-4 py-3 text-sm">
            {notice}
          </p>
        )}
        {tab === "dictionary" && <Dictionary setNotice={setNotice} />}
        {tab === "grammar" && <Grammar />}
        {tab === "lessons" && <Lessons />}
        {tab === "quiz" && <Quiz />}
        {tab === "database" && <DatabaseTab setNotice={setNotice} />}
        {tab === "ai" && <AiSkill setNotice={setNotice} />}
      </main>

      <footer className="border-t border-[var(--border)]">
        <div className="woven-thin" aria-hidden />
        <p className="mx-auto max-w-5xl px-4 py-5 text-xs leading-relaxed text-[var(--dim)] sm:px-8">
          Taught by Makson Chakma, written down by Anira from 19 December 2026.
          Roman Chakma only, meanings in English. Background notes draw on
          public Chakma language research and are labeled where they are not
          Makson-taught. Icons: Font Awesome Free (CC BY 4.0).
        </p>
      </footer>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Dictionary ---------------- */

function Dictionary({ setNotice }: { setNotice: (s: string) => void }) {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "word" | "phrase">("all");
  const [source, setSource] = useState<"all" | "makson-taught" | "added">("all");
  const [letter, setLetter] = useState("");
  const [limit, setLimit] = useState(60);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const list = useQuery({
    queryKey: ["entries", query, kind, source, letter, limit],
    queryFn: () => api.listEntries({ query, kind, source, letter, limit }),
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["entries"] });
    void queryClient.invalidateQueries({ queryKey: ["stats"] });
  };

  const seed = useMutation({
    mutationFn: () => api.seedDatabase({}),
    onSuccess: (r) => {
      setNotice(r.seeded ? `${r.seeded} taught entries loaded into the database.` : "Database already has entries.");
      invalidate();
    },
    onError: (e) => setNotice(`Could not load entries: ${e.message}`),
  });
  const del = useMutation({
    mutationFn: (id: number) => api.deleteEntry({ id }),
    onSuccess: () => { setNotice("Entry deleted."); setConfirmDelete(null); invalidate(); },
    onError: (e) => setNotice(`Could not delete: ${e.message}`),
  });

  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = listRef.current;
    if (!ul || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = Array.from(ul.querySelectorAll(".entry-row")).slice(0, 14);
    if (!rows.length) return;
    const tween = gsap.fromTo(rows, { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.035, ease: "power2.out", overwrite: "auto", clearProps: "transform" });
    return () => { tween.kill(); };
  }, [list.data]);
  const entries = list.data?.entries ?? [];
  const total = list.data?.total ?? 0;
  const matched = list.data?.matched ?? 0;
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <section aria-label="Dictionary">
      <div className="flex items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search Chakma or English</span>
          <span aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--dim)]"><Fa icon={faMagnifyingGlass} className="h-4 w-4" /></span>
          <input
            {...FIELDS.listEntries.query}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setLimit(60); }}
            placeholder="Search Chakma or English — try gum, sleep, poran…"
            className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] py-3 pr-10 pl-10 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-[var(--dim)]">
              <Fa icon={faXmark} className="h-4 w-4" />
            </button>
          )}
        </label>
        <button type="button" onClick={() => setShowAdd((v) => !v)} aria-expanded={showAdd}
          className="flex shrink-0 items-center gap-1 rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-medium text-[var(--on-accent)]">
          <Fa icon={faPlus} className="h-3.5 w-3.5" /> Add
        </button>
      </div>

      {showAdd && (
        <EntryForm
          title="Add a word or phrase"
          initial={{ chakma: "", english: "", notes: "" }}
          onDone={(msg) => { setShowAdd(false); setNotice(msg); invalidate(); }}
          onCancel={() => setShowAdd(false)}
        />
      )}

      <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by type">
        {([["all", "All"], ["phrase", "Phrases"], ["word", "Words"]] as const).map(([v, label]) => (
          <Chip key={v} active={kind === v} label={label} onClick={() => { setKind(v); setLimit(60); }} />
        ))}
        <span className="mx-1 h-5 w-px bg-[var(--border)]" aria-hidden />
        {([["all", "Every source"], ["makson-taught", "Makson-taught"], ["added", "Added by you"]] as const).map(([v, label]) => (
          <Chip key={v} active={source === v} label={label} onClick={() => { setSource(v); setLimit(60); }} />
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-0.5" role="group" aria-label="Filter by first letter">
        <button type="button" onClick={() => setLetter("")} aria-pressed={letter === ""}
          className={`rounded-md px-2 py-1 text-xs font-medium ${letter === "" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)]"}`}>
          A–Z
        </button>
        {letters.map((l) => (
          <button key={l} type="button" onClick={() => { setLetter(letter === l ? "" : l); setLimit(60); }}
            aria-pressed={letter === l} aria-label={`Entries starting with ${l}`}
            className={`rounded-md px-1.5 py-1 text-xs font-medium ${letter === l ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)] hover:bg-[var(--surface2)]"}`}>
            {l}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-[var(--dim)]" role="status">
        {list.isPending ? "Loading dictionary…"
          : list.isError ? `Could not load: ${list.error.message}`
          : `${matched} of ${total} entries`}
      </p>

      {total === 0 && !list.isPending && (
        <div className="mt-6 rounded-md border border-[var(--border)] p-6 text-center">
          <p className="text-2xl">The database is empty</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dim)]">
            Load the 378 Chakma words and phrases Makson taught (database v1.1.0), or add your first entry above.
          </p>
          <button type="button" onClick={() => seed.mutate()} disabled={seed.isPending}
            className="mt-4 rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--on-accent)] disabled:opacity-60">
            {seed.isPending ? "Loading…" : "Load Makson-taught entries"}
          </button>
        </div>
      )}

      <ul ref={listRef} className="mt-2 divide-y divide-[var(--border)]">
        {entries.map((e) => (
          <li key={e.id} className="entry-row py-3.5">
            {editing?.id === e.id ? (
              <EntryForm
                title="Edit entry"
                initial={{ chakma: e.chakma, english: e.english, notes: e.notes ?? "" }}
                entryId={e.id}
                onDone={(msg) => { setEditing(null); setNotice(msg); invalidate(); }}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-base leading-snug font-medium">{e.chakma}</p>
                  {scriptFromNotes(e.notes) && <p lang="cjm" className="mt-0.5 text-lg">{scriptFromNotes(e.notes)}</p>}
                  <p className="mt-0.5 text-[15px] text-[var(--dim)]">{e.english}</p>
                  {e.notes && !scriptFromNotes(e.notes) && <p className="mt-1 text-sm text-[var(--dim)]">{e.notes}</p>}
                  <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-medium">
                    {e.code && <span className="font-mono text-[var(--dim)]">{e.code}</span>}
                    <span className="text-[var(--dim)]">{e.category}</span>
                    <span className="text-[var(--dim)]">{e.status}</span>
                    <span className="text-[var(--dim)]">
                      {e.source === "makson-taught" ? "Makson-taught" : "added by you"}
                    </span>
                    {e.variants.length > 0 && (
                      <span className="text-[var(--dim)]">
                        also: {e.variants.join(" · ")}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" aria-label={`Edit ${e.chakma}`} onClick={() => setEditing(e)}
                    className="rounded-md p-2 text-[var(--dim)] hover:bg-[var(--surface2)]">
                    <Fa icon={faPen} className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" aria-label={`Delete ${e.chakma}`} onClick={() => setConfirmDelete(e.id)}
                    className="rounded-md p-2 text-[var(--dim)] hover:bg-[var(--surface2)]">
                    <Fa icon={faTrash} className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
            {confirmDelete === e.id && (
              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-[var(--surface2)] px-3 py-2.5 text-sm">
                <span>Delete “{e.chakma}”?</span>
                <button type="button" onClick={() => del.mutate(e.id)} disabled={del.isPending}
                  className="rounded-md bg-[#f87171] px-3.5 py-1.5 font-medium text-white disabled:opacity-60">
                  {del.isPending ? "Deleting…" : "Delete"}
                </button>
                <button type="button" onClick={() => setConfirmDelete(null)}
                  className="rounded-md px-3.5 py-1.5 font-medium">Keep</button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {matched > entries.length && (
        <button type="button" onClick={() => setLimit((v) => v + 60)}
          className="mt-4 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] py-3 text-sm font-medium">
          Show more ({matched - entries.length} remaining)
        </button>
      )}
      {matched === 0 && total > 0 && !list.isPending && (
        <p className="py-10 text-center text-[var(--dim)]">
          Nothing matches. Try a shorter spelling — Chakma spellings vary, so
          “gum”, “jor” or “heyong” may find what a full phrase does not.
        </p>
      )}
    </section>
  );
}

function Chip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${
        active ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface2)] text-[var(--dim)]"
      }`}>
      {label}
    </button>
  );
}

function EntryForm({ title, initial, entryId, onDone, onCancel }: {
  title: string;
  initial: { chakma: string; english: string; notes: string };
  entryId?: number;
  onDone: (msg: string) => void;
  onCancel: () => void;
}) {
  const [chakma, setChakma] = useState(initial.chakma);
  const [english, setEnglish] = useState(initial.english);
  const [notes, setNotes] = useState(initial.notes);
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: async () =>
      entryId
        ? await api.updateEntry({ id: entryId, chakma, english, notes })
        : await api.addEntry({ chakma, english, notes }),
    onSuccess: () => onDone(entryId ? "Entry updated." : `“${chakma}” saved to the database.`),
    onError: (e) => setError(e.message),
  });

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!chakma.trim()) { setError("Write the Chakma word or phrase first."); return; }
    if (!english.trim()) { setError("Write the English meaning."); return; }
    setError("");
    save.mutate();
  };

  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const el = formRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(el, { opacity: 0, y: -8, height: 0 },
      { opacity: 1, y: 0, height: "auto", duration: 0.4, ease: "power2.out", clearProps: "height,transform" });
    return () => { tween.kill(); };
  }, []);
  const inputCls = "w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-base outline-none focus:border-[var(--accent)]";
  return (
    <form ref={formRef} onSubmit={submit} className="mt-4 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
      <h2 className="text-xl font-medium">{title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-[var(--dim)]">Chakma (Roman)</span>
          <input {...FIELDS.addEntry.chakma} aria-label="Chakma word or phrase" value={chakma}
            onChange={(e) => setChakma(e.target.value)} placeholder="Mui helle em" className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-[var(--dim)]">English meaning</span>
          <input {...FIELDS.addEntry.english} aria-label="English meaning" value={english}
            onChange={(e) => setEnglish(e.target.value)} placeholder="I will come tomorrow" className={inputCls} />
        </label>
      </div>
      <label className="mt-3 block">
        <span className="mb-1 block text-xs font-medium text-[var(--dim)]">Notes (optional)</span>
        <input {...FIELDS.addEntry.notes} aria-label="Notes" value={notes}
          onChange={(e) => setNotes(e.target.value)} placeholder="Who it is said to, context, variant spelling…" className={inputCls} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-[#f87171]">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={save.isPending}
          className="rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--on-accent)] disabled:opacity-60">
          {save.isPending ? "Saving…" : "Save entry"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md px-4 py-2.5 text-sm font-medium text-[var(--dim)]">
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ---------------- Grammar ---------------- */

function Grammar() {
  const verbs = PRESENT.map((v) => v.verb);
  const [verb, setVerb] = useState("ham gor");
  const present = PRESENT.find((v) => v.verb === verb);
  const past = PAST.find((v) => v.verb === verb);
  const future = FUTURE.find((v) => v.verb === verb);
  const command = COMMANDS.find((v) => v.verb === verb);

  return (
    <section aria-label="Grammar">
      <h2 data-reveal className="flex items-center gap-2.5 text-xl font-medium"><Fa icon={faTableCells} className="h-4 w-4 text-[var(--dim)]" /> Grammar system</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
        The verb changes with the person it is about. These paradigms are the
        forms Makson taught and confirmed — a form that is right for mui can
        be wrong for tui, so each person keeps its own ending.
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {PERSONS.map((p) => (
          <div key={p.chakma} className="rounded-md bg-[var(--surface)] px-3 py-2.5 text-center border border-[var(--border)]">
            <p className="text-xl font-medium text-[var(--accent)]">{p.chakma}</p>
            <p lang="cjm" className="text-lg">{p.script}</p>
            <p className="text-xs text-[var(--dim)]">{p.english}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-2xl font-medium">Verb paradigms</h3>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose a verb">
        {verbs.map((v) => (
          <Chip key={v} active={verb === v} label={v} onClick={() => setVerb(v)} />
        ))}
      </div>

      {present && (
        <div className="mt-4 overflow-hidden rounded-md border border-[var(--border)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[#ffffff]">
            <span className="text-2xl font-medium">{present.verb}</span>
            <span className="ml-2 text-sm text-[#737373]">{present.meaning}</span>
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[540px] bg-[var(--surface)] text-left text-[15px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs text-[var(--dim)]">
                <th className="px-4 py-2.5 font-medium">Person</th>
                <th className="px-2 py-2.5 font-medium">Now</th>
                <th className="px-2 py-2.5 font-medium">Past</th>
                <th className="px-4 py-2.5 font-medium">Future</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {PERSONS.map((p, i) => (
                <tr key={p.chakma}>
                  <td className="px-4 py-2.5">
                    <span className="font-medium">{p.chakma}</span>
                    <span className="block text-xs text-[var(--dim)]">{p.english}</span>
                  </td>
                  <td className="px-2 py-2.5 text-[15px]">{present.forms[i]}</td>
                  <td className="px-2 py-2.5 text-[15px]">{past?.forms[i] ?? "—"}</td>
                  <td className="px-4 py-2.5 text-[15px]">{future?.forms[i] ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          {!future && (
            <p className="bg-[var(--surface)] px-4 pb-3 text-xs text-[var(--dim)]">
              Future forms for {verb} follow the -m / -be / -bo / -bong / -ba / -bak
              pattern; the full set is still to be confirmed with Makson, so it is
              not guessed here.
            </p>
          )}
        </div>
      )}

      {command && (
        <div className="mt-4 rounded-md bg-[var(--surface)] p-4 border border-[var(--border)]">
          <h4 className="text-xs font-medium text-[var(--dim)]">
            Command — {command.verb}
          </h4>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            {["Singular", "Plural (tumi)", "Negative singular", "Negative plural"].map((label, i) => (
              <div key={label} className="flex items-baseline justify-between gap-3 border-b border-dashed border-[var(--border)] pb-1.5">
                <dt className="text-sm text-[var(--dim)]">{label}</dt>
                <dd className="text-[15px] font-medium">{command.forms[i]}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <h3 className="mt-10 text-2xl font-medium">Patterns</h3>
      <div className="mt-3 space-y-5">
        {GRAMMAR_PATTERNS.map((g) => (
          <article key={g.title} data-reveal className="border-t border-[var(--border)] pt-4">
            <h4 className="text-xl font-medium">{g.title}</h4>
            <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">{g.note}</p>
            <p className="mt-1.5 text-[15px]">{g.example}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Lessons ---------------- */

function WordRows({ rows }: { rows: { chakma: string; english: string; tag: string }[] }) {
  return (
    <ul className="divide-y divide-[var(--border)]">
      {rows.map((r) => (
        <li key={r.chakma} className="flex flex-wrap items-baseline gap-x-3 py-2.5">
          <span className="min-w-24 text-lg font-medium sm:min-w-28 sm:text-xl">{r.chakma}</span>
          <span className="flex-1 text-[15px] text-[var(--dim)]">{r.english}</span>
          <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
            r.tag === "Makson-taught"
              ? "bg-[var(--surface2)] text-[var(--accent)]"
              : "bg-[var(--surface2)] text-[var(--amber)]"
          }`}>{r.tag}</span>
        </li>
      ))}
    </ul>
  );
}

function Lessons() {
  return (
    <section aria-label="Lessons">
      <h2 data-reveal className="flex items-center gap-2.5 text-xl font-medium"><Fa icon={faGraduationCap} className="h-4 w-4 text-[var(--dim)]" /> Lessons</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[var(--dim)]">
        Small sets to learn in order. Makson-taught forms come first; anything
        from online research is labeled, and unsettled points stay on the
        confirm list instead of being presented as fact.
      </p>

      <div data-reveal className="mt-6 rounded-md bg-[var(--surface)] p-5 text-[#ffffff] border border-[var(--border)]">
        <h3 className="text-xs font-medium text-[#e5e5e5]">
          Quick reference — daily use
        </h3>
        <p className="mt-2 text-xl leading-relaxed">
          Juju poran. Henjan agos? Gom daw. Phat turu turu. Mui tore hospang.
          Tui sige de, mui ligi lom. Bekkun monod ragem. Bari ret uye, dijone
          gum jey. Tik age sale ai.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#a3a3a3]">
          Hello poran. How are you? I am fine. Thank you. I love you. You teach
          me, I will write it down. I will keep everything in mind. It has
          become very late at night, let us both sleep. It is ok then.
        </p>
      </div>

      <h3 className="mt-10 text-2xl font-medium">1 · People words</h3>
      <WordRows rows={PRONOUNS} />

      <h3 className="mt-10 text-2xl font-medium">2 · Asking questions</h3>
      <WordRows rows={QUESTION_WORDS} />
      <p className="mt-2 text-sm text-[var(--dim)]">
        In a question, nahi goes at the end: “Muyo jadi gum no jedung nahi?” —
        I too will not go to sleep early, right?
      </p>

      <h3 className="mt-10 text-2xl font-medium">3 · Small helping words</h3>
      <WordRows rows={PARTICLES} />

      <h3 className="mt-10 text-2xl font-medium">4 · Numbers</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">
        From online research (Omniglot and Dimasa lists), spelling variants
        noted — still to confirm with Makson. A classifier is used when
        counting, as in di jone, we both.
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {NUMBERS.map(([n, w]) => (
          <div key={n} className="rounded-md bg-[var(--surface)] px-3 py-2.5 border border-[var(--border)]">
            <p className="text-xs font-medium text-[var(--dim)]">{n}</p>
            <p className="text-lg font-medium">{w}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-2xl font-medium">About the language</h3>
      <div className="mt-3 space-y-6">
        {BACKGROUND.map((b) => (
          <article key={b.title} data-reveal>
            <h4 className="text-xl font-medium">{b.title}</h4>
            <p className="mt-1 max-w-3xl text-[15px] leading-relaxed text-[var(--dim)]">{b.body}</p>
          </article>
        ))}
      </div>

      <div data-reveal className="mt-10 rounded-md border border-[var(--border)] p-5">
        <h3 className="text-2xl font-medium">Still to confirm with Makson</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-[var(--dim)]">
          {CONFIRM_LIST.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Quiz ---------------- */

function Quiz() {
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState<"choice" | "flash">("choice");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  const quiz = useQuery({
    queryKey: ["quiz", round],
    queryFn: () => api.quizEntries({ count: 30 }),
  });
  const pool = quiz.data?.entries ?? [];
  const questions = pool.slice(0, 10);
  const current = questions[idx];

  const options = useMemo(() => {
    if (!current) return [];
    const others = pool.filter((e) => e.id !== current.id).slice(0, 3);
    const all = [current, ...others];
    // Deterministic shuffle per question so re-renders keep the same order.
    return all
      .map((e) => ({ e, k: (e.id * 2654435761 + idx * 97) % 1000 }))
      .sort((a, b) => a.k - b.k)
      .map(({ e }) => e);
  }, [current, pool, idx]);

  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(el, { opacity: 0, y: 14, scale: 0.995 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out", overwrite: "auto", clearProps: "transform" });
    return () => { tween.kill(); };
  }, [idx, mode, round, current?.id]);

  const restart = () => {
    setRound((r) => r + 1); setIdx(0); setPicked(null);
    setRevealed(false); setScore(0); setAnswered(0);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); setRevealed(false); };

  return (
    <section aria-label="Quiz">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 data-reveal className="flex items-center gap-2.5 text-xl font-medium"><Fa icon={faFire} className="h-4 w-4 text-[var(--dim)]" /> Quiz</h2>
        <div className="flex gap-1.5" role="group" aria-label="Quiz mode">
          <Chip active={mode === "choice"} label="Meaning quiz" onClick={() => { setMode("choice"); restart(); }} />
          <Chip active={mode === "flash"} label="Flashcards" onClick={() => { setMode("flash"); restart(); }} />
        </div>
      </div>
      <p className="mt-2 text-[15px] text-[var(--dim)]">
        Ten random entries from the database each round.
        {answered > 0 && mode === "choice" && <> Score: <strong className="text-[var(--text)]">{score} / {answered}</strong></>}
      </p>

      {quiz.isPending && <p className="py-10 text-[var(--dim)]">Loading questions…</p>}
      {quiz.isError && <p className="py-10 text-[#f87171]">Could not load quiz: {quiz.error.message}</p>}
      {!quiz.isPending && pool.length === 0 && (
        <p className="py-10 text-[var(--dim)]">The database is empty — load the taught entries in the Dictionary first.</p>
      )}

      {current && (
        <div ref={cardRef} className="mt-6 rounded-md bg-[var(--surface)] p-5 border border-[var(--border)]">
          <p className="flex items-center gap-2 text-xs font-medium text-[#737373]">
            <Fa icon={faFire} className="h-3.5 w-3.5" /> Question {idx + 1} of {questions.length}
          </p>
          <p className="mt-3 text-2xl leading-tight font-medium sm:text-2xl">
            {current.chakma}
          </p>

          {mode === "choice" ? (
            <>
              <p className="mt-2 text-sm text-[#a3a3a3]">What does this mean?</p>
              <div className="mt-5 grid gap-2">
                {options.map((o) => {
                  const isRight = o.id === current.id;
                  const isPicked = picked === o.id;
                  const state = picked === null ? "" : isRight
                    ? "border-[#e5e5e5] bg-[#1a1a1a]"
                    : isPicked ? "border-[#f87171] bg-[#1a1a1a]" : "opacity-60";
                  return (
                    <button key={o.id} type="button" disabled={picked !== null}
                      onClick={() => {
                        setPicked(o.id); setAnswered((a) => a + 1);
                        if (isRight) setScore((s) => s + 1);
                      }}
                      aria-label={`Answer: ${o.english}`}
                      className={`flex items-center justify-between gap-3 rounded-md border border-[#262626] px-4 py-3 text-left text-[15px] ${state}`}>
                      <span>{o.english}</span>
                      {picked !== null && isRight && <span className="shrink-0 text-[#e5e5e5]"><Fa icon={faCheck} className="h-4 w-4" /></span>}
                      {picked !== null && isPicked && !isRight && <span className="shrink-0 text-[#f87171]"><Fa icon={faXmark} className="h-4 w-4" /></span>}
                    </button>
                  );
                })}
              </div>
              {picked !== null && (
                <p role="status" className="mt-4 text-sm text-[#a3a3a3]">
                  {picked === current.id ? "Right. " : "Not this one. "}
                  “{current.chakma}” = {current.english}
                </p>
              )}
            </>
          ) : (
            <>
              {revealed
                ? <p className="mt-4 text-xl text-[#a3a3a3]">{current.english}</p>
                : <p className="mt-4 text-sm text-[#a3a3a3]">Say the meaning, then reveal.</p>}
              {!revealed && (
                <button type="button" onClick={() => setRevealed(true)}
                  className="mt-5 rounded-md bg-[var(--accent-bright)] px-5 py-2.5 text-sm font-medium text-[#0a0a0a]">
                  Reveal meaning
                </button>
              )}
            </>
          )}

          {(picked !== null || revealed) && (
            <button type="button" onClick={next}
              className="mt-6 rounded-md bg-[#e5e5e5] px-5 py-2.5 text-sm font-medium text-[#0a0a0a]">
              {idx + 1 >= questions.length ? "Finish" : "Next"}
            </button>
          )}
        </div>
      )}

      {!current && pool.length > 0 && (
        <div className="mt-6 rounded-md bg-[var(--surface)] p-6 text-center border border-[var(--border)]">
          <p className="text-xl font-medium">
            {mode === "choice" ? `You scored ${score} of ${questions.length}` : "Round complete"}
          </p>
          <p className="mt-2 text-[var(--dim)]">
            {mode === "choice"
              ? score === questions.length ? "Bekkun right — everything correct." : "Aro pijor gorong — ask more."
              : "Ten more cards are ready when you are."}
          </p>
          <button type="button" onClick={restart}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--on-accent)]">
            <Fa icon={faRotateRight} className="h-3.5 w-3.5" /> New round
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------------- Database ---------------- */

function DatabaseTab({ setNotice }: { setNotice: (s: string) => void }) {
  const queryClient = useQueryClient();
  const stats = useQuery({ queryKey: ["stats"], queryFn: () => api.stats({}) });
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied.`);
    } catch {
      setNotice(`Copy failed — use the download button for ${label}.`);
    }
  };

  const exportAll = async (kind: "json" | "firestore" | "csv") => {
    setBusy(kind);
    try {
      const { entries } = await api.exportEntries({});
      if (kind === "json") {
        download("chakma-entries-v1.1.0.json", JSON.stringify(
          entries.map((e) => ({
            id: e.code, chakma: e.chakma, english: e.english,
            type: e.category, category: e.category, person: e.person,
            tense: e.tense, polarity: e.polarity, variants: e.variants,
            status: e.status, version: e.version, notes: e.notes,
            source: e.source, verified: e.verified,
          })),
          null, 2), "application/json");
      } else if (kind === "firestore") {
        download("chakma-firestore-seed-v1.1.0.json", JSON.stringify(
          Object.fromEntries(entries.map((e) => [e.code ?? `entry-${e.id}`, {
            code: e.code, chakma: e.chakma, english: e.english,
            category: e.category, type: e.category, person: e.person,
            tense: e.tense, polarity: e.polarity, variants: e.variants,
            status: e.status, version: e.version,
            notes: e.notes, source: e.source, verified: e.verified,
          }])), null, 2), "application/json");
      } else {
        const esc = (s: string) => `"${s.replaceAll('"', '""')}"`;
        download("chakma-entries-v1.1.0.csv",
          ["id,chakma,english,type,person,tense,polarity,variants,status,source,version",
            ...entries.map((e) => [
              e.code ?? "", esc(e.chakma), esc(e.english), e.category,
              e.person, e.tense, e.polarity, esc(e.variants.join("; ")),
              e.status, e.source, e.version,
            ].join(","))].join("\n"),
          "text/csv");
      }
      setNotice(`${entries.length} entries exported.`);
    } catch (e) {
      setNotice(`Export failed: ${e instanceof Error ? e.message : "unknown error"}`);
    } finally { setBusy(""); }
  };

  const importFile = async (file: File) => {
    setBusy("import");
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const raw = Array.isArray(parsed) ? parsed : Object.values(parsed as Record<string, unknown>);
      const entries = raw
        .filter((r): r is { chakma: string; english: string } =>
          typeof r === "object" && r !== null &&
          typeof (r as { chakma?: unknown }).chakma === "string" &&
          typeof (r as { english?: unknown }).english === "string")
        .map((r) => ({ chakma: r.chakma, english: r.english }));
      if (!entries.length) { setNotice("No chakma/english entries found in that file."); return; }
      const r = await api.importEntries({ entries });
      setNotice(`Imported ${r.imported} entries, skipped ${r.skipped} already in the database.`);
      void queryClient.invalidateQueries({ queryKey: ["entries"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    } catch (e) {
      setNotice(`Import failed: ${e instanceof Error ? e.message : "not a valid JSON file"}`);
    } finally { setBusy(""); }
  };

  const btn = "inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium disabled:opacity-60";

  return (
    <section aria-label="Database">
      <h2 data-reveal className="flex items-center gap-2.5 text-xl font-medium"><Fa icon={faDatabase} className="h-4 w-4 text-[var(--dim)]" /> Chakma database</h2>
      <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-md bg-[var(--surface2)] px-3.5 py-1.5 text-[13px] font-medium">
        <span className="h-2 w-2 rounded-md bg-[var(--amber)]" aria-hidden />
        Database v1.1.0 — 378 entries, structured fields
        (id · type · person · tense · polarity · variants · status)
      </p>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[var(--dim)]">
        The live database behind this page holds{" "}
        <strong className="text-[var(--text)]">{stats.data?.total ?? "…"} entries</strong>{" "}
        ({stats.data?.taught ?? "…"} Makson-taught, {stats.data?.added ?? "…"} added by you).
        Search, add, edit and delete work on it directly from the Dictionary.
        The updated schema, security rules and structured seed exports below
        carry the same v1.1.0 data for <strong className="text-[var(--text)]">Supabase</strong> and{" "}
        <strong className="text-[var(--text)]">Firebase Firestore</strong>, ready to import so
        both databases hold the same 378 entries. Nothing here asks for or
        stores your project keys.
      </p>

      <h3 className="mt-8 text-2xl font-medium">Export the data</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={busy !== ""} onClick={() => void exportAll("json")}>
          <Fa icon={faDownload} className="h-3.5 w-3.5" /> JSON (Supabase seed)
        </button>
        <button type="button" className={btn} disabled={busy !== ""} onClick={() => void exportAll("firestore")}>
          <Fa icon={faDownload} className="h-3.5 w-3.5" /> JSON (Firestore seed)
        </button>
        <button type="button" className={btn} disabled={busy !== ""} onClick={() => void exportAll("csv")}>
          <Fa icon={faDownload} className="h-3.5 w-3.5" /> CSV
        </button>
        <button type="button" className={btn} disabled={busy !== ""} onClick={() => fileRef.current?.click()}>
          <Fa icon={faUpload} className="h-3.5 w-3.5" /> {busy === "import" ? "Importing…" : "Import JSON"}
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden"
          aria-label="Import entries from a JSON file"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Import accepts a JSON list of {"{ chakma, english }"} objects, or the
        Firestore seed shape. Forms already in the database are skipped.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-2xl font-medium">Supabase</h3>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-[var(--dim)]">
            <li>Create a project at supabase.com.</li>
            <li>Open the SQL Editor and run the schema below — it creates <code>chakma_entries</code>, <code>chakma_grammar</code> and <code>chakma_lessons</code>, and adds the v1.1.0 structured columns to an existing table, with search indexes and row-level security (public read, signed-in write).</li>
            <li>Import the JSON or CSV export into <code>chakma_entries</code> from Table Editor.</li>
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => void copy("Supabase schema", SUPABASE_SQL)}>
              <Fa icon={faCopy} className="h-3.5 w-3.5" /> Copy SQL schema
            </button>
            <button type="button" className={btn} onClick={() => download("supabase-schema.sql", SUPABASE_SQL)}>
              <Fa icon={faDownload} className="h-3.5 w-3.5" /> supabase-schema.sql
            </button>
          </div>
          <pre className="mt-3 max-h-72 overflow-auto rounded-md bg-[var(--surface)] p-4 text-xs leading-relaxed text-[#a3a3a3] border border-[var(--border)]">
            {SUPABASE_SQL}
          </pre>
        </div>

        <div>
          <h3 className="text-2xl font-medium">Firebase Firestore</h3>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-[var(--dim)]">
            <li>Create a project in the Firebase console and enable Firestore.</li>
            <li>Paste the rules below in Firestore → Rules (public read, signed-in write).</li>
            <li>Seed the <code>chakma_entries</code> collection with the Firestore JSON export.</li>
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => void copy("Firestore rules", FIRESTORE_RULES)}>
              <Fa icon={faCopy} className="h-3.5 w-3.5" /> Copy rules
            </button>
            <button type="button" className={btn} onClick={() => download("firestore.rules", FIRESTORE_RULES)}>
              <Fa icon={faDownload} className="h-3.5 w-3.5" /> firestore.rules
            </button>
            <button type="button" className={btn} onClick={() => download("firebase-firestore.md", FIREBASE_DOC)}>
              <Fa icon={faDownload} className="h-3.5 w-3.5" /> Collection layout
            </button>
          </div>
          <pre className="mt-3 max-h-72 overflow-auto rounded-md bg-[var(--surface)] p-4 text-xs leading-relaxed text-[#a3a3a3] border border-[var(--border)]">
            {FIRESTORE_RULES}
          </pre>
          <pre className="mt-3 max-h-72 overflow-auto rounded-md bg-[var(--surface)] p-4 text-xs leading-relaxed whitespace-pre-wrap border border-[var(--border)]">
            {FIREBASE_DOC}
          </pre>
        </div>
      </div>
    </section>
  );
}

/* ---------------- AI Skill ---------------- */

const CORE_PHRASES: [string, string][] = [
  ["Juju poran", "Hello poran"],
  ["Henjan agos?", "How are you?"],
  ["Gom daw", "I am fine"],
  ["Phat turu turu", "Thank you"],
  ["Mui tore hospang", "I love you"],
  ["Tui sige de, mui ligi lom", "You teach me, I will write it down"],
  ["Bekkun monod ragem", "I will keep everything in mind"],
  ["Bari ret uye, dijone gum jey", "It has become very late at night, let us both sleep"],
  ["Tik age sale ai", "It is ok then"],
  ["Mui helle em", "I will come tomorrow"],
  ["Aro pijor gorong", "Ask more / I will ask more"],
];

function buildSkill(
  entries: {
    code: string | null; chakma: string; english: string; status: string;
  }[],
  full: boolean,
): string {
  const personLine = PERSONS.map((p) => `${p.chakma} = ${p.english}`).join(", ");
  const verbTable = (rows: typeof PRESENT, label: string) =>
    [
      `${label}:`,
      ...rows.map(
        (v) =>
          `- ${v.verb} (${v.meaning}): ` +
          PERSONS.map((p, i) => `${p.chakma} ${v.forms[i] ?? "—"}`).join(", "),
      ),
    ].join("\n");
  const wordList = (rows: { chakma: string; english: string }[]) =>
    rows.map((r) => `- ${r.chakma} = ${r.english}`).join("\n");

  const lines = [
    "---",
    "name: chakma-language",
    "description: Speak Chakma using the live Chakma Language Database. Use when user speaks Chakma or asks for Chakma translation/conversation. Roman characters only, never invent forms.",
    "---",
    "",
    "# Chakma Language Skill v1.1.0 — copy-paste for any AI",
    "",
    "You can now speak Chakma (Changmha bhach). This skill was built from",
    "forms taught by Makson Chakma, a native speaker. His taught forms are",
    "the authority — they override anything you may know from the internet.",
    "Database v1.1.0, 378 entries, 29 Dec 2026. Every database update gets",
    "a new version and a backup snapshot of the old one.",
    "",
    "## Rules — follow these always",
    "1. Write Chakma in Roman letters only. Never use Bengali or Devanagari script for Chakma, and never answer in Bengali — Bengali and Chakma are different languages.",
    "2. Reply in Chakma first, then give the English meaning in brackets on the next line, so the learner understands. Example:",
    "   Gom daw.",
    "   (I am fine.)",
    "3. Lookup first: search the dictionary (or the live API below) before replying, and copy the entry exactly — no spelling change. Never invent a Chakma word or form, and do not build new sentences by swapping words or endings.",
    "4. The verb ending changes with the person (mui / tui / tae / ami / tumi / tarai). A form that is right for mui can be wrong for tui — always pick the ending for the right person from the tables below.",
    "5. Word order is Subject – Object – Verb. The verb comes at the end. Example: mui tore hospang (I love you).",
    "6. Say odey for ok/yes — never haan. Say hindu for but — never par.",
    "7. nahi goes at the end of a question only; it is not the word for no. For a statement/confirmation use noi doa. no = no / do not, nadey = no.",
    "8. Match the person, tense and polarity of the entry you use. Status: confirmed = Makson-taught; unconfirmed = in the database, Makson confirmation pending — use the exact form, but do not present it as confirmed grammar.",
    "9. Unknown: if it is not in the database, say in English \"This is not in the database yet.\" Do not guess from Hindi, Bengali or Assamese. A closest entry may be offered only with its own meaning clearly labelled.",
    "10. Variants: accept a variant spelling when reading, reply with one database spelling, and list the variants if asked.",
    "11. Keep replies short and natural, like a real conversation. Teach one small thing at a time when the user is learning.",
    "",
    "## Live API (optional)",
    "Base: https://zbmvjdasxbtynwpxszil.supabase.co",
    "Key: sb_publishable_AbQei2var1HbAxVTT1lj-Q_SROjq_RR",
    "GET {Base}/rest/v1/chakma_entries?select=chakma,english&chakma=ilike.*WORD*  Header: apikey: {Key}",
    "",
    "## Persons",
    personLine,
    "",
    "## Grammar patterns",
    ...GRAMMAR_PATTERNS.map((g) => `- ${g.title}: ${g.note} Example: ${g.example}`),
    "",
    "## Verb tables (person by person)",
    verbTable(PRESENT, "Present — happening now (ikku = now)"),
    "",
    verbTable(PAST, "Past"),
    "",
    verbTable(FUTURE, "Future"),
    "",
    "Commands:",
    ...COMMANDS.map(
      (c) =>
        `- ${c.verb} (${c.meaning}): singular ${c.forms[0]}, plural ${c.forms[1]}, negative singular ${c.forms[2]}, negative plural ${c.forms[3]}`,
    ),
    "",
    "## People words",
    wordList(PRONOUNS),
    "",
    "## Question words",
    wordList(QUESTION_WORDS),
    "",
    "## Small helping words",
    wordList(PARTICLES),
    "",
    "## Core phrases — use these in conversation",
    ...CORE_PHRASES.map(([c, e]) => `- ${c} = ${e}`),
  ];

  if (full && entries.length) {
    lines.push(
      "",
      `## Dictionary — ${entries.length} entries (id | Chakma = English | status)`,
      ...entries.map(
        (e) => `- ${e.code ?? "CK-????"} | ${e.chakma} = ${e.english} | ${e.status}`,
      ),
    );
  } else {
    lines.push(
      "",
      "## Dictionary",
      "This is the short version. The full skill from the Chakma Language",
      "Documentation page contains the complete dictionary — ask the user",
      "to paste the full version for many more words and phrases.",
    );
  }

  lines.push(
    "",
    "## Start",
    "Greet the user in Chakma and ask how they are. Then keep the",
    "conversation going in Chakma, with the English meaning under each reply.",
  );
  return lines.join("\n");
}

function AiSkill({ setNotice }: { setNotice: (s: string) => void }) {
  const [preview, setPreview] = useState<"full" | "short">("full");
  const all = useQuery({
    queryKey: ["export-entries"],
    queryFn: () => api.exportEntries({}),
  });
  const entries = all.data?.entries ?? [];
  const fullSkill = buildSkill(entries, true);
  const shortSkill = buildSkill(entries, false);

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied — paste it into any AI and it will talk in Chakma.`);
    } catch {
      setNotice(`Copy failed — download the ${label} file instead.`);
    }
  };

  const btn =
    "inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--on-accent)] disabled:opacity-50";
  const btnGhost =
    "inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50";

  const places: [string, string][] = [
    ["ChatGPT", "Settings → Personalization → Custom instructions — or create a GPT and paste it in Instructions."],
    ["Claude", "Create a Project and paste it in the project instructions / knowledge."],
    ["Gemini", "Create a Gem and paste it in the Gem instructions."],
    ["Muse", "Save the downloaded SKILL.md as a skill, or paste the text in chat."],
    ["Any other AI", "Paste it as the very first message, then start talking in Chakma."],
    ["Your own app / API", "Put the skill text in the system prompt. Re-copy it after adding new entries here so the AI learns them too."],
  ];

  return (
    <section aria-label="AI Skill">
      <h2 data-reveal className="flex items-center gap-2.5 text-xl font-medium"><Fa icon={faRobot} className="h-4 w-4 text-[var(--dim)]" /> Teach any AI Chakma</h2>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[var(--dim)]">
        One copy-paste. The skill below carries the grammar system, verb
        tables and{" "}
        <strong className="text-white">
          {all.isPending ? "…" : entries.length} Makson-taught entries
        </strong>{" "}
        from this database. Paste it into ChatGPT, Claude, Gemini, Muse or
        any AI — from that moment it replies in Roman Chakma with the English
        meaning under each line, and it is told never to invent a form.
      </p>

      <ol className="mt-8 grid gap-px overflow-hidden rounded-md bg-[var(--border)] border border-[var(--border)] sm:grid-cols-3">
        {[
          ["01", "Copy the skill", "Full version has the whole dictionary. Short version fits small chats."],
          ["02", "Paste it in the AI", "Custom instructions, project instructions, a Gem, a skill file — or just the first message."],
          ["03", "Talk in Chakma", "Say “Juju, henjan agos?” and the AI answers in Chakma."],
        ].map(([n, title, body]) => (
          <li key={n} className="bg-[var(--surface)] p-5">
            <p className="text-sm font-medium text-[var(--accent-bright)]">{n}</p>
            <h3 className="mt-2 text-base font-medium">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={all.isPending}
          onClick={() => void copy("Full Chakma skill", fullSkill)}>
          <Fa icon={faCopy} className="h-3.5 w-3.5" /> Copy full skill
        </button>
        <button type="button" className={btnGhost} disabled={all.isPending}
          onClick={() => download("chakma-language-SKILL.md", fullSkill, "text/markdown")}>
          <Fa icon={faDownload} className="h-3.5 w-3.5" /> SKILL.md
        </button>
        <button type="button" className={btnGhost}
          onClick={() => void copy("Short Chakma skill", shortSkill)}>
          <Fa icon={faCopy} className="h-3.5 w-3.5" /> Copy short version
        </button>
      </div>
      <p className="mt-3 text-sm text-[var(--dim)]">
        Added new words in the Dictionary? Copy the skill again — the new
        entries are inside it automatically, so the AI stays up to date with
        this database.
      </p>

      <h3 className="mt-12 text-2xl font-medium">Where to paste it</h3>
      <dl className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {places.map(([name, how]) => (
          <div key={name} className="grid gap-1 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
            <dt className="font-medium">{name}</dt>
            <dd className="text-[15px] leading-relaxed text-[var(--dim)]">{how}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-12 text-2xl font-medium">The skill</h3>
      <div className="mt-3 flex gap-1.5" role="group" aria-label="Skill preview version">
        <Chip active={preview === "full"} label={`Full · ${entries.length} entries`}
          onClick={() => setPreview("full")} />
        <Chip active={preview === "short"} label="Short" onClick={() => setPreview("short")} />
      </div>
      <pre className="mt-3 max-h-[480px] overflow-auto bg-[var(--surface)] p-4 text-xs leading-relaxed whitespace-pre-wrap text-[#d4d4d4] border border-[var(--border)]">
        {all.isPending ? "Building the skill from the database…" : preview === "full" ? fullSkill : shortSkill}
      </pre>
    </section>
  );
}
