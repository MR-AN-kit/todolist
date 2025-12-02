
const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const _ = require("lodash");
// const date = require(__dirname + "/date.js")

const app = express();

// let items = [];
// let workItems = [];

app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({extended: true}));
app.use(express.static("public"))
mongoose.connect("mongodb://localhost:27017/todolistDB");

const itemsSchema = {
  name: {
    type: String,
    required: true
  }
};

const Item = mongoose.model("Item", itemsSchema);

const item1 = new Item({name: "Buy Food"});
const item2 = new Item({name: "Eat Food"});
const item3 = new Item({name: "Go School"});
const defaultItems = [item1, item2, item3];

const listSchema = ({
  name: String,
  items : [itemsSchema]
});

const List = mongoose.model("List", listSchema);

app.get("/", function(req, res){
  // res.send("Hello");
  // let day = date.getDate();
  
  Item.find()
  .then(foundItems => {
    if(foundItems.length === 0){
      Item.insertMany(defaultItems)
      .then(console.log ("3 items added."))
      .catch(err => console.log(err));
      res.render("/");
    }else{
      // console.log(foundItems);
      res.render("list", {listTitle: "Today", theItems: foundItems});
    }
  })
  .catch(err => console.log(err));

  // res.send();
});

app.get("/about" , (req, res) => {
  res.render("about");
});

app.get("/:customListName", (req,res)=>{
  const customListName = _.capitalize(req.params.customListName);
  
  List.findOne({name:customListName})
  .then(foundList=>{
    if(foundList){
      res.render("list", {listTitle: foundList.name, theItems: foundList.items});
    }else{
      const list = new List({
      name: customListName,
      items: defaultItems
      });

      return list.save().then(()=>{
        res.redirect("/" + customListName);
      });
    }
  })
  .catch(err=>console.log(err));

});

app.post("/delete", (req,res)=>{
  const checkedItemId = req.body.checkbox;
  const listName = req.body.listName;
  Item.findByIdAndDelete(checkedItemId)
  .then(() => {
      if(listName === "Today"){
      console.log("Item removed Successfully");
      res.redirect("/");
      } else {
        List.findOneAndUpdate(
          {name: listName},
          {$pull: {items: {_id: checkedItemId}}}
        )
        .then(() => res.redirect("/" + listName))
        .catch(err => console.log(err));
      };
    })
    .catch(err => console.log(err));
  });

app.post("/", (req, res) => {
  const itemName = req.body.newItem;
  const listName = req.body.list;
  
  const item = new Item({
    name: itemName
  });

  if(listName === "Today"){
    item.save();
    res.redirect("/");
  } else {
    List.findOne({name: listName})
    .then(foundList=>{
      foundList.items.push(item);
      foundList.save();
      res.redirect("/" + listName);
    });
  }

  // res.redirect("/");
  // console.log(item);
});





const PORT = 3000;
app.listen(PORT, function(){
  console.log(`Server started at port ${PORT}`);
});
