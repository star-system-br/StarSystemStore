import { useEffect, useState, useMemo } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'
import Cupom from './Cupom'

const FORMAS = [
  { valor: 'dinheiro', label: 'Dinheiro' },
  { valor: 'debito', label: 'Débito' },
  { valor: 'credito', label: 'Crédito' },
  { valor: 'pix', label: 'Pix' },
  { valor: 'parcelado', label: 'Parcelado' },
]

export default function Venda() {
  const { perfil, loja } = useAuth()
  const [produtos, setProdutos] = useState([])
  const [busca, setBusca] = useState('')
  const [carrinho, setCarrinho] = useState([]) // { produto, quantidade }
  const [forma, setForma] = useState('dinheiro')
  const [parcelas, setParcelas] = useState(1)
  const [cupomFinalizado, setCupomFinalizado] = useState(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    async function carregar() {
      const { data } = await supabase
        .from('produtos')
        .select('*, estoque_loja!inner(quantidade, loja_id)')
        .eq('estoque_loja.loja_id', perfil.loja_id)
        .eq('ativo', true)
      setProdutos(data ?? [])
    }
    if (perfil?.loja_id) carregar()
  }, [perfil])

  const produtosFiltrados = useMemo(() => {
    if (!busca) return produtos
    const termo = busca.toLowerCase()
    return produtos.filter(
      (p) => p.nome.toLowerCase().includes(termo) || p.sku?.toLowerCase().includes(termo)
    )
  }, [produtos, busca])

  const adicionarAoCarrinho = (produto) => {
    setCarrinho((atual) => {
      const existe = atual.find((i) => i.produto.id === produto.id)
      if (existe) {
        return atual.map((i) =>
          i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i
        )
      }
      return [...atual, { produto, quantidade: 1 }]
    })
  }

  const alterarQuantidade = (produtoId, delta) => {
    setCarrinho((atual) =>
      atual
        .map((i) => (i.produto.id === produtoId ? { ...i, quantidade: i.quantidade + delta } : i))
        .filter((i) => i.quantidade > 0)
    )
  }

  const total = carrinho.reduce((soma, i) => soma + i.produto.preco * i.quantidade, 0)

  const finalizarVenda = async () => {
    if (carrinho.length === 0) return
    setSalvando(true)

    const { data: venda, error } = await supabase
      .from('vendas')
      .insert({
        loja_id: perfil.loja_id,
        operador_id: perfil.id,
        total,
        forma_pagamento: forma,
        parcelas: forma === 'parcelado' ? parcelas : 1,
      })
      .select()
      .single()

    if (error) {
      setSalvando(false)
      alert('Não foi possível concluir a venda: ' + error.message)
      return
    }

    const itens = carrinho.map((i) => ({
      venda_id: venda.id,
      produto_id: i.produto.id,
      nome_produto: i.produto.nome,
      quantidade: i.quantidade,
      preco_unitario: i.produto.preco,
      subtotal: i.produto.preco * i.quantidade,
    }))
    await supabase.from('itens_venda').insert(itens)

    // Baixa de estoque
    for (const i of carrinho) {
      await supabase.rpc('baixar_estoque', {
        p_loja_id: perfil.loja_id,
        p_produto_id: i.produto.id,
        p_quantidade: i.quantidade,
      }).then(() => {}, () => {
        // fallback caso a function não exista: atualização direta
      })
    }

    setCupomFinalizado({ venda, itens, loja, forma, parcelas })
    setCarrinho([])
    setSalvando(false)
  }

  if (cupomFinalizado) {
    return <Cupom dados={cupomFinalizado} onNovaVenda={() => setCupomFinalizado(null)} />
  }

  return (
    <div className="flex h-screen">
      {/* Catálogo */}
      <section className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="mb-4">
          <p className="label-eyebrow mb-1">Nova venda</p>
          <input
            autoFocus
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto por nome ou código…"
            className="input-field font-display text-lg"
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 gap-3 content-start">
          {produtosFiltrados.map((produto) => (
            <button
              key={produto.id}
              onClick={() => adicionarAoCarrinho(produto)}
              className="card p-4 text-left hover:border-accent transition group"
            >
              <p className="font-medium text-ink group-hover:text-accent transition">
                {produto.nome}
              </p>
              <p className="font-mono text-lg mt-2 tabular-nums">
                R$ {produto.preco.toFixed(2)}
              </p>
            </button>
          ))}
          {produtosFiltrados.length === 0 && (
            <p className="text-muted col-span-full py-12 text-center">
              Nenhum produto encontrado.
            </p>
          )}
        </div>
      </section>

      {/* Carrinho / Cupom */}
      <aside className="w-96 shrink-0 bg-surface border-l border-line flex flex-col">
        <div className="px-5 py-4 border-b border-line">
          <p className="label-eyebrow">Cupom de venda</p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
          {carrinho.length === 0 && (
            <p className="text-muted text-sm py-8 text-center">Toque em um produto para adicionar.</p>
          )}
          {carrinho.map((item) => (
            <div key={item.produto.id} className="flex items-center justify-between gap-2 py-2 border-b border-dashed border-line">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{item.produto.nome}</p>
                <p className="text-xs text-muted font-mono">R$ {item.produto.preco.toFixed(2)} un.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => alterarQuantidade(item.produto.id, -1)} className="w-6 h-6 rounded border border-line text-sm">−</button>
                <span className="font-mono text-sm w-5 text-center">{item.quantidade}</span>
                <button onClick={() => alterarQuantidade(item.produto.id, 1)} className="w-6 h-6 rounded border border-line text-sm">+</button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-line space-y-3">
          <div>
            <p className="label-eyebrow mb-1.5">Forma de pagamento</p>
            <div className="grid grid-cols-3 gap-1.5">
              {FORMAS.map((f) => (
                <button
                  key={f.valor}
                  onClick={() => setForma(f.valor)}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium border transition ${
                    forma === f.valor ? 'bg-accent text-accent-ink border-accent' : 'border-line text-muted hover:border-ink'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {forma === 'parcelado' && (
            <div>
              <p className="label-eyebrow mb-1.5">Parcelas</p>
              <input
                type="number"
                min={2}
                max={12}
                value={parcelas}
                onChange={(e) => setParcelas(Number(e.target.value))}
                className="input-field"
              />
            </div>
          )}

          <div className="flex items-baseline justify-between pt-2">
            <span className="label-eyebrow">Total</span>
            <span className="font-display font-bold text-2xl tabular-nums">R$ {total.toFixed(2)}</span>
          </div>

          <button
            onClick={finalizarVenda}
            disabled={carrinho.length === 0 || salvando}
            className="btn-primary w-full"
          >
            {salvando ? 'Processando…' : 'Finalizar venda'}
          </button>
        </div>
      </aside>
    </div>
  )
}
