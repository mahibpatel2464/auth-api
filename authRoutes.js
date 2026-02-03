const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


router.post("/signup", async(req,res)=>{
    try{

        const {name,email,password} = req.body;

        let user = await User.findOne({email});
        if(user){
            return res.status(400).json({msg:"User already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        const token = jwt.sign(
            {id:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        );

        res.json({
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email
            }
        });

    }catch(err){
        res.status(500).json({error:err.message});
    }
});

router.post("/login", async(req,res)=>{
    try{

        const {email,password} = req.body;

        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({msg:"Invalid Credentials"});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({msg:"Invalid Credentials"});
        }

        const token = jwt.sign(
            {id:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        );

        res.json({
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email
            }
        });

    }catch(err){
        res.status(500).json({error:err.message});
    }
});

module.exports = router;

const auth = require("../middleware/authMiddleware");

router.get("/profile", auth, async(req,res)=>{
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
});

