const app = require("../src/app");
const request = require("supertest");

describe("Chapter 3: API Tests", ()=>{
  // Test that the GET method returns an array of books
  it("should return an array of books", async()=>{
    const res = await request(app).get("/api/books");

    expect(res.statusCode).toEqual(200);
    expect(res.body).toBeInstanceOf(Array);

    // Verify that each book has all the required properties
    res.body.forEach((book)=>{
      expect(book).toHaveProperty("id");
      expect(book).toHaveProperty("title");
      expect(book).toHaveProperty("author");
    });
  });

  // Test that the GET method returns a single book
  it("should return a single book", async()=>{
    const res = await request(app).get("/api/books/1");

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("id", 1);
    expect(res.body).toHaveProperty("title", "The Fellowship of the Ring");
    expect(res.body).toHaveProperty("author", "J.R.R. Tolkien");
  });

  // Test that the API return a 400 error when typing an id that is not a number
  it("should return a 400 error if the id is not a number", async()=>{
    const res = await request(app).get("/api/books/foo");

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toEqual("Input must be a number");
  });

});

describe("Chapter 4: API Tests", ()=>{

  // Test the POST method when adding a new book
  it("should return a 201 status code when adding a new book", async()=>{

    const res = await request(app).post("/api/books").send({
      id:99,
      title: "The Great Gatsby",
      author: "F.Scott Fitzgerald"
    });

    expect(res.statusCode).toEqual(201);
  });

  // Test if the POST method rejects a book with no title

  it("should return a 400 status code when adding a new book with missing title", async()=>{
    const res = await request(app).post("/api/books").send({
      id: 100,
      author: "Unknown author"
    });

    expect(res.statusCode).toEqual(400);
  });

  // Test if the DELETE method removes a book
  it("should return a 204 status code when deleting a book", async()=>{

    const res = await request(app).delete("/api/books/99");

    expect(res.statusCode).toEqual(204);

  });
});

describe("Chapter 5: API Tests", ()=>{
  //The the PUT method when updating an existing book
  it("should update a book and return a 204 status code", async()=>{

    const res = await request(app).put("/api/books/1").send({
      title: "The Fellowship of the Ring",
      author: "J.R.R. Tolkien"
    });

    expect(res.statusCode).toEqual(204);
  });

  // Test if the PUT method reject a non-numeric id

  it("should return a 400 status code when using a non-numeric id", async()=>{

    const res = await request(app).put("/api/books/foo").send({
      title: "Test Book",
      author: "Test Author"
    });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toEqual("Input must be a number");
  });

  // Test if the PUT method reject a book with a missing title

  it("should return a 400 status code when updating a book with a missing title", async()=>{

    const res = await request(app).put("/api/books/1").send({
      author: "J.R.R. Tolkien"
    });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toEqual("Bad Request");
  });
});

describe("Chapter 6: API Tests", ()=>{

  // Test if the login was successful
  it("should log a user in and return a 200 status code with authentication successful message", async()=>{
    const res = await request(app).post("/api/login").send({
      email: "harry@hogwarts.edu",
      password: "potter"
    });

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toEqual("Authentication successful");

  });

  // Test if the password is incorrect
  it("should return a 401 status code with Unauthorized message when logging in with incorrent credentials", async()=>{

    const res = await request(app).post("/api/login").send({
      email: "harry@hogwarts.edu",
      password: "penacabrera"
    });

    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toEqual("Unauthorized");
  });

  // Test if the password or the email were missing

  it("should return a 400 status code with Bad Request message when missing email or password", async()=>{
    const res = await request(app).post("/api/login").send({
      email: "harry@hogwarts.edu"
    });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toEqual("Bad Request");

    const res2 = await request(app).post("/api/login").send({
      password: "potter"
    });

    expect(res2.statusCode).toEqual(400);
    expect(res2.body.message).toEqual("Bad Request");
  });
});

describe("Chapter 7: API Test", ()=>{
  it("should return a 200 status code with a message of 'Security questions successfully answered'", async()=>{

    const res = await request(app).post("/api/users/harry@hogwarts.edu/verify-security-question").send({
      securityQuestions:[
        { answer: "Hedwig" },
        { answer: "Quidditch Through the Ages" },
        { answer: "Evans" }
      ]
    });

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toEqual("Security questions successfully answered");
  });

  it("should return a 400 status code with a message of 'Bad Request' when the request body fails ajv validation", async()=>{

    const res = await request (app).post("/api/users/harry@hogwarts.edu/verify-security-question").send({
      securityQuestions:[
        { answer: "hedwig", question: "What is your pet's name"},
        { asnwer: "Quidditch Through The Ages"}
      ]
    });

    expect(res.statusCode).toEqual(400);
    expect(res.body.message).toEqual("Bad Request");
  });

  it("should return a 401 status code with a message of 'Unauthorized' when the security questions are incorrect", async()=>{
    const res = await request(app).post("/api/users/harry@hogwarts.edu/verify-security-question").send({
      securityQuestions:[
        { answer: "Fluffy" },
        { answer: "Quidditch Through the Ages"},
        { answer: "Evans"}
      ]
    });

    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toEqual("Unauthorized");
  });
});