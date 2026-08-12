const express =require('express');
const app=express();
const path=require('path');
const mongoose = require("mongoose");
const seedDB=require("./seed");
const ejsMate=require('ejs-mate');
const methodOverride = require('method-override')
const flash = require('connect-flash');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/User');


if(process.env.NODE_ENV !=='production'){
  require('dotenv').config();
}

const productRoutes = require('./routes/product') // router export k liye
const reviewRoutes = require('./routes/review')
const authRoutes = require('./routes/auth')
const cartRoutes = require('./routes/cart')
const productApi = require('./routes/api/productapi');
const paymentRoutes = require('./routes/payment');  

const dbURL=process.env.dbURL || 'mongodb://127.0.0.1:27017/sam-shop-app';
mongoose.connect(dbURL)
//mongoose.connect('mongodb://127.0.0.1:27017/sam-shop-app')
.then(()=>{
    console.log("DB connected successfully");
})
.catch((error)=>{
    console.log("DB error");
    console.log(error)
})


//session
let configSession = {
    secret: 'keyboard cat',         
    resave: false,                  
    saveUninitialized: true, 
    cookie: { 
        httpOnly: true ,
        expires: Date.now() + 24*7*60*60*1000 , 
        maxAge:24*7*60*60*1000
    }       
}

app.engine('ejs',ejsMate); // app.engine ejs ko ejsMate read krega ,yaha pr ejs ko set kiya hai ejsMate ne
app.set('view engine','ejs') // yaha pr view engine ko ejs read krega 
app.set('views',path.join(__dirname,'views')) // view folder
app.use(express.static(path.join(__dirname,'public'))); //public folder
app.use(express.urlencoded({ extended: true }))
app.use(methodOverride('_method'));
app.use(session(configSession));
app.use(flash());// locals storage bna rhe hain ,chlega to thik,vrna next middleware pr chle jao
// passport vaali
app.use(passport.initialize()); // initialize taki passport ki cheejo ko use kr paye 
app.use(passport.session()); // session taki localy store kr paye,taki session k andr yaad rakh paye
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req,res,next)=>{
    res.locals.currentUser = req.user; // is middleware se directly access kr skte hain ki current user hai ya nhi
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
})

// PASSPORT WAALI
passport.use(new LocalStrategy(User.authenticate()));

//seeding dummy database
if (process.env.NODE_ENV !== 'production' || process.env.SEED_DB === 'true') {
  seedDB();
}
app.get('/', (req, res) => {
  res.render('home');
});

app.use(productRoutes); // so that here incoming require ke liye path check kiya jaye
app.use(reviewRoutes);  //so that harr incoming request ke liye path check kiya jaae
app.use(authRoutes);    //so that harr incoming request ke liye path check kiya jaae
app.use(cartRoutes);  //so that harr incoming request ke liye path check kiya jaae
app.use(productApi);
app.use(paymentRoutes); 

const PORT = process.env.PORT || 8080;
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;