
  const router = require('express').Router();
  const authMiddleware = require('../middleware/authMiddleware');
  const Chat = require('./../model/chat');



  router.post('/create-new-chat', authMiddleware, async (req,res)=>{
    try {
      const chat = new Chat(req.body)
      const saveChat = await chat.save();

      res.status(201).send({
        message:"chat created successfully",
        success:true,
        data:saveChat
      })

    } catch (error) {
      res.status(400).send({
        message:error.message,
        success:false
      })
    }
  })


      // fecth all chat api 

  router.get('/get-allchats', authMiddleware, async (req,res)=>{
    try {
      const allChats = await Chat.find({members:{$in:req.userId}}).populate("members").populate("lastMessage");

      
      res.status(200).send({
        message:"chat feched successfully",
        success:true,
        data:allChats
      })

    } catch (error) {
      res.status(400).send({
        message:error.message,
        success:false
      })
    }
  })

  router.post('/clear-unread-message', authMiddleware, async (req, res) => {
    try{
        const chatId = req.body.chatId;

        //We want to update the unread message count in chat collection
        const chat = await Chat.findById(chatId);
        if(!chat){
            res.send({
                message: "No Chat found with given chat ID.",
                success: false
            })
        }

        const updatedChat = await Chat.findByIdAndUpdate(
            chatId,
            { unreadMessageCount: 0},
            { new: true}
        ).populate('members').populate('lastMessage');

        //we want to update the read property to true in message collection
        await Message.updateMany(
            {chatId: chatId, read: false},
            { read: true }
        )

        res.send({
            message: "Unread message cleared successfully",
            success: true,
            data: updatedChat
        })
    }catch(error){
        res.send({
            message: error.message,
            success: false
        })
    }
})


  module.exports = router;