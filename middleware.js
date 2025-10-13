const Product = require('./models/Product');
const {productSchema , reviewSchema} = require('./schema')


const validateProduct = (req,res,next)=>{
    const {name,img,price,desc} = req.body;   // jb bhi validateProduct ki request aayegi tb req.body mei kuchh hona chahiye body mei saaman jayega (name,img etc)
    const {error} = productSchema.validate({name,img,price,desc})   // {} iske andr vale object hain ,,jo bhi output milega vo error mei catch krenge 
    if(error){
        return res.render('error');
    }
    next();  // validateproduct chlne k baad isne kuchh galat return nhi kiya to next chlega
}

const validateReview = (req,res,next)=>{
    const {rating,comment} = req.body;
    const {error} = reviewSchema.validate({rating,comment})
    if(error){
        return res.render('error');
    }
    next();
}
const isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.flash('error' , 'please login first');
        return res.redirect('/login');
    }
    next();
}


const isSeller = (req,res,next)=>{
    if(!req.user.role){
        req.flash('error' , 'You donot have the permission to do that');
        return res.redirect('/products');
    }
    else if(req.user.role !== 'seller'){
        req.flash('error' , 'You donot have the permission to do that');
        return res.redirect('/products');
    }
    next();
}

const isProductAuthor = async(req,res,next)=>{
        let {id} = req.params; //product id
        let product = await Product.findById(id); //entire product
        if(!product.author.equals(req.user._id)){
            req.flash('error' , 'You are not the authorised user');
            return res.redirect('/products');
        }
        next();
}


module.exports = {isProductAuthor , isSeller , isLoggedIn , validateReview , validateProduct};
