const express = require("express");
const app = express();

const fs = require("fs");
const path = require("path");
app.use(express.json());

const filePath = path.resolve("./users.json");
const readUsers = () => {
    const data = fs.readFileSync(filePath, { encoding: "utf-8" });
    return JSON.parse(data);
};

const writeUsers = (users) => {
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
};


// 1- POST 

app.post("/signup", (req, res) => {
    const users = readUsers();
    const body = req.body;

    const { email } = body;
    const user = users.find(u => u.email === email);

    if (user) {
        return res.status(409).json({ message: "Email Already EXISTS" });
    }

    users.push(body);
    writeUsers(users);

    res.status(201).json({ message: "User Added Successfully" });
});


// 2- PATCH - UPDATE AGE BY ID

app.patch("/updateUser/:id", (req, res) => {
    const users = readUsers();
    const { id } = req.params;
    const { age } = req.body;

    const user = users.find(u => u.id == id);

    if (!user) {
        return res.status(404).json({ message: "User ID NOT FOUND" });
    }

    user.age = age;
    writeUsers(users);

    res.status(200).json({ message: "User Age Updated Successfully" });
});


// 3-  DELETE USER BY ID

app.delete("/delete/:id", (req, res) => {
    const users = readUsers();
    const { id } = req.params;

    const userIndex = users.findIndex(u => u.id == id);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User ID NOT FOUND" });
    }

    users.splice(userIndex, 1);
    writeUsers(users);

    res.status(200).json({ message: "User Deleted Successfully" });
});

// 4- GET USER BY NAME
app.get("/user/getByName", (req, res) => {
    const { name } = req.query;

    const users = readUsers();
    const user = users.find(u => u.name === name);

    if (!user) {
        return res.json({ message: "User name not found." });
    }

    res.json(user);
});



// 5-  GET ALL USERS

app.get("/user", (req, res) => {
    const users = readUsers();
    res.status(200).json({ users });
});



// 6- filter
app.get("/user/filter", (req, res) => {
    const minAge = Number(req.query.minAge);

    const users = readUsers();
    const filteredUsers = users.filter(u => u.age >= minAge);

    if (filteredUsers.length === 0) {
        return res.json({ message: "no user found" });
    }

    res.json(filteredUsers);
    });


// 7-  GET USER BY ID

app.get("/dataById/:id", (req, res) => {
    const users = readUsers();
    const { id } = req.params;

    const user = users.find(u => u.id == id);

    if (!user) {
        return res.status(404).json({ message: "User ID NOT FOUND" });
    }

    res.status(200).json(user);
});





app.use((req, res) => {
    res.status(404).send("Invalid URL or Method");
});

const port = 3000;
app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
app.on("error", (err) => {
    if (err.code == "EADDRINUSE") {
        ++port
        app.listen(port);
    }
});
