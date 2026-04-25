const express = require("express");
const cors=require("cors");
const mongoose=require("mongoose");
const multer=require("multer");
const app=express();
app.use(cors());
app.use(express.json());//middleware
app.use("/uploads", express.static("uploads"));//Makes uploads folder publicly accessible


//day5
const storage=multer.diskStorage({
    destination:function(req,file,cb){
        cb(null,"uploads/");
    },
    filename:function(req,file,cb){
        cb(null,Date.now()+"-"+file.originalname);
    }
});
const upload=multer({storage: storage});//upload is a multer instance used to handle file uploads based on storage configuration
//like upload.single
//storage = rules  
//upload = worker following rules
//day3

mongoose.connect("mongodb+srv://palakdwivedi32519_db_user:12345@cluster0.efz4abr.mongodb.net/?appName=Cluster0")
.then(()=>{
  console.log("MongoDB connected successfully");
})
.catch((error)=>{
    console.log("Error connecting: ",error);
});

//day2
// let stages=[];//temporary storage

app.get("/",(req,res)=>{
    res.send("Server is running..");
});

const stageSchema=new mongoose.Schema({
    description: String,
    date: String,
    file: String
});
//model
const Stage = mongoose.model("Stage",stageSchema);

//POST API (adding-stage when frontend sends req)
app.post("/add-stage",upload.single("file"),async(req,res)=>{
    try{
    const {description,date}=req.body;//destructing

    const newStage=new Stage({
        description: description,
        date: date,
        file:req.file.filename
    });
    await newStage.save();
    // stages.push(newStage);

    res.json({
        message:"Stage added successfully",
        data: newStage
    })
}
catch(error){
   res.json({
    message:"Error adding stage"
   })
}
})

app.get("/stages",async(req,res)=>{
    const allStages=await Stage.find().sort({ date: 1 });;
    res.json(allStages);
    // res.json(stages);
});

//day4
//CRUD
app.delete("/delete-stage/:id",async(req,res)=>{
    const id=req.params.id;
    await Stage.findByIdAndDelete(id);
    res.json({
        message: "Stage deleted successfully"
    });
});

app.put("/update-stage/:id",async(req,res)=>{
    const id = req.params.id;
    const {description,date}=req.body;
    const updatedStage=await Stage.findByIdAndUpdate(id,
        {
         description: description,
         date:date
    },
    {new:true}
);
res.json({
    message:"Stage updated successfully",
    data: updatedStage
})
})



app.listen(5000,()=>{
    console.log("Server started on port 5000");
});

///sign-up page for first user