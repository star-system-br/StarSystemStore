import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

export default function Lojas() {
  const { perfil } = useAuth()
  const [empresas, setEmpresas] = useState([])
  const [lojas, setLojas] = useState([])
  const [novo, setNovo] = useState({ empresa_id: '', nome: '', endereco: '', cor_marca: '#4F46E5' })
  const [carregando, setCarregando] = useState(false)

  const ehAdminGeral = perfil?.funcao === 'admin_geral'

  async function carregar() {
    if (ehAdminGeral) {
      const { data } = await supabase.from('empresas').select('id, nome')
      setEmpresas(data ?? [])
    }
    let query = supabase.from('lojas').select('*, empresas(nome)').order('criada_em', { ascending: false })
    if (!ehAdminGeral) query = query.eq('empresa_id', perfil.empresa_id)
    const { data } = await query
    setLojas(data ?? [])
  }

  useEffect(() => { if (perfil) carregar() }, [perfil])

  const criar = async (e) => {
    e.preventDefault()
    setCarregando(true)
    await supabase.from('lojas').insert({
      empresa_id: ehAdminGeral ? novo.empresa_id : perfil.empresa_id,
      nome: novo.nome,
      endereco: novo.endereco || null,
      cor_marca: novo.cor_marca,
    })
    setNovo({ empresa_id: '', nome: '', endereco: '', cor_marca: '#4F46E5' })
    setCarregando(false)
    carregar()
  }

  return (
    <div className="p-8 max-w-3xl">
      <p className="label-eyebrow mb-1">Administração</p>
      <h1 className="font-display font-bold text-2xl mb-6">Lojas</h1>

      <form onSubmit={criar} className="card p-5 grid grid-cols-2 gap-3 mb-8">
        {ehAdminGeral && (
          <select
            required
            value={novo.empresa_id}
            onChange={(e) => setNovo({ ...novo, empresa_id: e.target.value })}
            className="input-field col-span-2"
          >
            <option value="">Selecione a empresa…</option>
            {empresas.map((emp) => <option key={emp.id} value={emp.id}>{emp.nome}</option>)}
          </select>
        )}
        <input required placeholder="Nome da loja" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} className="input-field" />
        <input placeholder="Endereço" value={novo.endereco} onChange={(e) => setNovo({ ...novo, endereco: e.target.value })} className="input-field" />
        <label className="flex items-center gap-2 col-span-2">
          <span className="label-eyebrow">Cor de marca</span>
          <input type="color" value={novo.cor_marca} onChange={(e) => setNovo({ ...novo, cor_marca: e.target.value })} className="w-10 h-8 rounded border border-line" />
        </label>
        <button type="submit" disabled={carregando} className="btn-primary col-span-2">
          {carregando ? 'Salvando…' : 'Cadastrar loja'}
        </button>
      </form>

      <div className="space-y-2">
        {lojas.map((loja) => (
          <div key={loja.id} className="card p-4 flex items-center gap-3">
            <span className="w-4 h-4 rounded-full shrink-0" style={{ background: loja.cor_marca }} />
            <div className="flex-1">
              <p className="font-medium">{loja.nome}</p>
              <p className="text-xs text-muted">{loja.empresas?.nome} · {loja.endereco ?? 'sem endereço'}</p>
            </div>
          </div>
        ))}
        {lojas.length === 0 && <p className="text-muted text-sm">Nenhuma loja cadastrada ainda.</p>}
      </div>
    </div>
  )
}
