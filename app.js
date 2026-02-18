const express = require('express');
const app = express();
const path = require('path');
const ejsMate = require('ejs-mate');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const mongoose = require('mongoose');
const User = require('./models/user');


app.set('view engine','ejs');
app.set('views', path.join(__dirname, 'views')); //to access the dir from outside 
app.use(express.urlencoded({ extended: true })); //to parse 
app.engine("ejs", ejsMate); // to use ejs files 
app.use(express.static(path.join(__dirname, "/public"))); // for static files


app.use(session({
    secret: "mysecret",
    resave: false,
    saveUninitialized: false
}));

app.use((req,res,next)=>{
    res.locals.currUser = req.session.userId || null;
    next();
});


mongoose.connect("mongodb://127.0.0.1:27017/chatroom")
.then(() => console.log("Connected to mongodb"))
.catch((err) => console.log(err));


app.listen(3000,()=>{
    console.log("App is listening to port 3000");
});

app.get("/", (req,res)=>{
    res.render('home');
});

app.get("/login", (req,res)=>{
    res.render("login.ejs");
});

app.get("/signup", (req,res)=>{
    res.render("signup.ejs");
});

app.post("/signup",async (req,res)=>{
    const {email,username,password} = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser =await  new User({
        email: email,
        username: username,
        password: hashedPassword
    });
    await newUser.save();
    req.session.userId = newUser._id;
    res.redirect("/");
});

app.post("/login", async(req,res)=>{
    const email = req.body.email;
    const password = req.body.password;
    const existUser = await User.findOne({email: email});
    if(!existUser){
       return res.status(400).send("No such user");
    };
    isMatch = await bcrypt.compare(password , existUser.password);
    if(!isMatch){
        return res.status(400).send("Credentials are incorrect");
    };
    req.session.userId  = existUser._id;
    res.redirect("/");
});

app.get("/logout", (req,res)=>{
    req.session.destroy();
    res.redirect("/login");
});