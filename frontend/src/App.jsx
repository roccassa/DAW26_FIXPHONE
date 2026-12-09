import { Routes, Route} from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ClientesList from './pages/ClientesList.jsx';
import ClienteForm from './pages/ClienteForm.jsx';
import TecnicosList from './pages/TecnicosList.jsx';
import TecnicoForm from './pages/TecnicoForm.jsx';

function Home() {
  return <h1>FixPhone</h1>
}

function NotFound() {
  return <h1>404 - Pagina no encontrada xd</h1>
}

function App(){
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route path="/clientes" element={<ClientesList />} />
      <Route path="/clientes/nuevo" element={<ClienteForm />} />
      <Route path="/clientes/:id/editar" element={<ClienteForm />} />
      <Route path="/tecnicos" element={<TecnicosList />} />
      <Route path="/tecnicos/nuevo" element={<TecnicoForm />} />
      <Route path="/tecnicos/:id/editar" element={<TecnicoForm />} />
      <Route path="*" element={<NotFound />} />
      
    </Routes>
  );
}

export default App;