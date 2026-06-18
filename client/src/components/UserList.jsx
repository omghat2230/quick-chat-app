import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { createNewChat } from "../apiCalls/chat";
import { hideLoader, showLoader } from "../redux/loaderSlice";
import { setAllChats, setSelectedChat } from "../redux/userSlice";
import moment from "moment";
import { useEffect } from "react";
import store from "../redux/store";
import socket from '../socket'


const UserList = ({searchKey, onlineUser =[]}) => {

  const { allUsers, allChats, user: currentUser, selectedChat } = useSelector(state => state.user);
  const dispatch = useDispatch();

    const startNewChat = async (searchedUserId) => {
        let response = null;
        try{
            dispatch(showLoader());
            response = await createNewChat([currentUser._id, searchedUserId]);
            dispatch(hideLoader());

        if(response.success){
            toast.success(response.message);
            const newChat = response.data;
            const updatedChat = [...allChats, newChat]
            dispatch(setAllChats(updatedChat));
            dispatch(setSelectedChat(newChat));
        }
        }catch(error){
            toast.error(response.message);
            dispatch(hideLoader());
        }
    }

    const openChat = (selectedUserId) => {
        const chat = allChats.find(chat => 
            chat.members.map(m => m._id).includes(currentUser._id) && 
            chat.members.map(m => m._id).includes(selectedUserId)
        )

        if(chat){
            dispatch(setSelectedChat(chat));
        }
    }

    const IsSelectedChat = (user) => {
        if(selectedChat){
            return selectedChat.members.map(m => m._id).includes(user._id);
        }
        return false;
    }

    const getLastMessageTimeStamp = (userId) => {
        const chat = allChats.find(chat => chat.members.map(m => m._id).includes(userId));

        if(!chat || !chat?.lastMessage){
            return "";
        }else{
            return moment(chat?.lastMessage?.createdAt).format('hh:mm A');
        }
    }

    const getlastMessage = (userId) => {
      const chat = allChats.find(chat => chat.members.map(m => m._id).includes(userId));

        if(!chat || !chat.lastMessage){
            return "";
        }else{
            const msgPrefix = chat?.lastMessage?.sender === currentUser._id ? "You: " : "";
            // return msgPrefix + chat?.lastMessage?.text?.substring(0, 25);
            return msgPrefix + (chat?.lastMessage?.text || "").substring(0, 25);
        }
    }

   const formatName = (user) => {
    const fname = user?.firstName
        ? user.firstName.charAt(0).toUpperCase() + user.firstName.slice(1).toLowerCase()
        : "";

    const lname = user?.lastName
        ? user.lastName.charAt(0).toUpperCase() + user.lastName.slice(1).toLowerCase()
        : "";

    return `${fname} ${lname}`.trim();
};

    useEffect(() => {
        socket.off('set-message-count').on('set-message-count', (message) => {
            const selectedChat = store.getState().user.selectedChat;

            let allChats = store.getState().user.allChats;
            if(selectedChat?._id !== message.chatId){
                const updatedchats = allChats.map(chat => {
                    if(chat._id === message.chatId){
                        return {
                            ...chat,
                            unreadMessageCount: (chat?.unreadMessageCount || 0) + 1,
                            lastMessage: message
                        };
                    }
                    return chat;
                });
                allChats = updatedchats;
            }
            //1. FIND THE LATEST CHAT
            const latestChat = allChats.find(chat => chat._id === message.chatId);


            //2. GET ALL OTHER CHATS
            const otherChats = allChats.filter(chat => chat._id !== message.chatId);

            //3. CREATE A NEW ARRAY LATEST CHA ON TOP & THN OTHER CHATS
            allChats = [latestChat, ...otherChats];

            dispatch(setAllChats(allChats));
        })
    }, [])

    const getUnreadMessageCount = (userId) => {
        const chat = allChats.find(chat => 
            chat.members.map(m => m._id).includes(userId)
        );

        if(chat && chat.unreadMessageCount && chat.lastMessage?.sender !== currentUser._id){
            return <div className="unread-message-counter"> {chat.unreadMessageCount} </div>;
        }else{
            return "";
        }
    }

    const getData = () => {
    if (searchKey === "") {
        // show ALL USERS always
        return allUsers;
    }

    return allUsers.filter(user => {
        return (
            user.firstName?.toLowerCase().includes(searchKey?.toLowerCase()) ||
            user.lastName?.toLowerCase().includes(searchKey?.toLowerCase())
        );
        });
    };
    
    return (
        getData()
        .map(obj => {
            let user = obj;
            if (obj.members) {
                const found = obj.members.find(mem => mem._id !== currentUser._id);
                if (found) {
                    user = found;
                } else {
                    return null; 
                }
            }

         return <div className="w-full rounded-4xl" onClick={() => openChat(user._id)} key={user._id}>
                <div className={IsSelectedChat(user) ? "border-b border-gray-300 px-3 py-3 text-white cursor-pointer bg-[#e74c3c]": "border-b border-gray-300 px-2 py-2 text-[#28282B] cursor-pointer bg-white"}>
                    <div className="flex items-center justify-between w-full rounded-2xl">
                        {user.profilePic && <img src={user.profilePic} 
                                                alt="Profile Pic" 
                                                className="w-12 h-12 rounded-full text-[22px] font-bold text-center leading-[50px]" 
                                                style={onlineUser.includes(user._id) ? {border: '[#82e0aa] 3px solid'} : {}} 
                                            />}

                        {!user.profilePic &&<div 
                                                className={IsSelectedChat(user)? "w-12 h-12 rounded-full text-[22px] font-bold text-center leading-[50px] bg-white text-[#e74c3c]" : "w-12 h-12 rounded-full text-[22px] font-bold text-center leading-[50px] bg-[#e74c3c] text-white"}
                                                style={onlineUser.includes(user._id) ? {border: '#82e0aa 3px solid'} : {}}
                                            >
                                {
                                ((user?.firstName?.charAt(0)) || "").toUpperCase() +
                                ((user?.lastName?.charAt(0)) || "").toUpperCase()
                                }
                        </div>}
                        <div className="w-[70%]">
                            <div className="px-2 text-sm font-bold">{ formatName(user)}</div>
                            <div className="px-2 text-sm ">{ getlastMessage(user._id) || user.email }</div>
                        </div>
                        <div>
                            { getUnreadMessageCount(user._id) }
                            <div className="text-[12px] text-gray-500 mt-1">{ getLastMessageTimeStamp(user._id)}</div>
                        </div>
                        { !allChats.some(chat => chat.members.map(m => m._id).includes(user._id)) &&
                            <div className="">
                                <button className="w-full py-2 px-3 border-none rounded-lg bg-[#e74c3c] text-white" onClick={() => startNewChat(user._id)}>
                                    Start Chat
                                </button>
                            </div>
                        }
                        </div>
                    </div>                        
            </div>
        })
    )
  
}

export default UserList

