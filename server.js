const path = require('path');
const express = require('express');
const bodyparser = require('body-parser');
const app = express();
const ejs = require('ejs');
const mysql = require('mysql2');
const multer = require('multer');
//Create connection
const conn = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'myorg'
});
 
//connect to database
conn.connect((err) =>{
  if(err) throw err;
  console.log('Mysql Connected...');
});


app.set('view engine', 'ejs');
app.set('views',path.join(__dirname,'views'));

app.use(bodyparser.urlencoded({extended:false}));
app.use(bodyparser.json());


app.use('/myasset',express.static(__dirname + '/public'));
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

x=""
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
      cb(null, 'uploads');
  },
  filename: (req, file, cb) => {
         x=Date.now() + path.extname(file.originalname)
         console.log("filename = "+x)
          cb(null, x);
  }
});
const fileFilter = (req, file, cb) => {
  if (file.mimetype == 'image/jpeg' || file.mimetype == 'image/png') {
      cb(null, true);
  } else {
      cb(null, false);
  }
}
const upload = multer({ storage: storage, fileFilter: fileFilter });





//route for homepage
app.get('/',(req, res) => {
 let sql = "SELECT * FROM product";
  let query = conn.query(sql, (err, mydata) => {
    if(err) throw err;
    res.render('viewproducts',{results: mydata});
  });
  
  });
//route for services
app.get('/add',(req, res) => {
 
 
res.render("add");
  });
//route for about          for multiple images
//app.post('/saveproduct', upload.array("image"), (req, res, next) => {



app.post('/saveproduct', upload.single("image"), (req, res, next) => {


let sql = "insert into product(product_name,product_price,p_date,image) values('"+req.body.t1+"',"+req.body.t2+",'"+req.body.t3+"','"+x+"')";
console.log(sql);
 let query = conn.query(sql, (err, mydata) => {
    if(err) throw err;
   res.render("add");
  });
  
   console.log("going to save values");

  });

app.get('/deleteproduct/:id',(req, res) => {
  const id=req.params.id;
   console.log("going to delete values"+id);
let sql = "delete FROM product where id="+id;
  let query = conn.query(sql, (err, mydata) => {
    if(err) throw err;
     res.redirect("/");
});
  });
app.get('/editproduct/:id',(req, res) => {
  const id=req.params.id;
   console.log("going to edit values"+id);
let sql = "select * from product where id="+id;
  let query = conn.query(sql, (err, mydata) => {
    if(err) throw err;
     res.render('editproduct',{results: mydata});
});
  });

app.post('/updateproduct',(req, res) => {
 
let sql = "update product set product_name='"+req.body.t1+"', product_price="+req.body.t2+" where id="+req.body.myid;
console.log(sql);
 let query = conn.query(sql, (err, mydata) => {
    if(err) throw err;
    res.redirect("/");
  });
  
   console.log("going to save values");

  });



//server listening
app.listen(8000, () => {
  console.log('Server is running at port 8000');
});