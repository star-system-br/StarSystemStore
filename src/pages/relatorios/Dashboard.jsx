import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

export default function Dashboard() {
  const { perfil } = useAuth()
  const [vendas, setVendas] = useState([])

  useEffect(() => {
    async function carregar() {
      const inicioHoje = new Date()
      inicioHoje.setHours(0, 0, 0, 0)

      let query = supabase
        .from('vendas')
        .select('*, lojas(nome)')
        .eq('status', 'concluida')
        .order('criada_em', { ascending: false })

      if (perfil.loja_id) query = query.eq('loja_id', perfil.loja_id)

      const { data } = await query
      setVendas(data ?? [])
    }
    if (perfil) carregar()
  }, [perfil])

  const hoje = vendas.filter((v) => new Date(v.criada_em).toDateString() === new Date().toDateString())
  const totalHoje = hoje.reduce((s, v) => s + v.total, 0)
  const totalGeral = vendas.reduce((s, v) => s + v.total, 0)
  const porFormaPagamento = vendas.reduce((acc, v) => {
    acc[v.forma_pagamento] = (acc[v.forma_pagamento] ?? 0) + v.total
    return acc
  }, {})

  return (
    <div className="p-8 max-w-5xl">
      <p className="label-eyebrow mb-1">Relatórios</p>
      <h1 className="font-display font-bold text-2xl mb-6">Painel de vendas</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5">
          <p className="label-eyebrow mb-2">Vendas hoje</p>
          <p className="font-display font-bold text-3xl tabular-nums">{hoje.length}</p>
        </div>
        <div className="card p-5">
          <p className="label-eyebrow mb-2">Faturado hoje</p>
          <p className="font-display font-bold text-3xl tabular-nums">R$ {totalHoje.toFixed(2)}</p>
        </div>
        <div className="card p-5">
          <p className="label-eyebrow mb-2">Faturado (total)</p>
          <p className="font-display font-bold text-3xl tabular-nums">R$ {totalGeral.toFixed(2)}</p>
        </div>
      </div>

      <div className="card p-5 mb-8">
        <p className="label-eyebrow mb-3">Por forma de pagamento</p>
        <div className="space-y-2">
          {Object.entries(porFormaPagamento).map(([forma, valor]) => (
            <div key={forma} className="flex items-center gap-3">
              <span className="w-24 text-sm capitalize text-muted">{forma}</span>
              <div className="flex-1 h-2 bg-line rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full"
                  style={{ width: `${(valor / totalGeral) * 100}%` }}
                />
              </div>
              <span className="font-mono text-sm w-24 text-right tabular-nums">R$ {valor.toFixed(2)}</span>
            </div>
          ))}
          {vendas.length === 0 && <p className="text-muted text-sm">Sem vendas registradas ainda.</p>}
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="px-4 py-3 label-eyebrow">Cupom</th>
              <th className="px-4 py-3 label-eyebrow">Data</th>
              <th className="px-4 py-3 label-eyebrow">Pagamento</th>
              <th className="px-4 py-3 label-eyebrow text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {vendas.slice(0, 20).map((v) => (
              <tr key={v.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-mono">#{v.numero_cupom}</td>
                <td className="px-4 py-3 text-muted">{new Date(v.criada_em).toLocaleString('pt-BR')}</td>
                <td className="px-4 py-3 capitalize">{v.forma_pagamento}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">R$ {v.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
