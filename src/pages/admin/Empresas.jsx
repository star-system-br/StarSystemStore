import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

export default function Empresas() {
  const [empresas, setEmpresas] = useState([])
  const [novo, setNovo] = useState({ nome: '', cnpj: '' })
  const [carregando, setCarregando] = useState(false)

  async function carregar() {
    const { data } = await supabase.from('empresas').select('*').order('criada_em', { ascending: false })
    setEmpresas(data ?? [])
  }

  useEffect(() => { carregar() }, [])

  const criar = async (e) => {
    e.preventDefault()
    setCarregando(true)
    await supabase.from('empresas').insert({ nome: novo.nome, cnpj: novo.cnpj || null })
    setNovo({ nome: '', cnpj: '' })
    setCarregando(false)
    carregar()
  }

  return (
    <div className="p-8 max-w-3xl">
      <p className="label-eyebrow mb-1">Administração geral</p>
      <h1 className="font-display font-bold text-2xl mb-6">Empresas</h1>

      <form onSubmit={criar} className="card p-5 grid grid-cols-3 gap-3 mb-8">
        <input required placeholder="Nome da empresa" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} className="input-field col-span-2" />
        <input placeholder="CNPJ (opcional)" value={novo.cnpj} onChange={(e) => setNovo({ ...novo, cnpj: e.target.value })} className="input-field" />
        <button type="submit" disabled={carregando} className="btn-primary col-span-3">
          {carregando ? 'Salvando…' : 'Cadastrar empresa'}
        </button>
      </form>

      <div className="space-y-2">
        {empresas.map((emp) => (
          <div key={emp.id} className="card p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">{emp.nome}</p>
              <p className="text-xs text-muted font-mono">{emp.cnpj ?? 'CNPJ não informado'}</p>
            </div>
            <span className="label-eyebrow">{new Date(emp.criada_em).toLocaleDateString('pt-BR')}</span>
          </div>
        ))}
        {empresas.length === 0 && <p className="text-muted text-sm">Nenhuma empresa cadastrada ainda.</p>}
      </div>
    </div>
  )
}
