import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function RotaProtegida({ children, funcoesPermitidas }) {
  const { session, perfil, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-paper">
        <p className="label-eyebrow">Carregando…</p>
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />

  if (funcoesPermitidas && perfil && !funcoesPermitidas.includes(perfil.funcao)) {
    return <Navigate to="/" replace />
  }

  return children
}
