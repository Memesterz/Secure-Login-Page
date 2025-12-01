const express = require('express')
const router = express.Router()
const db = require('../db')

router.get('/',(req,res) => {
    if (req.user) {
        res.render('index', {user: req.user})
    } else {
        res.render('index')
    }
})

module.exports = router