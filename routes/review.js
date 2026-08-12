const express = require('express');
const router = express.Router() //mini instance
const Product = require('../models/Product')
const Review = require('../models/Review')
const {validateReview} = require('../middleware');


router.post('/products/:id/review' , async(req,res)=>{
    try{
        let {id} = req.params;
        let {rating,comment} =req.body;
        const product = await Product.findById(id);
        const review = new Review({rating,comment});

        product.reviews.push(review);
        // await review.save();
        // await product.save();
        review.save();
        product.save();
        req.flash('success','Review added successfully') // ye redirect kr rha hai or kaha,ek flash mssg dala screen pr dikha , ten screen chnage mssg gayab, redirect kr rhe hain to prductid mei ddikhega
        res.redirect(`/products/${id}`); // this redirect return at particular  product
    }
    catch(e){
        res.status(500).render('error' , {err:e.message});
    }
})



module.exports = router;
