
import moment from "moment";
import { useState,useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { uploadProfilePic } from "../apiCalls/user";
import { hideLoader, showLoader } from "../redux/loaderSlice";
import toast from "react-hot-toast";
import { setUser } from "../redux/userSlice";


const Profile = () => {
  const { user } = useSelector(state => state.user);
  const [image, setImage] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
        if(user?.profilePic){
          setImage(user.profilePic);
        }
  }, [user])


  const getInitials = () =>{
    let f = user?.firstName.toUpperCase()[0];
    let l = user?.lastName.toUpperCase()[0];
    return f + l;
  }

  const getFullname = () => {
    let fname = user?.firstName.at(0).toUpperCase() + user?.firstName.slice(1).toLowerCase();
    let lname = user?.lastName.at(0).toUpperCase() + user?.lastName.slice(1).toLowerCase();
    return fname + ' ' + lname;
  }

  const onFileSelect = async (e) => {
        const file = e.target.files[0];
        const reader = new FileReader(file);

        reader.readAsDataURL(file);

        reader.onloadend = async () => {
            setImage(reader.result);
        }
  }


  const updateProfilePic = async () => {
        
    try{
      dispatch(showLoader());
      const response = await uploadProfilePic(image);
      dispatch(hideLoader());

      if(response.success){
        toast.success(response.message);
        dispatch(setUser(response.data));
        }else{
          toast.error(response.message);
      }
    }catch(err){
      toast.error(err.message);
      dispatch(hideLoader());
    }
  }

  return (
    
    <div className="w-[80%] mx-auto mt-24 flex rounded-xl shadow-lg bg-white p-6 text-[#28282B] border border-1">

      {/* Profile Picture Section */}
      <div className="w-[30%] flex justify-center">
        {image ? (
          <img
            src={image}
            alt="Profile Pic"
            className="w-60 h-60 rounded-full border-4 border-gray-300 object-cover"
          />
        ) : (
          <div className="w-60 h-60 rounded-full border-4 border-gray-300 flex items-center justify-center text-7xl font-bold">
            {getInitials()}
          </div>
        )}
      </div>

      {/* Profile Info Section */}
      <div className="w-[70%] px-4 py-8">

        <div className="border-b border-gray-300 pb-3 mb-6">
          <h1 className="text-3xl font-bold">
            {getFullname()}
          </h1>
        </div>

        <div className="space-y-1 text-lg">
          <p>
            <span className="font-semibold">Email:</span> {user?.email}
          </p>

          <p>
            <span className="font-semibold">Account Created:</span>{" "}
            {moment(user?.createdAt).format("MMM DD, YYYY")}
          </p>
        </div>

        {/* Upload Section */}
        <div className="mt-8 flex items-center gap-4">

          <input
            type="file"
            onChange={onFileSelect}
            className="
              file:bg-[#28282B]
              file:text-white
              file:border-0
              file:px-4
              file:py-2
              file:rounded-md
              file:cursor-pointer
              file:hover:bg-gray-700
              cursor-pointer
            "
          />

          <button
            onClick={updateProfilePic}
            className="
              bg-red-500
              hover:bg-red-600
              text-white
              px-5
              py-2
              rounded-lg
              transition
            "
          >
            Upload
          </button>
        </div>

      </div>
    </div>
  )
}

export default Profile
