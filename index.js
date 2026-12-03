const bcrypt=require("bcrypt");
const express = require("express");
const { UserModel, TodoModel } = require("./db");
const { auth, JWT_SECRET } = require("./auth");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const {z}=require("zod");
mongoose.connect("mongodb+srv://sawarnitiwari05_db_user:ZnbgZRhjDlLFtUc1@cluster0.5k6jicx.mongodb.net/todo-app-week-7");

const app = express();
app.use(express.json());

app.post("/signup", async function(req, res) {
    const requireBody=z.object({
        email: z.string().min(3).max(100).email(),
        password: z.string().min(8).max(30).regex(/[^A-Za-z0-9]/),
        name: z.string().min(3).max(100)
    })
   // const parseData=requireBody.parse(req.body);
    const parseDataWithSuccess=requireBody.safeParse(req.body);
    if(!parseDataWithSuccess.success){
        res.json({
            message:"incorrect format",
            error:parseDataWithSuccess.error
        })
        return
    }
    // input validation
    const email = req.body.email; //string
    const password = req.body.password; //string
    const name = req.body.name; //string
    let errorThrown=false; 
    try{
    const hashedPassword=await bcrypt.hash(password,5);
    console.log(hashedPassword);

    await UserModel.create({
        email: email,
        password: hashedPassword,
        name: name
    });}catch(e){
        res.json({
            message:"user already exists with this emailid"
        })
        errorThrown=true;
    }
    if(!errorThrown){
    res.json({
        message: "You are signed up"
    })
}  
});


app.post("/signin", async function(req, res) {
    const email = req.body.email;
    const password = req.body.password;

    const response = await UserModel.findOne({
        email: email,
        
    });
    if(!response){
        res.status(403).json({
            message:"user does not exist in our db"
        })
        return
    }
    const passwordMatch= await bcrypt.compare(password,response.password);
    if (passwordMatch) {
        const token = jwt.sign({
            id: response._id.toString()
        }, JWT_SECRET);

        res.json({
            token
        })
    } else {
        res.status(403).json({
            message: "Incorrect creds"
        })
    }
});


app.post("/todo", auth, async function(req, res) {
    const userId = req.userId;
    const title = req.body.title;
    const done = req.body.done;

    await TodoModel.create({
        userId,
        title,
        done
    });

    res.json({
        message: "Todo created"
    })
});


app.get("/todos", auth, async function(req, res) {
    const userId = req.userId;

    const todos = await TodoModel.find({
        userId
    });

    res.json({
        todos
    })
});

app.listen(3000);