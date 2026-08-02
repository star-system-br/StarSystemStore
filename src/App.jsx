import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import RotaProtegida from './components/RotaProtegida'
import Layout from './components/Layout'
import Login from './pages/Login'
import Venda from './pages/pdv/Venda'
import Produtos from './pages/estoque/Produtos'
import Dashboard from './pages/relatorios/Dashboard'
import Empresas from './pages/admin/Empresas'
import Lojas from './pages/admin/Lojas'
import Usuarios from './pages/admin/Usuarios'

export default function App() {
  return (
   <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            element={
              <RotaProtegida>
                <Layout />
              </RotaProtegida>
            }
          >
            <Route path="/" element={<Venda />} />

            <Route
              path="/estoque"
              element={
                <RotaProtegida funcoesPermitidas={['admin_geral', 'admin_empresa', 'gerente']}>
                  <Produtos />
                </RotaProtegida>
              }
            />
            <Route
              path="/relatorios"
              element={
                <RotaProtegida funcoesPermitidas={['admin_geral', 'admin_empresa', 'gerente']}>
                  <Dashboard />
                </RotaProtegida>
              }
            />
            <Route
              path="/admin/empresas"
              element={
                <RotaProtegida funcoesPermitidas={['admin_geral']}>
                  <Empresas />
                </RotaProtegida>
              }
            />
            <Route
              path="/admin/lojas"
              element={
                <RotaProtegida funcoesPermitidas={['admin_geral', 'admin_empresa']}>
                  <Lojas />
                </RotaProtegida>
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <RotaProtegida funcoesPermitidas={['admin_geral', 'admin_empresa', 'gerente']}>
                  <Usuarios />
                </RotaProtegida>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
