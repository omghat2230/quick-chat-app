import Search from "./Search"
import UserList  from '../components/UserList'
import { useState } from "react"

const SideBar = ({ onlineUsers }) => {

  const [searchKey, setSearchKey] = useState("");


  return (
    <div className="w-[30%] py-5 rounded-2xl">
      <Search  searchKey = {searchKey} setSearchKey={setSearchKey} />
      <UserList searchKey = {searchKey} onlineUser={onlineUsers}  />
      
    </div>
  )
}

export default SideBar
