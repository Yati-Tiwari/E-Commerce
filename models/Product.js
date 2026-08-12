const mongoose  = require("mongoose");
const Review = require('./Review');
const User = require("./User");
const productSchema=new mongoose.Schema({
    // define schema hamara Product ka schema kese dikhega product ka naam hoga,image hogi,price,rating etc hoga  
   name: {
        type:String,
        trim:true,
        required:true
    } , 
    img:{
        type:String,
        trim:true
    } ,
    price: {
        type:Number,
        min:0,
        required:true
    } ,
    desc: {
        type:String,
        trim:true
    },
    avgRating: {
        type: Number,
        default:0 
    },
    reviews:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Review'
        }
    ],
     author:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
})
productSchema.pre("save", async function (next) {
    if (this.isModified("reviews") && this.reviews.length > 0) {
        // Populate reviews to access rating
        await this.populate("reviews");
        const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
        this.avgRating = total / this.reviews.length;
    } else if (this.reviews.length === 0) {
        this.avgRating = 0;
    }
    next();
});

// middleware jo BTS mongodb operations karwane par use hota hai and iske andar pre nd post middleware hote hai which are basically used over the schema and before the model is js class.

productSchema.post('findOneAndDelete' , async function(product){
    if(product.reviews.length > 0){
        await Review.deleteMany({_id:{$in:product.reviews}})
    }
})



let Product = mongoose.model('Product' , productSchema);
module.exports = Product;