import { Routes, Route} from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ClientesList from './pages/ClientesList.jsx';
import ClienteForm from './pages/ClienteForm.jsx';
import TecnicosList from './pages/TecnicosList.jsx';
import TecnicoForm from './pages/TecnicoForm.jsx';
import NotFound from './pages/NotFound.jsx';
import OrdenesList from './pages/OrdenesList.jsx';
import OrdenDetail from './pages/OrdenDetail.jsx';
import OrdenForm from './pages/OrdenForm.jsx';
import Home from './pages/Home.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';


function App(){
  return (
    <>
    <Navbar />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route path="/clientes" element={<ClientesList />} />
      <Route path="/tecnicos" element={<TecnicosList />} />
      <Route path="/ordenes" element={<OrdenesList />} />
      <Route path="/ordenes/:id" element={<OrdenDetail />} />
      <Route element={<ProtectedRoute />}>
      <Route path="/clientes/nuevo" element={<ClienteForm />} />
      <Route path="/clientes/:id/editar" element={<ClienteForm />} />
      <Route path="/tecnicos/nuevo" element={<TecnicoForm />} />
      <Route path="/tecnicos/:id/editar" element={<TecnicoForm />} />
      <Route path="/ordenes/nueva" element={<OrdenForm />} />
      <Route path="/ordenes/:id/editar" element={<OrdenForm />} />
      </Route>
      
      {/* Ruta comodín: cualquier URL que no coincida con las de arriba */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    <footer className="pie">FixPhone · Seguimiento de reparaciones de celulares</footer>
    </>
  );
}

export default App;