
import {Link,useNavigate} from 'react-router-dom'
import { useState } from "react"
import { loginUser } from '../apiCalls/auth'
import {toast} from 'react-hot-toast'
import { useDispatch } from 'react-redux'
import { hideLoader, showLoader } from '../redux/loaderSlice'


const Login = () => {

const dispatch =useDispatch()
const [user, setUser] = useState({
  email:'',
  password:'',
})

const navigate = useNavigate();

const onFormSubmit = async (e) =>{
  e.preventDefault()
  let response = null;
  
  try {
    dispatch(showLoader())
     response = await loginUser(user);
     dispatch(hideLoader())
     if(response.success){
      toast.success(response.message || "login successfully")
      localStorage.setItem('token',response.token);

      setTimeout(() => {
        navigate("/");
      }, 1500);

     }else{
      toast.error(response.message)
     }
  } catch (error) {
    dispatch(hideLoader())
    toast.error(error.message)
  }
}

  return (
     <div className="w-full h-screen flex justify-center items-center bg-cover bg-center"
     style={{backgroundImage:"url('/images/baground2.jpg')"}}
     >
      
      <div className="w-[400px] bg-white shadow-xl rounded-2xl p-8">
        <h1 className="font-bold text-3xl text-center text-purple-700 mb-5">Login</h1>
        <form 
        onSubmit={onFormSubmit} 
        className="flex flex-col gap-5">

          <input
          className="font-medium text-gray-800 w-full p-3 border border-gray-500 rounded-lg"
          type="email"  placeholder="Enter Your Email"
          value={user.email}
          onChange={(e)=>setUser({...user, email:e.target.value})}
          />

          <input
          className="font-medium text-gray-800 w-full p-3 border border-gray-500 rounded-lg"
          type="password"  placeholder="Enter Your password"
          value={user.password}
          onChange={(e)=>setUser({...user, password:e.target.value})}
           />

          <button className="w-full bg-purple-900 rounded-lg py-1 px-3 text-2xl text-center hover:bg-purple-500 transition duration-400 text-white font-medium border border-purple-950 cursor-pointer">
            Login
          </button>

          <span className="text-center text-gray-500 text-sm mt-2 cursor-pointer">Don't have an account?
            <Link to="/signup"><span className='text-blue-600'>Signup here</span></Link>
          </span>

        </form> 
      </div>
    </div>
  )
}

export default Login
