export default function Cupom({ dados, onNovaVenda }) {
  const { venda, itens, loja, forma, parcelas } = dados

  return (
    <div className="min-h-screen grid place-items-center bg-ink py-10 px-4">
      <div className="w-full max-w-sm">
        <div className="card bg-surface p-6 font-mono text-sm">
          <div className="text-center mb-4">
            <p className="font-display font-bold text-base">{loja?.nome}</p>
            <p className="text-muted text-xs mt-1">{loja?.endereco}</p>
          </div>

          <div className="h-px bg-perforation mb-4" />

          <div className="flex justify-between text-xs text-muted mb-3">
            <span>Cupom Nº {venda.numero_cupom}</span>
            <span>{new Date(venda.criada_em).toLocaleString('pt-BR')}</span>
          </div>

          <div className="space-y-1.5 mb-4">
            {itens.map((item, i) => (
              <div key={i} className="flex justify-between gap-2">
                <span className="truncate">{item.quantidade}x {item.nome_produto}</span>
                <span className="shrink-0 tabular-nums">R$ {item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-perforation mb-4" />

          <div className="flex justify-between font-display font-bold text-base mb-1">
            <span>TOTAL</span>
            <span className="tabular-nums">R$ {venda.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-muted">
            <span>Pagamento</span>
            <span className="capitalize">
              {forma}{forma === 'parcelado' ? ` em ${parcelas}x` : ''}
            </span>
          </div>

          <div className="h-px bg-perforation my-4" />
          <p className="text-center text-xs text-muted">obrigado pela preferência</p>
        </div>

        <button onClick={onNovaVenda} className="btn-primary w-full mt-4">
          Nova venda
        </button>
      </div>
    </div>
  )
}
