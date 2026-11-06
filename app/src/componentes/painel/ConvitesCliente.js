import { dataCompleta, euros } from '@/lib/pagamentos/pagamentos';

/**
 * No painel, em cada cliente: de onde veio o pedido, quem o convidou, quem ele convidou e o desconto dos convites
 * na próxima anuidade. origem: o nome da origem (lib/numeros/campanhas.js); resumo: convitesDoCliente (lib/publico/convites.js).
 */
export default function ConvitesCliente({ origem, resumo }) {
  return (
    <section className="grupo" aria-labelledby="t-convites">
      <h2 id="t-convites">Origem e convites</h2>
      <p className="campo__ajuda">
        O pedido chegou por: <strong>{origem}</strong>.
        {resumo.convidadoPor && (
          <>
            {' '}
            Veio pelo convite de <a href={`/painel/${resumo.convidadoPor.id}`}>{resumo.convidadoPor.nome}</a>.
          </>
        )}
      </p>
      {resumo.convidados.length > 0 ? (
        <ul className="lista-pagamentos">
          {resumo.convidados.map((convidado) => (
            <li key={convidado.id}>
              <span>
                <strong>
                  <a href={`/painel/${convidado.id}`}>{convidado.nome}</a>
                </strong>
                <span>{convidado.entradaEm ? `Pagou a entrada a ${dataCompleta(convidado.entradaEm)}` : 'Ainda não pagou a entrada'}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="campo__ajuda">Ainda ninguém fez um pedido pelo link de convite deste cliente.</p>
      )}
      {resumo.descontoCentimos > 0 && (
        <p className="nota-app">Desconto dos convites na próxima anuidade: {euros(resumo.descontoCentimos)}. O valor sugerido nos pagamentos já o desconta.</p>
      )}
    </section>
  );
}
