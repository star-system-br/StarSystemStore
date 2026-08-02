import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ITENS_MENU = [
  { to: '/', label: 'PDV', icone: '01', funcoes: ['admin_geral', 'admin_empresa', 'gerente', 'caixa'] },
  { to: '/estoque', label: 'Estoque', icone: '02', funcoes: ['admin_geral', 'admin_empresa', 'gerente'] },
  { to: '/relatorios', label: 'Relatórios', icone: '03', funcoes: ['admin_geral', 'admin_empresa', 'gerente'] },
  { to: '/admin/empresas', label: 'Empresas', icone: '04', funcoes: ['admin_geral'] },
  { to: '/admin/lojas', label: 'Lojas', icone: '05', funcoes: ['admin_geral', 'admin_empresa'] },
  { to: '/admin/usuarios', label: 'Usuários', icone: '06', funcoes: ['admin_geral', 'admin_empresa', 'gerente'] },
]

export default function Layout() {
  const { perfil, loja, sair } = useAuth()

  const itensVisiveis = ITENS_MENU.filter((item) => item.funcoes.includes(perfil?.funcao))

  return (
    <div className="min-h-screen flex bg-paper">
      <aside className="w-60 shrink-0 bg-ink text-white flex flex-col">
        <div className="px-5 py-6 border-b border-white/10">
          <p className="font-display font-bold text-lg leading-tight">
            {loja?.nome ?? 'PDV Multi-loja'}
          </p>
          <p className="text-[11px] font-mono uppercase tracking-widest text-white/40 mt-1">
            {perfil?.funcao?.replace('_', ' ')}
          </p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {itensVisiveis.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-accent text-accent-ink' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="font-mono text-[10px] opacity-60">{item.icone}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10">
          <p className="px-3 text-sm text-white/80 truncate">{perfil?.nome}</p>
          <button
            onClick={sair}
            className="mt-2 w-full text-left px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-white/10 hover:text-white transition"
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
