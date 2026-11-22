"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Link2, Pencil } from "lucide-react";
import { decodeConfig } from "@/lib/dock/serialize";

export function QuoteActions({ code }: { code: string }) {
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/dock-configurator?c=${code}`} className="btn btn-secondary btn-sm" data-testid="edit-config"><Pencil size={15} /> Edit configuration</Link>
        <button
          className="btn btn-secondary btn-sm"
          disabled={busy}
          data-testid="quote-pdf"
          onClick={async () => {
            const r = decodeConfig(code);
            if (!r.ok) return setMsg({ kind: "err", text: r.error });
            setBusy(true);
            try {
              const { downloadQuotePdf } = await import("@/lib/pdf");
              const f = await downloadQuotePdf({ config: r.config, origin: window.location.origin });
              setMsg({ kind: "ok", text: `Downloaded ${f}.` });
            } catch {
              setMsg({ kind: "err", text: "The PDF couldn't be generated in this browser." });
            } finally {
              setBusy(false);
            }
          }}
        >
          <Download size={15} /> {busy ? "Preparing…" : "Download PDF preview"}
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={async () => {
            const url = `${window.location.origin}/dock-configurator?c=${code}`;
            try {
              await navigator.clipboard.writeText(url);
              setMsg({ kind: "ok", text: "Share link copied." });
            } catch {
              window.prompt("Copy this share link:", url);
            }
          }}
        >
          <Link2 size={15} /> Copy share link
        </button>
      </div>
      {msg && <p role="status" className={`mt-2 text-sm ${msg.kind === "ok" ? "text-ok" : "text-danger"}`}>{msg.text}</p>}
    </div>
  );
}
