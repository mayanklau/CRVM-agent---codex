const constant = require('../../../config/constant');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const helloController = require('./helloController');
const helloValidation = require('./validation');

router.get('/',
    helloController.sayHello
);

module.exports = {
    router: router
};