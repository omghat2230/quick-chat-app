// const jwt = require('jsonwebtoken')
// module.exports = (req,res,next)=>{
//   try {
//     // const token = req.headers.authorization.split(' ')[1]
//     const token = req.headers.authorization.split(" ")[1];

//     const decodedToken = jwt.verify(token,process.env.SECRET);
//     req.userId = decodedToken.userId
//     next()

//   }catch (error) {
//   res.send({
//       message:error.message,
//       success:false
//     })
// }
// }

const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).send({
        message: "Authorization header missing",
        success: false,
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).send({
        message: "Token missing",
        success: false,
      });
    }

    const decodedToken = jwt.verify(token, process.env.SECRET);

    req.userId = decodedToken.userId;

    next();
  } catch (error) {
    res.status(401).send({
      message: error.message,
      success: false,
    });
  }
};