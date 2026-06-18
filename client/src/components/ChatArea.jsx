import { useDispatch, useSelector } from "react-redux";
import { createNewMessage, getAllMessages } from "../apiCalls/message";
import { hideLoader, showLoader } from "../redux/loaderSlice";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { clearUnreadMessageCount } from "../apiCalls/chat";
import moment from "moment";
import store from "../redux/store";
import { setAllChats } from "../redux/userSlice";
import EmojiPicker from "emoji-picker-react";
// import { FaCheckCircle } from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import { BsEmojiSmile } from "react-icons/bs";
import { IoImageOutline } from "react-icons/io5";
import { IoCheckmarkDone } from "react-icons/io5";


const ChatArea = ({ socket }) => {
  const dispatch = useDispatch();
  const { selectedChat, user, allChats } = useSelector(
    (state) => state.user 
  );

  const selectedUser = selectedChat?.members?.find(
    (u) => u._id !== user._id
  );

  const [message, setMessage] = useState("");
  const [allMessages, setAllMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [data, setData] = useState(null);

  const sendMessage = async (image) => {
    console.log("SEND BUTTON CLICKED")
    try {
      const newMessage = {
        chatId: selectedChat._id,
        sender: user._id,
        text: message,
        image: image,
      };

      socket.emit("send-message", {
        ...newMessage,
        members: selectedChat.members.map((m) => m._id),
        read: false,
        createdAt: moment().format("YYYY-MM-DD HH:mm:ss"),
      });

      console.log("NEW MESSAGE =", newMessage);
      const response = await createNewMessage(newMessage);
      console.log("MESSAGE RESPONSE =", response);

      if (response.success) {
        setAllMessages((prev) => [...prev, response.data]);
        setMessage("");
        setShowEmojiPicker(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const formatTime = (timestamp) => {
    const now = moment();
    const diff = now.diff(moment(timestamp), "days");

    if (diff < 1) {
      return `Today ${moment(timestamp).format("hh:mm A")}`;
    } else if (diff === 1) {
      return `Yesterday ${moment(timestamp).format("hh:mm A")}`;
    } else {
      return moment(timestamp).format("MMM D, hh:mm A");
    }
  };

  const getMessages = async () => {
    try {
      dispatch(showLoader());
      const response = await getAllMessages(selectedChat._id);
      dispatch(hideLoader());

      if (response.success) {
        setAllMessages(response.data);
      }
    } catch (error) {
      dispatch(hideLoader());
      toast.error(error.message);
    }
  };

  const clearUnreadMessages = async () => {
    try {
      socket.emit("clear-unread-messages", {
        chatId: selectedChat._id,
        members: selectedChat.members.map((m) => m._id),
      });

      const response = await clearUnreadMessageCount(selectedChat._id);

      if (response.success) {
        const updatedChats = allChats.map((chat) => {
          if (chat._id === selectedChat._id) {
            return response.data;
          }
          return chat;
        });

        dispatch(setAllChats(updatedChats));
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  function formatName(user) {
    if (!user) return "";

    const firstName = user.firstName || "";
    const lastName = user.lastName || "";

    return `${firstName} ${lastName}`;
  }

  const sendImage = async (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = async () => {
      sendMessage(reader.result);
    };
  };

  useEffect(() => {
    if (!selectedChat || !socket || !user) return;
      getMessages();
    
    if (selectedChat?.lastMessage?.sender !== user?._id) {
      clearUnreadMessages();
    }

    socket.off("receive-message").on("receive-message", (message) => {
      const selectedChatState =
        store.getState().user.selectedChat;

      if (selectedChatState?._id === message.chatId) {
        setAllMessages((prev) => [...prev, message]);
      }

      if (
        selectedChatState?._id === message.chatId &&
        message.sender !== user._id
      ) {
        clearUnreadMessages();
      }
    });

    socket.on("message-count-cleared", (data) => {
      const selectedChatState =
        store.getState().user.selectedChat;

      const allChatsState =
        store.getState().user.allChats;

      if (selectedChatState._id === data.chatId) {
        const updatedChats = allChatsState.map((chat) => {
          if (chat._id === data.chatId) {
            return { ...chat, unreadMessageCount: 0 };
          }
          return chat;
        });

        dispatch(setAllChats(updatedChats));

        setAllMessages((prev) =>
          prev.map((msg) => ({ ...msg, read: true }))
        );
      }
    });

    socket.on("started-typing", (data) => {
      setData(data);

      if (
        selectedChat?._id === data.chatId &&
        data.sender !== user._id
      ) {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 2000);
      }
    });
  }, [selectedChat,socket,user]);

  useEffect(() => {
    const msgContainer = document.getElementById("main-chat-area");
    if (msgContainer) {
      msgContainer.scrollTop = msgContainer.scrollHeight;
    }
  }, [allMessages, isTyping]);

  return (
    <>
    {!selectedChat ? (
      <div className="w-[70%] bg-white rounded-lg flex items-center justify-center h-[85vh] ml-15 mt-5">
        <h2 className="text-gray-500 text-xl">
          Select a chat to start messaging
        </h2>
      </div>
    ) : (
      <div className="w-[70%] bg-white p-6 rounded-lg flex flex-col h-[85vh] ml-15 mt-5">
        {/* HEADER */}
        <div className="border-b border-gray-300 pb-2 mb-4 text-center font-bold text-red-500 text-3xl">
          {selectedUser && formatName(selectedUser)}
        </div>

        {/* MESSAGES */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {allMessages.map((msg, index) => {
            const isCurrentUserSender = msg.sender === user._id;

            return (
              <div
                key={msg._id || index}
                className={`flex ${
                  isCurrentUserSender
                    ? "justify-end"
                    : "justify-start"
                } mb-2`}
              >
                <div>
                  <div
                    className={`p-2 rounded-lg max-w-xs break-words ${
                      isCurrentUserSender
                        ? "bg-red-500 text-black"
                        : "bg-gray-200 text-black"
                    }`}
                  >
                    <div>{msg.text}</div>

                    {msg.image && (
                      <img
                        src={msg.image}
                        alt="message"
                        className="h-32 w-32 mt-2 rounded"
                      />
                    )}
                  </div>

                  <div
                    className={`text-xs mt-1 flex items-center gap-1 ${
                      isCurrentUserSender
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <span className="text-sm text-gray-500 mb-2">{formatTime(msg.createdAt)}</span>

                    {isCurrentUserSender && msg.read && (
                      <IoCheckmarkDone className="text-blue-500 text-base" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* TYPING INDICATOR */}
          <div className="text-sm text-gray-500 mt-2">
            {isTyping &&
              selectedChat?.members
                ?.map((m) => m._id)
                .includes(data?.sender) && (
                <i>typing...</i>
              )}
          </div>
        </div>

        {/* EMOJI PICKER */}
        {showEmojiPicker && (
          <div className="w-full flex justify-end px-4">
            <EmojiPicker
              onEmojiClick={(emojiData) =>
                setMessage((prev) => prev + emojiData.emoji)
              }
            />
          </div>
        )}

        {/* INPUT AREA */}
        <div className="relative mt-4">
          <input
            type="text"
            className="w-full h-10 px-4 pr-24 border border-gray-300 rounded"
            placeholder="Type a message"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);

              socket.emit("user-typing", {
                chatId: selectedChat._id,
                members: selectedChat.members.map(
                  (m) => m._id
                ),
                sender: user._id,
              });
            }}
          />

          {/* IMAGE BUTTON */}
          <label className="absolute right-20 top-2 cursor-pointer text-red-500 text-xl">
            <IoImageOutline className="text-xl text-red-500" />

            <input
              type="file"
              hidden
              accept="image/*"
              onChange={sendImage}
            />
          </label>

          {/* EMOJI BUTTON */}
          <button
            type="button"
            className="absolute right-12 top-2 text-red-500 text-xl"
            onClick={() =>
              setShowEmojiPicker(!showEmojiPicker)
            }
          >
            <BsEmojiSmile className="text-red-500 text-xl" />
          </button>

          {/* SEND BUTTON */}
          <button
            type="button"
            className="absolute right-3 top-2 text-red-500 text-xl"
            onClick={() => sendMessage("")}
          >
            <IoSend />
          </button>
        </div>
      </div>
    )}
  </>
);
}

export default ChatArea;