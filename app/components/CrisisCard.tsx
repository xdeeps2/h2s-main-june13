import { HELPLINES } from "@/lib/safety";

function telHref(contact: string): string {
  return `tel:${contact.split(/[\s/]/)[0].replace(/[^+\d]/g, "")}`;
}

/** Calm, non-alarmist crisis support with tap-to-call Indian helplines. */
export function CrisisCard({ onClose }: { onClose?: () => void }) {
  return (
    <div className="crisis" role="alert">
      <span className="crisis-glow" aria-hidden="true" />
      <h3>That sounds really heavy 💛</h3>
      <p className="muted">
        You don&apos;t have to carry this alone, and your worth was never your rank. If it feels like too
        much, please reach out — talking to a real person helps more than you&apos;d think.
      </p>
      <div style={{ marginTop: 12 }}>
        {HELPLINES.map((h) => (
          <div className="helpline" key={h.name}>
            <div>
              <div className="helpline-name">{h.name}</div>
              <div className="helpline-note">{h.note}</div>
            </div>
            <a href={telHref(h.contact)}>{h.contact}</a>
          </div>
        ))}
      </div>
      <p className="muted" style={{ fontSize: "0.72rem", marginTop: 12 }}>
        Bol Yaar is a supportive companion, not a medical or emergency service.
      </p>
      {onClose ? (
        <button className="btn btn--ghost" style={{ marginTop: 10 }} onClick={onClose}>
          I&apos;m okay for now
        </button>
      ) : null}
    </div>
  );
}
