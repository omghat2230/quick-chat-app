const mongoose = require('mongoose')

// connect mongodb database
mongoose.connect(process.env.mongoDB_Connect)
const db = mongoose.connection
db.on('connected',()=>{
  console.log('Db connection Successfully')
})

db.on('err',()=>{
  console.log('Db connection faiale')
})
module.exports= db;