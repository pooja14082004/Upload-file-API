const jwt = require("jsonwebtoken");

const token = jwt.sign(
    {
        userId: 101,
        name: "Authorized User",
        role: "admin"
    },
    "my-secret-key",   // secret key
    { expiresIn: "1d" }
);

console.log("JWT Token:\n", token);
