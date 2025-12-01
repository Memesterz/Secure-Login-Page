require('dotenv').config()

const express = require('express')
const app = express()
const PORT = 3000

const path = require('path');

const cookieParser = require("cookie-parser")

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }))
app.use(express.static("public"))
app.use(cookieParser())

const db = require('./db')

const csrfMiddleware = require('./middleware/csrf')
const authMiddleware = require('./middleware/auth')

app.use(csrfMiddleware)
app.use(authMiddleware)

const authRoutes = require('./routes/authRoutes')
const indexRoutes = require('./routes/indexRoutes')

app.use('/auth', authRoutes)
app.use('/', indexRoutes)

app.listen(PORT, () => {
    console.log(`Listening on PORT ${PORT}`)
})