import { SERIES } from "@/data/catalog";
import { COMPANY } from "@/data/company";
import { describeLayout, resolveLayout } from "@/lib/dock/layout";
import { formatUSD, priceConfig } from "@/lib/dock/pricing";
import { configReference, encodeConfig } from "@/lib/dock/serialize";
import type { DockConfig } from "@/lib/dock/types";

const hexRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

export interface PdfOptions {
  config: DockConfig;
  /** absolute origin used for the share link printed on the PDF */
  origin?: string;
  customer?: { name?: string; email?: string; phone?: string; zip?: string; notes?: string };
}

/** Builds a branded quote-preview PDF with a vector plan view and the itemised estimate. jsPDF is loaded on demand. */
export async function buildQuotePdf({ config, origin, customer }: PdfOptions): Promise<{ blob: Blob; filename: string; reference: string }> {
  const { jsPDF } = await import("jspdf");
  const quote = priceConfig(config);
  const layout = resolveLayout(config);
  const reference = configReference(config);
  const series = SERIES[config.series];
  const color = series.deckColors.find((c) => c.id === config.color) ?? series.deckColors[0]!;
  const doc = new jsPDF({ unit: "mm", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const M = 16;

  // Header band
  doc.setFillColor(3, 127, 187);
  doc.rect(0, 0, W, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Aluma-Lite dock estimate", M, 15);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Concept quote preview - independent demonstration, not an official Soderbloom's quote", M, 22);
  doc.setFontSize(9);
  doc.text(`Reference ${reference}`, W - M, 15, { align: "right" });
  doc.text(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), W - M, 21, { align: "right" });

  doc.setTextColor(29, 35, 39);
  let y = 40;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`${series.name} - ${color.label}`, M, y);
  const dims = describeLayout(layout);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${config.length} ft straight kit. Overall footprint about ${Math.round(dims.totalLengthFt)} ft x ${Math.round(dims.widthFt)} ft (ramps excluded).`, M, y + 6);

  // Plan view (vector)
  const boxX = M;
  const boxY = y + 11;
  const boxW = W - 2 * M;
  const boxH = 62;
  doc.setFillColor(207, 228, 236);
  doc.setDrawColor(200, 205, 210);
  doc.rect(boxX, boxY, boxW, boxH, "FD");
  const b = layout.bounds;
  const pad = 4;
  const spanX = b.x1 - b.x0 + pad * 2;
  const spanZ = b.z1 - b.z0 + pad * 2;
  const k = Math.min(boxW / spanX, boxH / spanZ);
  const ox = boxX + (boxW - spanX * k) / 2 + pad * k - b.x0 * k;
  const oy = boxY + (boxH - spanZ * k) / 2 + pad * k - b.z0 * k;
  const X = (x: number) => ox + x * k;
  const Z = (z: number) => oy + z * k;
  // shore
  doc.setFillColor(216, 204, 167);
  doc.rect(boxX, boxY, Math.max(0, X(0) - boxX), boxH, "F");
  doc.setDrawColor(59, 72, 82);
  doc.setLineWidth(0.25);
  const [r, g, bl] = hexRgb(color.hex);
  for (const p of layout.parts) {
    const pts = p.poly;
    const first = pts[0]!;
    const rel = pts.slice(1).map((q, i) => [(q[0] - pts[i]![0]) * k, (q[1] - pts[i]![1]) * k] as [number, number]);
    if (p.kind === "ramp") doc.setFillColor(168, 173, 176);
    else doc.setFillColor(r, g, bl);
    doc.lines(rel, X(first[0]), Z(first[1]), [1, 1], "FD", true);
    if (p.kind !== "wedge") {
      doc.setFontSize(8);
      doc.setTextColor(16, 30, 37);
      doc.text(p.kind === "sundeck" ? "8x8" : `${p.len}'`, X(p.origin[0] + (p.dir[0] * p.len) / 2), Z(p.origin[1] + (p.dir[1] * p.len) / 2) + 1, { align: "center" });
    }
  }
  for (const a of layout.accessories) {
    doc.setFillColor(a.inside ? 143 : 232, a.inside ? 149 : 237, a.inside ? 154 : 240);
    doc.rect(X(a.bbox.x0), Z(a.bbox.z0), (a.bbox.x1 - a.bbox.x0) * k, (a.bbox.z1 - a.bbox.z0) * k, "FD");
  }
  doc.setTextColor(91, 83, 56);
  doc.setFontSize(7);
  doc.text("SHORE", boxX + 2, boxY + 4);
  doc.setTextColor(29, 35, 39);

  // Line items
  y = boxY + boxH + 10;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setFillColor(239, 235, 225);
  doc.rect(M, y - 4.5, W - 2 * M, 7, "F");
  doc.text("Item", M + 2, y);
  doc.text("Qty", W - M - 62, y, { align: "right" });
  doc.text("Unit price", W - M - 32, y, { align: "right" });
  doc.text("Total", W - M - 2, y, { align: "right" });
  doc.setFont("helvetica", "normal");
  y += 7;
  for (const l of quote.lines) {
    if (y > 245) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(9.5);
    const name = doc.splitTextToSize(l.name, W - 2 * M - 80) as string[];
    doc.text(name, M + 2, y);
    doc.text(String(l.qty), W - M - 62, y, { align: "right" });
    doc.text(l.unitPrice === null ? "-" : formatUSD(l.unitPrice, { cents: true }) + (l.unit === "ft" ? "/ft" : ""), W - M - 32, y, { align: "right" });
    doc.text(l.total === null ? "On request" : formatUSD(l.total, { cents: true }), W - M - 2, y, { align: "right" });
    let h = 5 * name.length;
    if (l.note || l.pending) {
      doc.setFontSize(7.5);
      doc.setTextColor(93, 103, 109);
      doc.text(l.pending ?? l.note ?? "", M + 2, y + h - 0.5);
      doc.setTextColor(29, 35, 39);
      h += 3.5;
    }
    doc.setDrawColor(221, 214, 198);
    doc.line(M, y + h - 1.5, W - M, y + h - 1.5);
    y += h + 2.5;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Estimated product subtotal${quote.pendingCount ? " (priced items only)" : ""}`, M + 2, y + 2);
  doc.text(formatUSD(quote.subtotal, { cents: true }), W - M - 2, y + 2, { align: "right" });
  y += 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  if (quote.pendingCount) {
    doc.setTextColor(138, 90, 18);
    doc.text(`${quote.pendingCount} item(s) require pricing confirmed by Soderbloom's - total above is incomplete.`, M + 2, y);
    doc.setTextColor(29, 35, 39);
    y += 5;
  }
  const notes = doc.splitTextToSize(
    `Price list: Soderbloom's ${quote.priceBookVersion} published prices (captured ${quote.priceBookCapturedOn}). ${quote.disclaimer}`,
    W - 2 * M,
  ) as string[];
  doc.text(notes, M + 2, y);
  y += notes.length * 3.6 + 4;

  if (customer && (customer.name || customer.email)) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Prepared for", M + 2, y);
    doc.setFont("helvetica", "normal");
    doc.text([customer.name, customer.email, customer.phone, customer.zip && `ZIP ${customer.zip}`].filter(Boolean).join("  |  "), M + 2, y + 4.5);
    y += 11;
  }
  if (y > 250) {
    doc.addPage();
    y = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("To request a real quote", M + 2, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Soderbloom's Manufacturing - ${COMPANY.address.line1}, ${COMPANY.address.city}, ${COMPANY.address.state} ${COMPANY.address.zip}`, M + 2, y + 5);
  doc.text(`${COMPANY.phone}  |  ${COMPANY.email}`, M + 2, y + 9.5);
  if (origin) {
    doc.setTextColor(2, 105, 156);
    doc.text(`Reopen this design: ${origin}/dock-configurator?c=${encodeConfig(config)}`.slice(0, 150), M + 2, y + 14.5);
  }
  doc.setTextColor(93, 103, 109);
  doc.setFontSize(7);
  doc.text("Generated by an independent concept demo. The 3D layout is illustrative and not an engineering drawing.", M + 2, 272);

  return { blob: doc.output("blob"), filename: `Aluma-Lite-estimate-${reference}.pdf`, reference };
}

export async function downloadQuotePdf(opts: PdfOptions) {
  const { blob, filename } = await buildQuotePdf(opts);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return filename;
}
