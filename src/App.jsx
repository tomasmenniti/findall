import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Login from './pages/Login'
import Layout from './components/Layout'
import Search from './pages/Search'
import Publish from './pages/Publish'
import MyProducts from './pages/MyProducts'
import Profile from './pages/Profile'
import StorePage from './pages/StorePage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  // Esperar a que se lea la sesión guardada; si no, al recargar se pierde la ruta actual
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return children
}

// Restringe una ruta a ciertos roles; el resto vuelve al inicio
function RoleRoute({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!roles.includes(user?.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Search />} />
        <Route
          path="publicar"
          element={
            <RoleRoute roles={['store']}>
              <Publish />
            </RoleRoute>
          }
        />
        <Route
          path="mis-publicaciones"
          element={
            <RoleRoute roles={['store']}>
              <MyProducts />
            </RoleRoute>
          }
        />
        <Route path="perfil" element={<Profile />} />
        <Route path="tienda/:storeId" element={<StorePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
