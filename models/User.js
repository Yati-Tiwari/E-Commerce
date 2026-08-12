const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');


const userSchema = new mongoose.Schema({
    email:{
        type:String,
        trim:true,
        required:true
    },
     role:{
        type:String,
        required:true
    },
     wishList:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref:'Product'
        }
    ],
      cart:[
        {
            type: mongoose.Schema.Types.ObjectId , 
            ref: 'Product'
        }
    ]
})


userSchema.plugin(passportLocalMongoose); // ye always schema k neeche aur module k oopewr likhenge ,ye poster locals mongoose k behind the seen chlne vale method ko chlane k liye likhte hain
// .plugin se pehle schema ka naam 


let User = mongoose.model('User' , userSchema);
module.exports = User;