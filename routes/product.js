const express=require('express');
//const Product = require('../models/Product'); // ye na bhi likho to get k andr Product likhne se Automatically require likh jata hai 
const Product=require('../models/Product') // using require fetch data from Product's model
const router=express.Router() //mini instance
const {validateProduct,isLoggedIn,isSeller, isProductAuthor} = require('../middleware');
//const productController = require('../controllers/product');

// without await,async mongoose,function ki chaining ho jate hai

//to show all the products
router.get('/products',async(req,res)=>{
    try{
        let products=await Product.find({}) // ye only Product likhne se ooper Product require khudse automatically likh jata hai aur yaha agr  Product.find() likha to (mongoose always return promise)ye Promise return krega isse bachne k liye async,await use ,,{} iska mtlb empty object hai 
    res.render('products/index',{products}); // {products} is index mei variable ka output daal diya (let products ka output)
       // render krte time index mei kuchh dikhana hai to kuchh bhejna bhi pdega to hum object bhejte hain,bhejenge kese pehle database se nikalenge ,nikalane k liye model ki help leni hogi ,to product k model k andr se niklega db,require krenge product model ko
      // yaha ka sara data gya index.ejs file k andr
    }
    catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})


// to show the form for new product
router.get('/product/new',(req,res)=>{
 
   try{
        res.render('products/new');   //form pr le jayenge jo new.ejs mei hai 
    }
    catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})

// to actually add the product
router.post('/products',validateProduct,isLoggedIn,isSeller, async(req,res)=>{
    try{
   let {name,img,price,desc} = req.body;
   await Product.create({name,img,price,desc,author:req.user._id}); // Product ek database hai jo ki promise return krega time lega isliye async function ,await Product
   req.flash('success' , 'Product added successfully');
   res.redirect('/products'); // redirect mtlb hota hai get request pr jana
    }
     catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})

// to show a particular product
router.get('/products/:id',async(req,res)=>{
    try{
    let {id}=req.params; //ye id milegi req.params se
    let foundProduct = await Product.findById(id).populate('reviews');
    res.render('products/show' , {foundProduct , msg:req.flash('msg')}) // is msg naam se ek aur object mil jayrga kaha milega show page mei
    // res.render('products/show',{foundProduct})  // product show k liye render krenge
    }
    catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})

// form to edit the product
router.get('/products/:id/edit' , async(req,res)=>{
    let {id} = req.params;
    let foundProduct = await Product.findById(id);
    res.render('products/edit' , {foundProduct})
})

// to actually edit the data in db
router.patch('/products/:id' , async(req,res)=>{
    try{
    let {id} = req.params;
    let {name , img , price , desc} = req.body;
    await Product.findByIdAndUpdate( id , {name , img , price , desc}  )
    req.flash('success' , 'Product edited successfully');
        res.redirect(`/products/${id}`);
    }
    catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})


// to delete a product
router.delete('/products/:id' ,isLoggedIn,isProductAuthor, async(req,res)=>{
    try{
        let {id} = req.params; // id kaha se aayegi req.params se
    const product = await Product.findById(id); // id ko find krenge model findbyId se

    // for(let id of product.reviews){
    //     await Review.findByIdAndDelete(id); // aasan vala method review delete kro jis product ko delete krna hai uska pehle review delete then product delete
                            // iske liye product ka array delete krenge,array k ek ek element ko delete krenge array ka mtln loop ,poora array delete nhi krenge ek particular product k array elemnt uda do
    // }

    await Product.findByIdAndDelete(id);
    req.flash('success' , 'Product deleted successfully');
    res.redirect('/products');
    }
    catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})

module.exports=router;  // app.js mei chlane k liye export kiya hai pehle app.js file chlegi uske baad baki sari files chlegi

