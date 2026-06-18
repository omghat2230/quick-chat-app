import { useSelector } from "react-redux";
import { IoIosChatbubbles } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { HiOutlineArrowRightOnRectangle } from "react-icons/hi2";
const Header = ({socket }) => {

  const { user } = useSelector(state => state.user)
  const navigate = useNavigate();


  const getFullName = () => {
  if (!user) return "";
  return `${user.firstName} ${user.lastName}`;
  };

  const getInitial = () => {
    if (!user) return "";
    return (
      user.firstName?.charAt(0).toUpperCase() +
      user.lastName?.charAt(0).toUpperCase()
    );
  };

   const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
    socket.emit('user-offline', user._id);
  }

  return (
    <div className="flex flex-wrap items-center justify-between w-full px-8 py-3 border border-gray-300 rounded-4xl mt-5">
      {/* quick chat logo section */}
      <div className="flex items-center text-2xl font-bold text-zinc-800">
        <IoIosChatbubbles />
        <span className="text-green-500">Whats<span className="text-green-400">app</span></span>

      </div>
      {/* name logo section  */}
      <div className="flex items-center">

        {user?.profilePic ? (
          <img
            src={user.profilePic}
            alt="profile-pic"
            className="w-10 h-10 rounded-full cursor-pointer object-cover"
            onClick={() => navigate('/profile')}
          />
        ) : (
          <div
            className="flex items-center justify-center w-10 h-10 text-xl font-bold text-white bg-red-500 rounded-full cursor-pointer"
            onClick={() => navigate('/profile')}
          >
            {getInitial()}
          </div>
        )}

        <span className="ml-4 mr-5 font-bold text-zinc-800">
          {getFullName()}
        </span>

        <button className="logout-button" onClick={logout}>
          <HiOutlineArrowRightOnRectangle size={24} />
        </button>

      </div>

    </div>
  )
}

export default Header;
