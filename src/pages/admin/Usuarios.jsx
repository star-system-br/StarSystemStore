import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'

const FUNCOES = [
  { valor: 'admin_empresa', label: 'Admin da empresa' },
  { valor: 'gerente', label: 'Gerente' },
  { valor: 'caixa', label: 'Caixa / Operador' },
]

export default function Usuarios() {
  const { perfil } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [lojas, setLojas] = useState([])
  const [novo, setNovo] = useState({ nome: '', email: '', senha: '', funcao: 'caixa', loja_id: '' })
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState(null)

  async function carregar() {
    const { data: perfis } = await supabase
      .from('perfis')
      .select('*, lojas(nome)')
      .eq('empresa_id', perfil.empresa_id)
    setUsuarios(perfis ?? [])

    const { data: lojasData } = await supabase.from('lojas').select('id, nome').eq('empresa_id', perfil.empresa_id)
    setLojas(lojasData ?? [])
  }

  useEffect(() => { if (perfil?.empresa_id) carregar() }, [perfil])

  const criar = async (e) => {
    e.preventDefault()
    setErro(null)
    setCarregando(true)

    const { data: sessao } = await supabase.auth.getSession()
    const { error } = await supabase.functions.invoke('criar-usuario', {
      headers: { Authorization: `Bearer ${sessao.session.access_token}` },
      body: {
        nome: novo.nome,
        email: novo.email,
        senha: novo.senha,
        funcao: novo.funcao,
        empresa_id: perfil.empresa_id,
        loja_id: novo.loja_id || null,
      },
    })

    if (error) setErro('Não foi possível criar o usuário. Verifique a Edge Function "criar-usuario".')
    else {
      setNovo({ nome: '', email: '', senha: '', funcao: 'caixa', loja_id: '' })
      carregar()
    }
    setCarregando(false)
  }

  return (
    <div className="p-8 max-w-3xl">
      <p className="label-eyebrow mb-1">Administração</p>
      <h1 className="font-display font-bold text-2xl mb-6">Usuários</h1>

      <form onSubmit={criar} className="card p-5 grid grid-cols-2 gap-3 mb-8">
        <input required placeholder="Nome" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} className="input-field" />
        <input required type="email" placeholder="E-mail" value={novo.email} onChange={(e) => setNovo({ ...novo, email: e.target.value })} className="input-field" />
        <input required type="password" placeholder="Senha provisória" value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} className="input-field" />
        <select value={novo.funcao} onChange={(e) => setNovo({ ...novo, funcao: e.target.value })} className="input-field">
          {FUNCOES.map((f) => <option key={f.valor} value={f.valor}>{f.label}</option>)}
        </select>
        <select value={novo.loja_id} onChange={(e) => setNovo({ ...novo, loja_id: e.target.value })} className="input-field col-span-2">
          <option value="">Sem loja específica</option>
          {lojas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
        </select>
        {erro && <p className="text-sm text-bad col-span-2">{erro}</p>}
        <button type="submit" disabled={carregando} className="btn-primary col-span-2">
          {carregando ? 'Criando…' : 'Criar usuário'}
        </button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="px-4 py-3 label-eyebrow">Nome</th>
              <th className="px-4 py-3 label-eyebrow">Função</th>
              <th className="px-4 py-3 label-eyebrow">Loja</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{u.nome}</td>
                <td className="px-4 py-3 capitalize text-muted">{u.funcao?.replace('_', ' ')}</td>
                <td className="px-4 py-3 text-muted">{u.lojas?.nome ?? '—'}</td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-muted">Nenhum usuário cadastrado ainda.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
