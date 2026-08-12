const express = require('express');
const passport = require('passport');
const router = express.Router() //mini instance
const User = require('../models/User');

//  to show the form of signup
router.get('/register' , (req,res)=>{
    res.render('auth/signup');
})

// actually want to register a user in my DB
router.post('/register' , async(req,res)=>{
    try{
    
        let {email,password,username,role} = req.body;
        const user = new User({email,username,role});
        const newUser = await User.register(user , password );
        // res.redirect('/login');
        req.login( newUser , function(err){
            if(err){return next(err)}
            req.flash('success' , 'welcome,you are registered successfully');
            return res.redirect('/products');
        // res.send(newUser);
        })
        // })
        
    }
    catch(e){
        req.flash('error' , e.message);
        //return res.redirect('/signup');
        return res.redirect("/register");
    }
})

// to get login form
router.get('/login' , (req,res)=>{
    res.render('auth/login');
})

// to actually login via the db
router.post('/login',   // pehle path jata hai but yaha pehle authenticate hoga 
    passport.authenticate('local', {          // peehle login jayega tb authenticate krenge , passport ko authenticate jb kr payemge jb ooper require kremge passport ko use local startegy,fail hone pr firse login request
        failureRedirect: '/login', 
        failureMessage: true 
    }),
    async (req,res)=>{
        // console.log(req.user,'sam');
        req.flash('success' , 'welcome back')
        res.redirect('/products');   // login krne vale ko product nazar aa jyae
})

// logout
//logout route 
router.get("/logout", (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err);

    // Save flash message before destroying session
    req.flash("success", "Goodbye!");

    // Destroy session and redirect
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  });
});


module.exports = router;

