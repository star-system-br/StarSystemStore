import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

export default function Produtos() {
  const { perfil } = useAuth()
  const [produtos, setProdutos] = useState([])
  const [novo, setNovo] = useState({ nome: '', sku: '', preco: '', categoria: '', quantidade: '' })
  const [carregando, setCarregando] = useState(false)

  async function carregar() {
    const { data } = await supabase
      .from('produtos')
      .select('*, estoque_loja(quantidade, estoque_minimo, loja_id)')
      .eq('empresa_id', perfil.empresa_id)
      .order('nome')
    setProdutos(data ?? [])
  }

  useEffect(() => {
    if (perfil?.empresa_id) carregar()
  }, [perfil])

  const criarProduto = async (e) => {
    e.preventDefault()
    setCarregando(true)
    const { data: produto, error } = await supabase
      .from('produtos')
      .insert({
        empresa_id: perfil.empresa_id,
        nome: novo.nome,
        sku: novo.sku || null,
        preco: Number(novo.preco),
        categoria: novo.categoria || null,
      })
      .select()
      .single()

    if (!error && perfil.loja_id) {
      await supabase.from('estoque_loja').insert({
        loja_id: perfil.loja_id,
        produto_id: produto.id,
        quantidade: Number(novo.quantidade) || 0,
      })
    }

    setNovo({ nome: '', sku: '', preco: '', categoria: '', quantidade: '' })
    setCarregando(false)
    carregar()
  }

  const estoqueDaLoja = (produto) =>
    produto.estoque_loja?.find((e) => e.loja_id === perfil.loja_id)?.quantidade ?? '—'

  return (
    <div className="p-8 max-w-4xl">
      <p className="label-eyebrow mb-1">Estoque</p>
      <h1 className="font-display font-bold text-2xl mb-6">Produtos</h1>

      <form onSubmit={criarProduto} className="card p-5 grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        <input required placeholder="Nome" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} className="input-field col-span-2" />
        <input placeholder="SKU/código" value={novo.sku} onChange={(e) => setNovo({ ...novo, sku: e.target.value })} className="input-field" />
        <input required type="number" step="0.01" placeholder="Preço" value={novo.preco} onChange={(e) => setNovo({ ...novo, preco: e.target.value })} className="input-field" />
        <input type="number" placeholder="Qtd. inicial" value={novo.quantidade} onChange={(e) => setNovo({ ...novo, quantidade: e.target.value })} className="input-field" />
        <button type="submit" disabled={carregando} className="btn-primary col-span-2 md:col-span-5">
          {carregando ? 'Salvando…' : 'Cadastrar produto'}
        </button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="px-4 py-3 label-eyebrow">Produto</th>
              <th className="px-4 py-3 label-eyebrow">Categoria</th>
              <th className="px-4 py-3 label-eyebrow text-right">Preço</th>
              <th className="px-4 py-3 label-eyebrow text-right">Estoque (sua loja)</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{p.nome}</td>
                <td className="px-4 py-3 text-muted">{p.categoria ?? '—'}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">R$ {p.preco.toFixed(2)}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{estoqueDaLoja(p)}</td>
              </tr>
            ))}
            {produtos.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted">Nenhum produto cadastrado ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
