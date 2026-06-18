import {Routes,Route} from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import {Toaster} from 'react-hot-toast'
import ProtectedRoute from './components/ProtectedRoute'
import Loader from './components/Loader'
import { useSelector } from 'react-redux'
import Profile from './pages/Profile'

const App = () => {
  const {loader} = useSelector((state) =>state.loader);

  return (
    <div>
      <Toaster position="top-center" reverseOrder={false} />
      {loader && <Loader />}
      <Routes>
        <Route  path='/' element={<ProtectedRoute> <Home /> </ProtectedRoute>} />
        <Route  path='/profile' element={<ProtectedRoute> <Profile /> </ProtectedRoute>} />
        <Route  path='/login' element={<Login />}/>
        <Route  path='/signup' element={<Signup />} />
      </Routes>             
    </div>
  )
}

export default App
