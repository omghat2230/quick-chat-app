const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const Chat = require('../model/chat');
const Message = require('../model/message')

router.post('/new-message',authMiddleware, async (req,res)=>{

  try {
    // store the message in message collection
    const newMessage = new Message(req.body);
    const savedMessage = await newMessage.save()


    // update last message in chat
    // const curruntChat = await Chat.findById(req.body.chatId)
    // curruntChat.lastMessage = savedMessage._id
    // await curruntChat.save();

    const curruntChat = await Chat.findOneAndUpdate({
      _id:req.body.chatId
    },{
      lastMessage:savedMessage._id,
      $inc:{unreadMessageCount:1}
    })

    res.status(201).send({
      message:'message sent successfully',
      success:true,
      data:savedMessage
    })


  } catch (error) {
    res.send({
      message:error.message,
      success:false
    })
  }
})


//  get feched all messages
router.get('/get-all-messages/:chatId', authMiddleware, async (req,res) => {
  try {
    const allMessages = await Message.find({chatId:req.params.chatId})
    .sort({createdAt:1})
    res.send({
      message:'message feched sucessfully',
      success :true,
      data:allMessages
    })


  } catch (error) {
     res.send({
      message:error.message,
      success:false
    })
  }
})

module.exports = router;