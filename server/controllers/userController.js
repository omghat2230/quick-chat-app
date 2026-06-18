const router = require('express').Router();
const User = require('../model/user');
const authMiddleware = require('../middleware/authMiddleware');
const message = require('../model/message')
const cloudinary = require('../cloudinary')


// get details of logged users
router.get('/get-logged-user', authMiddleware, async (req,res)=>{
 
  try {
    const user = await User.findOne({_id:req.userId})
    res.send({
      message:"user feched data successfully",
      success:true,
      data:user
    })
  } catch (error) {
    res.send({
      message:error.message,
      success:false
    })
  }
})


router.get('/get-all-user', authMiddleware, async (req,res)=>{
 
  try {
    const userid = req.userId;
    const allUsers = await User.find({_id:{$ne:userid}})
    res.send({
      message:"all users feched data successfully",
      success:true,
      data:allUsers
    })
  } catch (error) {
    res.send({
      message:error.message,
      success:false
    })
  }
})

router.post('/upload-profile-pic', authMiddleware, async (req, res) => {
    try{
        const image = req.body.image;

        //UPLOAD THE IMAGE TO CLODINARY
        const uploadedImage = await cloudinary.uploader.upload(image, {
            folder: 'quick-chat'
        });

        //UPDATE THE USER MODEL & SET THE PROFILE PIC PROPERTY
        const user = await User.findByIdAndUpdate(
            {_id: req.userId},
            { profilePic: uploadedImage.secure_url},
            { new: true}
        );

        res.send({
            message: 'Profic picture uploaded successfully',
            success: true,
            data: user
        })
    }catch(error){
        res.send({
            message: error.message,
            success: false
        })
    }
})

module.exports = router;