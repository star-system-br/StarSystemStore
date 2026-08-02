import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { session, entrar } = useAuth()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(false)

  if (session) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro(null)
    setCarregando(true)
    const { error } = await entrar(email, senha)
    setCarregando(false)
    if (error) setErro('E-mail ou senha incorretos.')
  }

  return (
    <div className="min-h-screen grid place-items-center bg-ink px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg bg-accent grid place-items-center font-display font-bold text-accent-ink">
              $
            </div>
            <span className="font-display font-bold text-xl text-white">PDV</span>
          </div>
          <div className="h-px bg-perforation opacity-40 w-24 mx-auto" />
        </div>

        <form onSubmit={handleSubmit} className="card bg-surface p-6 space-y-4">
          <div>
            <label className="label-eyebrow block mb-1.5">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="voce@suaempresa.com"
            />
          </div>
          <div>
            <label className="label-eyebrow block mb-1.5">Senha</label>
            <input
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="input-field"
              placeholder="••••••••"
            />
          </div>

          {erro && <p className="text-sm text-bad">{erro}</p>}

          <button type="submit" disabled={carregando} className="btn-primary w-full">
            {carregando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="text-center text-white/30 text-xs mt-6 font-mono">
          acesso restrito · cada usuário tem função e loja definidas pelo admin
        </p>
      </div>
    </div>
  )
}
