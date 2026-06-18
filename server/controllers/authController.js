  const router =require('express').Router();

  const bcrypt= require('bcryptjs')
  const jwt = require('jsonwebtoken')
  const User = require('./../model/user')


  router.post('/signup',async (req,res) =>{
    try {
      // 1.check if user alredy exits
      const exitUser = await User.findOne({email:req.body.email})

      // 2.if yes then send msg user aredy exits
      if(exitUser){
        return res.send({
        message:"user alredy exit",
        success:false
      })
      }

    
      // 3.encrypt password 
      const hashPassword = await bcrypt .hash(req.body.password, 10)
      req.body.password = hashPassword
      // create new user save in DB

      const newUser = new User(req.body);
      await newUser.save();

      res.status(200).send({
        message:"user Crated Succefully.",
        success:true,
        User:newUser
      })

    } catch (error) {
      res.send({
        message:"something wrong in signup",
        success:false
      })
    }
  })


  // login part
  router.post('/login', async (req,res)=>{
    try {
      // 1. check if user exits
      const user = await User.findOne({email:req.body.email}).select("+password")

      if(!user){
        return res.send({
          message:"user does'nt  exit",
          success:false
        })
      }
  // check if the pasword is correct 
      const isValid = await bcrypt.compare(req.body.password,user.password)
      if(!isValid){
        return res.send({
          message:"invalid password",
          success:false
        })
      }
    

      // if user exit & password 
      // console.log(process.env.SECRET)
      const token = jwt.sign({userId:user._id},
        process.env.SECRET,
        {expiresIn:"1d"})

      res.send({
        message:"user logged in successfully",
        success:true,
        token:token
      })

    } catch (error) {
      console.log("login error",error)
      res.send({
        message:"something went wrong in login",
        success:false
      })
    }
  })

  module.exports = router