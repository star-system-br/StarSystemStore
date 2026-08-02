import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [loja, setLoja] = useState(null)
  const [loading, setLoading] = useState(true)

  const carregarPerfil = useCallback(async (userId) => {
    const { data: perfilData } = await supabase
      .from('perfis')
      .select('*')
      .eq('id', userId)
      .single()
    setPerfil(perfilData ?? null)

    if (perfilData?.loja_id) {
      const { data: lojaData } = await supabase
        .from('lojas')
        .select('*')
        .eq('id', perfilData.loja_id)
        .single()
      setLoja(lojaData ?? null)
      aplicarTemaLoja(lojaData)
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) carregarPerfil(session.user.id)
      else setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.user) carregarPerfil(session.user.id)
      else {
        setPerfil(null)
        setLoja(null)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [carregarPerfil])

  useEffect(() => {
    if (session?.user && perfil) setLoading(false)
    if (!session) setLoading(false)
  }, [session, perfil])

  const entrar = async (email, senha) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    return { error }
  }

  const sair = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ session, perfil, loja, loading, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

// Aplica a cor de marca da loja como CSS variables globais
function aplicarTemaLoja(loja) {
  if (!loja?.cor_marca) return
  const root = document.documentElement
  root.style.setProperty('--loja-accent', loja.cor_marca)
  root.style.setProperty('--loja-accent-ink', corDeContraste(loja.cor_marca))
}

function corDeContraste(hex) {
  const c = hex.replace('#', '')
  const r = parseInt(c.substring(0, 2), 16)
  const g = parseInt(c.substring(2, 4), 16)
  const b = parseInt(c.substring(4, 6), 16)
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminancia > 0.6 ? '#181B20' : '#FFFFFF'
}
