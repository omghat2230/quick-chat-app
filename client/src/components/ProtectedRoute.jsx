import { useEffect} from "react"
import {  useNavigate } from "react-router-dom"
import { getLoggedUser ,getAllUser } from "../apiCalls/user"
import { useDispatch, useSelector } from "react-redux"
import { hideLoader, showLoader } from "../redux/loaderSlice"
import {setUser,setAllUsers, setAllChats} from '../redux/userSlice'
import {toast} from "react-hot-toast"
import { getAllchats } from "../apiCalls/chat"
const ProtectedRoute = ({children}) => {

  const navigate = useNavigate()
  const { user } = useSelector(state => state.user)

  const dispatch = useDispatch()

  // show login user data in page
  const getloggedInUser = async () => {
    let response = null;
    try {
      dispatch(showLoader())
      response = await getLoggedUser();

      dispatch(hideLoader())
      // console.log(response)
      if(response.success){
        dispatch(setUser(response.data))
      }else{
        toast.error(response.message)
        // console.log("Response not successful");
        navigate('/login')
      }
    } catch (error) {
      dispatch(hideLoader())
      // console.log("API Error");
      navigate('/login')
    }
  }
    // get all user in search section
    const getAllUserFromDb = async() =>{
      let response = null;
      try {
         dispatch(showLoader())
      response = await getAllUser();
      
      dispatch(hideLoader())
      // console.log(response)
      if(response.success){
        dispatch(setAllUsers(response.data))
      }else{
        toast.error(response.message)
        // console.log("Response not successful");
        navigate('/login')
      }
      } catch (error) {
         dispatch(hideLoader())
      // console.log("API Error");
      navigate('/login')
      }
    }

    // get all currunt logged in user chats
    const getCurruntUserChats = async () =>{
      try {
        const response = await getAllchats();
        
        if(response.success){
          dispatch(setAllChats(response.data))
        }
      } catch (error) {
        navigate('/login')
      }
    }
  
  useEffect(() => {
  const init = async () => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    await getloggedInUser();
    await getAllUserFromDb();
    await getCurruntUserChats();
  };

  init();
}, []);
  return (
    <div> 
      {children}
    </div>
  )
}

export default ProtectedRoute
