const express = require('express')
const router = express.Router()

const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const sanitizeHTML = require("sanitize-html")

const db = require('../db')

function randomDelay(min = 100, max = 300) {
    return new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (max - min + 1)) + min));
}
function delay() {
    const ms = Math.floor(Math.random() * 150) + 100
    return new Promise(resolve => setTimeout(resolve, ms))
}
const DUMMY_HASH = "$2b$12$I5E3Brk98VYpZUNw7EZpUeXRQK7s18fOvQZ4tQzoHKbF0zT5X6TYS"

router.route('/login')
.get((req,res) => {
    res.render('auth/login')
})
.post(async (req,res) => {
    let errors = []

    if (typeof req.body.username !== 'string') errors.push('Invalid Username')
    if (typeof req.body.password !== 'string') errors.push('Invalid Password')

    const username = typeof req.body.username === 'string' ? req.body.username.trim() : ''
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : ''

    if (!username) errors.push('Invalid Username/Password')
    if (!password) errors.push('Invalid Username/Password')

    if (errors.length) {
        bcrypt.compareSync(password || "", DUMMY_HASH)
        await delay()
        console.log('Errors: ', errors)
        return res.render('auth/login', { errors })
    }

    const userResult = db.prepare('SELECT * FROM users WHERE username = ?').get(username)

    const hashToCompare = userResult ? userResult.password : DUMMY_HASH

    const passwordMatch = bcrypt.compareSync(password, hashToCompare)

    if (!userResult || !passwordMatch) {
        await delay()
        console.log('Auth Error')
        return res.render('auth/login', { errors: ['Invalid Username/Password'] })
    }

    const loginToken = jwt.sign({
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
        username: userResult.username,
        userid: userResult.id
    }, process.env.JWTSECRET)

    res.cookie('loginCookie', loginToken, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 24
    })

    res.redirect('/')
})

router.route('/register')
.get((req,res) => {
    res.render('auth/register')
})
.post(async (req,res) => {
    let errors = []
    // Error Checking
    if (typeof req.body.username !== "string") req.body.username = "";
    if (typeof req.body.password !== "string") req.body.password = "";
    req.body.username = req.body.username.trim();

    if (!req.body.username || req.body.username.length < 3 || req.body.username.length > 10 || !/^[a-zA-Z0-9]+$/.test(req.body.username)) {
    errors.push("Invalid username or password.1");
    }
    if (!req.body.password || req.body.password.length < 5 || req.body.password.length > 70) {
    errors.push("Invalid username or password.2");
    }
    if(req.body.password !== req.body.confirmPassword) errors.push(`Confrimation Password doesn't Match`)
    // Username Taken Check
    const usernameStatement = db.prepare("SELECT * FROM users WHERE username = ?");
    const usernameCheck = usernameStatement.get(req.body.username);
    if (usernameCheck) {
    errors.push("Invalid username or password.");
    }
    // Time Numeration Protection
    await randomDelay();
    // Error Return
    if (errors.length) {
        console.log('Registry Error: ',errors)
    return res.render("auth/register", { errors });
    }
    // Password Encryption
    const salt = await bcrypt.genSalt(10);
    req.body.password = await bcrypt.hash(req.body.password, salt);
    // Account Creation
    const newUser = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run(req.body.username, req.body.password)
    const user = db.prepare('SELECT users.username,users.id FROM users WHERE id = ?').get(newUser.lastInsertRowid)

    // Cookie Handling
    const registerToken = jwt.sign(
        {
            exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
            username: user.username,
            userid: user.id
        },
        process.env.JWTSECRET
    )
    res.cookie("loginCookie", registerToken, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 24
    })
    res.redirect('/')
})

router.get("/logout",(req,res) => {
    res.clearCookie("loginCookie")
    res.redirect("/")
})

module.exports = router