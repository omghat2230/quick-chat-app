// import { axiosInstance, url } from './index';

// export const createNewMessage = async ( message ) => {
//     try{
//         const response = await axiosInstance.post(url + 'api/message/new-message', message);
//         return response.data;
//     }catch(error){
//         return error;
//     }
// }

// export const getAllMessages = async ( chatId ) => {
//     try{
//         const response = await axiosInstance.get(url + `api/message/get-all-messages/${chatId}`);
//         return response.data;
//     }catch(error){
//         return error;
//     }
// }

import { axiosInstance } from "./index";

// CREATE NEW MESSAGE
export const createNewMessage = async (message) => {
  try {
    const response = await axiosInstance.post(
      "/api/message/new-message",
      message
    );
    return response.data;
  } catch (error) {
    return error.response?.data || error;
  }
};

// GET ALL MESSAGES
export const getAllMessages = async (chatId) => {
  try {
    const response = await axiosInstance.get(
      `/api/message/get-all-messages/${chatId}`
    );
    return response.data;
  } catch (error) {
    return error.response?.data || error;
  }
};
