import { formatUSD, type Quote } from "@/lib/dock/pricing";

/** Itemised estimate. Pure presentation of a Quote; also used on the quote page. */
export function EstimateTable({ quote, compact = false }: { quote: Quote; compact?: boolean }) {
  return (
    <div>
      <table className="table-sb" aria-label="Itemized estimate">
        <thead>
          <tr>
            <th scope="col">Item</th>
            {!compact && <th scope="col" className="num">Unit</th>}
            <th scope="col" className="num">Qty</th>
            <th scope="col" className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {quote.lines.map((l) => (
            <tr key={l.key}>
              <td>
                <div className="font-medium">{l.name}</div>
                {l.note && <div className="text-xs text-muted">{l.note}</div>}
                {l.pending && <div className="text-xs text-warn">{l.pending}</div>}
              </td>
              {!compact && <td className="num">{l.unitPrice === null ? "—" : `${formatUSD(l.unitPrice, { cents: true })}${l.unit === "ft" ? "/ft" : ""}`}</td>}
              <td className="num">{l.qty}</td>
              <td className="num font-semibold">{l.total === null ? "On request" : formatUSD(l.total, { cents: true })}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={compact ? 2 : 3} className="font-semibold">
              Estimated product subtotal{quote.pendingCount ? " (priced items only)" : ""}
            </td>
            <td className="num text-lg font-bold" data-testid="subtotal">
              {formatUSD(quote.subtotal, { cents: true })}
            </td>
          </tr>
        </tfoot>
      </table>
      {quote.pendingCount > 0 && (
        <p className="mt-2 text-sm text-warn">
          {quote.pendingCount} item{quote.pendingCount > 1 ? "s need" : " needs"} pricing confirmed by Soderbloom&rsquo;s, so the subtotal above is incomplete.
        </p>
      )}
      <p className="mt-2 text-xs text-muted">
        Price list: Soderbloom&rsquo;s {quote.priceBookVersion} published prices (captured {quote.priceBookCapturedOn}). {quote.disclaimer}
      </p>
    </div>
  );
}
