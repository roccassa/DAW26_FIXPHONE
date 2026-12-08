import { Routes, Route} from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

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
      <Route path="*" element={<NotFound />} />
      
    </Routes>
  );
}

export default App;