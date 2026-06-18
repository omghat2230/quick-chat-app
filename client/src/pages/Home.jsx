import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
// import socket from "../socket";
import Header from "../components/Header";
import SideBar from "../components/SideBar";
import ChatArea from "../components/ChatArea";
import {io} from 'socket.io-client'

const socket = io('https://quick-chat-app-j82u.onrender.com')
const Home = () => {

  const { selectedChat, user } = useSelector((state) => state.user);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    socket.on("connect", () => {
      
    });

    return () => {
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    if (user) {
      socket.emit("user-login", user._id);
      socket.emit("join-room", user._id);
    }
  }, [user]);

  useEffect(() => {
    socket.on("online-users", (users) => {
      setOnlineUsers(users.map((u) => u.userId));
    });

    return () => {
      socket.off("online-users");
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#fdedec]">
      <Header socket={socket} />
      <div className="w-[90%] mx-auto flex flex-1 p-10">
        <SideBar socket={socket} onlineUsers={onlineUsers} />
        {selectedChat && <ChatArea socket={socket}/>}
      </div>
    </div>
  );
};

export default Home;