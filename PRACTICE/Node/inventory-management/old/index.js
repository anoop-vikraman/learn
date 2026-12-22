const express = require("express")
const mongoose = require("mongoose")
const { add } = require("./utility/add")


const app = express()
const port = 3000


app.get("/", (req, res) => {
    res.send("hello world")
})


app.get("/about", (req, res) => {
    req.send("About page")
})

app.get("/home", (req, res) => {
    req.send("home page")
})

app.get("/add", (req, res) => {
    res.send(add(2, 3))
})

app.listen(port, () => { console.log(`This is port${port}`) })



// So basically here we are listening to port 3000 using the listen function 
// we also created a get. end point so that we can see the avlue in the browser
//now the issues is that even though i change and save the message int he get it wont update. we have to close the server and open
// so i need nodemon to do just this so : npm i nodemon

// The following should be done:
//- Create a mongo DB account. and copy the connection url and make the network accessible to all:DONE
//- add dotenv module to the app and add the conenction url and password there : DONE
//- Add git ignore for the env file :DONE
//- create an api that accepts two numbers usess a utility funtion from a module called math to find the sum of the two numbers and display the result in the page

//Section3:
//Create a conenction wih mongo db and test it
// Create a post request, create the schema for the data, create the model for the data, use it to create the post request
//Try ut the post request using postman and check whether the data has been added to the db
//Create get request to get the list of the added nooks and also a book by id
//Create a delete request that receives the id and deletess the data
// Try put and patch for updating the data
//Try moving the routes to another file: use router from express
//Try to create a separate model file for this as well

