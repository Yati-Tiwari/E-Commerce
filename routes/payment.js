const express = require('express');
const router = express.Router();
const jsSHA = require('jssha');
const { v4: uuid } = require('uuid');
const { isLoggedIn } = require('../middleware');



router.post('/payment_gateway/payumoney', isLoggedIn, async (req, res) => {
    req.body.txnid = uuid();
    req.body.email = req.user.email;
    req.body.firstname = req.user.username;

    const pay = req.body;
    const hashString = process.env.MERCHANT_KEY //store in in different file
        + '|' + pay.txnid
        + '|' + pay.amount
        + '|' + pay.productinfo
        + '|' + pay.firstname
        + '|' + pay.email
        + '|' + '||||||||||'
        + process.env.MERCHANT_SALT //store in in different file
    const sha = new jsSHA('SHA-512', "TEXT");
    sha.update(hashString);
    //Getting hashed value from sha module
    const hash = sha.getHash("HEX");

    //We have to additionally pass merchant key to API

    pay.key = process.env.MERCHANT_KEY //store in in different file;
    pay.surl = "http://localhost:8080/payment/success";
    pay.furl = "http://localhost:8080/payment/fail";
    pay.hash = hash;
    // Making an HTTP/HTTPS call with fetch
    try {
        const formData = new URLSearchParams(pay);
        const httpRes = await fetch('https://sandboxsecure.payu.in/_payment', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData
        });

        const body = await httpRes.text();
        if (httpRes.status === 200) {
            return res.send(body);
        }
        if (httpRes.status >= 300 && httpRes.status < 400) {
            return res.redirect(httpRes.headers.get('location'));
        }
        return res.status(httpRes.status).send(body);
    } catch (error) {
        return res.send({
            status: false,
            message: error.toString()
        });
    }
});

router.post('/payment/success', (req, res) => {
    res.send(req.body);
})

router.post('/payment/fail', (req, res) => {
    res.send(req.body);
})

module.exports = router;