export function ManifestoSection() {
  return (
    <section className="snc-manifesto">
      <div className="snc-manifesto-in">
        <div className="kicker">§ 03 · Declaração institucional</div>
        <blockquote>
          Onde há <span className="grn">decisão automatizada</span>, há responsabilidade regulatória.
          <span className="it"> Onde há responsabilidade,</span> precisa haver prova.
          O SNC existe para que toda decisão automatizada
          <span className="it"> tenha nome, fonte e rastreabilidade.</span>
        </blockquote>
        <div className="sig">
          <div className="a">
            <strong>Denison Zimmer da Luz</strong>
            Conselho Consultivo · Consolle Data Intelligence
          </div>
          <div className="seal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/snc-shield.png" alt="Selo SNC" />
          </div>
        </div>
      </div>
    </section>
  );
}
