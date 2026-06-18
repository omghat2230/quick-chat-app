import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react'
import { SignupUser } from '../apiCalls/auth'
import {toast} from 'react-hot-toast'
import { useDispatch } from 'react-redux';
import { hideLoader, showLoader } from '../redux/loaderSlice';
const Signup = () => {

  const navigate = useNavigate();
  const dispatch =useDispatch()
  const [user, setUser] = useState({
    firstName:'',
    lastName:'',
    email:'',
    password:'',
  })

  const onFormSubmit = async (e) =>{
    e.preventDefault();
    let response = null
    
    try {
      dispatch(showLoader())
      response = await SignupUser(user)
      dispatch(hideLoader())

      if(response.success){
        toast.success(response.message)
        
        setTimeout(() => {
          navigate('/login'); 
        },1000);
        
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
    style={{backgroundImage:"url(/images/baground.jpg)"}}
    >
      
      <div className="w-[400px] bg-white shadow-xl rounded-2xl p-8">
        <h1 className="font-bold text-3xl text-center text-purple-700 mb-5">Create Account</h1>
        <form
        onSubmit={onFormSubmit} 
        className="flex flex-col gap-5">
          
          <input 
          className="font-medium text-gray-800 w-full p-3 border border-gray-500 rounded-lg"
          type="text" 
          placeholder="Enter Your First Name"
          value={user.firstName}
          onChange={(e)=>setUser({...user,firstName:e.target.value})}
          />

          <input
          className="font-medium text-gray-800 w-full p-3 border border-gray-500 rounded-lg"
          type="text"  placeholder="Enter Your Last Name"
          value={user.lastName}
          onChange={(e)=>setUser({...user,lastName:e.target.value})}
          />

          <input
          className="font-medium text-gray-800 w-full p-3 border border-gray-500 rounded-lg"
          type="email"  placeholder="Enter Your Email"
          value={user.email}
          onChange={(e)=>setUser({...user,email:e.target.value})}
          />

          <input
          className="font-medium text-gray-800 w-full p-3 border border-gray-500 rounded-lg"
          type="password"  placeholder="Enter Your password"
          value={user.password}
          onChange={(e)=>setUser({...user,password:e.target.value})}
           />

          <button className="w-full bg-purple-900 rounded-lg py-3 px-6 text-2xl text-center hover:bg-purple-500 transition duration-400 text-white font-medium border border-purple-950 cursor-pointer"
          >
            signup
          </button>

          <span className="text-center text-gray-500 text-sm mt-2 cursor-pointer">Alredy have account?
            <Link to="/login"><span className='text-blue-600'>Login here</span></Link>
          </span>

        </form> 
      </div>
    </div>
  )
}

export default Signup
