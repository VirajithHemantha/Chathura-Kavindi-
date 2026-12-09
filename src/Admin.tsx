import { useEffect, useState } from "react";
import {
  BRIDE_NAME,
  GROOM_NAME,
  PREFIXES,
  type PrefixCode,
  buildInviteLink,
  buildInviteMessage,
  cleanName,
  formatDisplayName,
  formatGreeting,
} from "./guest";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for browsers or non-HTTPS pages without the Clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

export default function Admin() {
  const [prefix, setPrefix] = useState<PrefixCode>("mr");
  const [name, setName] = useState("");
  const [result, setResult] = useState<{ link: string; message: string; greeting: string } | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.title = `Invitation Links · ${GROOM_NAME} & ${BRIDE_NAME}`;
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  // Editing the inputs makes an earlier link stale, so it is cleared.
  const updatePrefix = (value: PrefixCode) => { setPrefix(value); setResult(null); };
  const updateName = (value: string) => { setName(value); setResult(null); };

  const generate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanName(name)) return;
    const displayName = formatDisplayName(prefix, name);
    const link = buildInviteLink(window.location.origin, prefix, name);
    setResult({ link, greeting: formatGreeting(displayName), message: buildInviteMessage(displayName, link) });
  };

  const copy = async (text: string, note: string) => {
    await copyText(text);
    setToast(note);
  };

  const buttonBase =
    "rounded-full px-5 py-3 text-[11px] font-bold uppercase tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="h-[100dvh] overflow-y-auto bg-theme-50 font-montserrat text-stone-800">
      <div className="mx-auto max-w-xl px-5 py-12">
        <header className="mb-8 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-theme-500">Admin</p>
          <h1 className="mt-2 font-playball text-4xl text-theme-900">
            {GROOM_NAME} & {BRIDE_NAME}
          </h1>
          <p className="mt-1 text-sm text-stone-500">Invitation link generator</p>
        </header>

        <form onSubmit={generate} className="space-y-5 rounded-2xl border border-theme-100 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <label htmlFor="prefix" className="text-xs font-semibold text-stone-600">Select Prefix</label>
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => updatePrefix(e.target.value as PrefixCode)}
              className="w-full rounded-lg border border-theme-200 bg-white px-3 py-2.5 focus:border-theme-500 focus:outline-none"
            >
              {PREFIXES.map((p) => (
                <option key={p.code} value={p.code}>{p.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="guest" className="text-xs font-semibold text-stone-600">Guest Name</label>
            <input
              id="guest"
              type="text"
              required
              value={name}
              onChange={(e) => updateName(e.target.value)}
              placeholder="e.g. Sanjaya"
              className="w-full rounded-lg border border-theme-200 px-3 py-2.5 focus:border-theme-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={!cleanName(name)} className={`${buttonBase} bg-theme-800 text-white hover:bg-theme-900`}>
              Generate Link
            </button>
            <button
              type="button"
              disabled={!result}
              onClick={() => result && copy(result.link, "Link copied!")}
              className={`${buttonBase} border border-theme-300 text-theme-800 hover:bg-theme-50`}
            >
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!result}
              onClick={() => result && copy(result.message, "Message copied!")}
              className={`${buttonBase} border border-theme-300 text-theme-800 hover:bg-theme-50`}
            >
              Copy Full Message
            </button>
          </div>
        </form>

        {result && (
          <section className="mt-6 space-y-4 rounded-2xl border border-theme-100 bg-white p-6 shadow-sm">
            <div>
              <p className="text-xs font-semibold text-stone-600">Greeting</p>
              <p className="mt-1 text-lg text-theme-900">{result.greeting}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-600">Link</p>
              <a href={result.link} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-theme-700 underline">
                {result.link}
              </a>
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-600">Full message</p>
              <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-theme-50 p-4 font-montserrat text-sm leading-relaxed text-stone-700">
                {result.message}
              </pre>
            </div>
          </section>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm text-white shadow-lg transition-opacity ${toast ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        {toast}
      </div>
    </div>
  );
}
