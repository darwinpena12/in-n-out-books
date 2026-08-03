/**
 * Name: Darwin Pena Cabrera
 * Date: June 25. 2026
 * File Name: app.js
 * Description: Server setup for the In-N-Out-Books API application.
 */

const express = require("express");
const createError = require("http-errors");
const books = require("../database/books");
const bcrypt = require("bcryptjs");
const users = require("../database/users");
const Ajv = require("ajv");
const ajv = new Ajv();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// JSON Schema for password reset validation
const verifySecurityQuestionsSchema = {
  type: "object",
  properties: {
    securityQuestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          answer: {
            type: "string"
          }
        },
        required: ["answer"],
        additionalProperties: false
      }
    }
  },
  required: ["securityQuestions"],
  additionalProperties: false
};

app.get("/",async(req, res, next)=>{

  //HTML content for the landing page
  const html =`
    <html>
      <head>
        <title>In-N-Out-Books</title>
        <style>
          body {
            background: #f5f5f5;
            color: #333;
            font-family: Arial, sans-serif;
            margin:0;
            padding:0;
          }

          .container {
            width: 60%;
            margin: 50px auto;
            text-align: center;
          }

          h1 {
            color: #0077ff;
          }

          h2 {
            color: #000000;
          }

          h1, h2 {
            text-align: center;
            font-family: "times-new-roman", serif;
          }

          .book-card {
            background: white;
            border: 2px solid #0077ff;
            border-radius: 10px;
            padding: 20px;
            margin: 20px;
          }

          footer {
            margin-top: 35px;
            color: #000000;
          }
          section {
          background: white;
          padding: 20 px;
          margin: 20 px;
          border-radius: 10px;
          }
          main {
          border: 2px solid #0077ff;
          }
        </style>
      </head>

      <body>
        <div class="container">
          <header>
            <h1> Welcome to In-N-Out Books</h1>
            <h2> The only online library that you need</h2>
          </header>

          <br />

          <main>
            <section>
              <div class="book-card">
                <h3> Keep all your books in one place </h3>

                <p> Welcome to In-N-Out Books the place where you can organize all your books in one simple location that allows you to enjoy your hobby. </p>
              </div>
            </section>

            <section>
              <h2> Top Selling Books </h2>
                <article>
                  <h3> The 48 Laws of Power </h3>
                  <p> Author: Robert Greene </p>
                </article>

                <article>
                  <h3> The laws of Human Nature </h3>
                  <p> Author: Robert Greene </p>

                </article>

                <article>
                  <h3> The Art of Seduction </h3>
                  <p> Author: Robert Greene </p>

                </article>
              <section>

                <h2> Hours of Operations </h2>

                <p> Monday - Friday: 8:00 AM to 8:00 PM
                <br>
                Saturday - Sunday: Closed
                </p>

              </section>

              <section>
                <h2> Contact Information </h2>

                <p> Email: In-N-Out-Books@libraryonline.com
                <br>
                Phone: (123) - 456 - 7789
                </p>
              </section>



          </main>

          <footer>
            <p> Welcome to your online library</p>
          </footer>

        </div>
      </body>
    </html>
  `;
  res.send(html);
});

// Get endpoint that returns all books from the mock database

app.get("/api/books", async (req, res, next)=>{
  try{
    const allBooks = await books.find();

    console.log("All books: ", allBooks);

    res.send(allBooks);
  }catch(err){
    console.error("Error: ", err.message);
    next(err);
  }
});

// Get endpoint that returns a single book by its id
app.get("/api/books/:id", async (req, res, next)=>{
  try{
    let { id } = req.params;

    id = parseInt(id);

    // Validate that the id is a number
    if(isNaN(id)){
      return next(createError(400, "Input must be a number"));
    }

    const book = await books.findOne({ id: id});
    console.log("Book: ", book);
    res.send(book);
  }catch(err){
    console.error("Error: ", err.message);
    next(err);
  }
});

// POST method to add a new book to the mock database

app.post("/api/books", async(req, res, next)=>{
  try{
    const newBook = req.body;

    const expectedKeys = ["id", "title", "author"];
    const receivedKeys = Object.keys(newBook);

    // Validate that the title exist and the other keys
    if(!receivedKeys.every(key => expectedKeys.includes(key)) || receivedKeys.length !== expectedKeys.length){
      console.error("Bad Request: Missing keys or extra keys", receivedKeys);
      return next(createError(400, "Bad Request"));
    }
    const result = await books.insertOne(newBook);
    console.log("Result: ", result);
    res.status(201).send({ id: result.ops[0].id});
  }catch(err){
    console.error("Error: ", err.message);
    next(err);
  }
});


// DELETE method to remove a book from the mock database

app.delete("/api/books/:id", async(req, res, next)=>{
  try{
    const { id } = req.params;
    const result = await books.deleteOne({ id: parseInt(id) });
    console.log("Delete Result: ", result);
    res.status(204).send();
  }catch(err){

    if(err.message ==="No matching item found"){
      return next(createError(404, "Book not found"));
    }
    console.error("Error: ", err.message);
    next(err);
  }
});

// PUT method to update an existing book by using its ID

app.put("/api/books/:id", async(req, res, next)=>{
  try{
    let { id } =  req.params;
    let book = req.body;

    id = parseInt(id);

    // Validate that the id is a number
    if(isNaN(id)){
      return next(createError(400, "Input must be a number"));
    }

    // Validate that required fields exist

    const expectedKeys = ["title", "author"];
    const receivedKeys = Object.keys(book);

    if(!receivedKeys.every(key => expectedKeys.includes(key)) || receivedKeys.length !== expectedKeys.length){
      console.error("Bad Request: Missing keys or extra keys", receivedKeys);
      return next(createError(400, "Bad Request"));
    }

    const result = await books.updateOne({ id: id }, book);
    console.log("Result: ", result);
    res.status(204).send();
  }catch(err){
    if(err.message === "No matching item found"){
      console.log("Book not found", err.message);
      return next(createError(404, "Book not Found"));
    }

    console.error("Error: ", err.message);
    next(err);
  }
});

// POST endpoint to authenticate a user

app.post("/api/login", async(req, res, next)=>{
  try{
    const { email, password } = req.body;

    // validate that both email and password exist
    if(!email || !password){
      return next(createError(400, "Bad Request"));
    }
    // Find user with the email

    const user = await users.findOne({ email: email});
    // if the email was not found

    if(!user){
      return next(createError(401, "Unauthorized"));
    }

    // Compare entered password with the hashed password

    const passwordMatch = bcrypt.compareSync(password, user.password);

    if(!passwordMatch){
      return next(createError(401, "Unauthorized"));
    }

    res.status(200).send({message: "Authentication successful"});
  }catch(err){
    console.error("Error: ", err.message);
    next(err);
  }
});

// Post endpoint to verify security questions

app.post("/api/users/:email/verify-security-question", async(req, res, next)=>{
  try{
    const { email } = req.params;
    const { securityQuestions } = req.body;

    // AJV validation
    const validate = ajv.compile(verifySecurityQuestionsSchema);
    const valid = validate(req.body);

    if(!valid){
      console.error("Bad Request: Invalid request body", validate.errors);
      return next(createError(400, "Bad Request"));
    }

    // Find user in the mock database

    const user = await users.findOne({ email: email });

    // Comparing submitted answer with save answers
    if(
      securityQuestions[0].answer !== user.securityQuestions[0].answer ||
      securityQuestions[1].answer !== user.securityQuestions[1].answer ||
      securityQuestions[2].answer !== user.securityQuestions[2].answer
    ){
      console.error("Unauthorized Security questions do not match");
      return next(createError(401, "Unauthorized"));
    }

    res.status(200).send({ message: "Security questions successfully answered"});

  }catch(err){
    console.error("error: ", err.message);
    next(err);
  }
});

// catch 404 and forward to error handler
app.use(function(req, res, next){
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next){
  res.status(err.status || 500);

  res.json({
    type:'error',
    status: err.status,
    message: err.message,
    stack: req.app.get('env') ==='development'?err.stack : undefined
  });
});

module.exports = app;