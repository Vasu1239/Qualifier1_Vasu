const express = require('express');
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(express.json());

const OFFICIAL_EMAIL = "vasu1239.be23@chitkara.edu.in";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


const isPrime = (num) => {
    if (typeof num !== "number") return false;
    if (num <= 1) return false;

    for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i === 0) return false;
    }
    return true;
};

//api...

const getGcd = (a, b) => {
    return b === 0 ? Math.abs(a) : getGcd(b, a % b);
};

const getLcm = (a, b) => {
    return Math.abs((a * b) / getGcd(a, b));
};


app.get('/health', (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL
    });
});


app.post('/bfhl', async (req, res) => {

    try {

        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)){
            return res.status(400).json({
                is_success: false,
                error: "Invalid request body"
            });
        }

        const keys = Object.keys(body);

        if (keys.length !== 1) {
            return res.status(400).json({
                is_success: false,
                error: "Only one functional key allowed"
            });
        }

        const key = keys[0];
        let responseData;

        if (key === "fibonacci") {

            if (typeof body.fibonacci !== "number" || body.fibonacci < 0) {
                throw new Error("Invalid fibonacci input");
            }

            let n = body.fibonacci;

            if (n === 0) responseData = [];
            else if (n === 1) responseData = [0];
            else {
                let series = [0, 1];
                for (let i = 2; i < n; i++) {
                    series.push(series[i - 1] + series[i - 2]);
                }
                responseData = series;
            }
        }

       else if (key === "prime") {

        if (!Array.isArray(body.prime)) {
            throw new Error("Invalid prime input");
        }

        if (body.prime.length === 0) {
            throw new Error("Empty array not allowed");
        }

        responseData = body.prime.filter(isPrime);
     }



        else if (key === "lcm") {

            if (!Array.isArray(body.lcm) || body.lcm.length === 0) {
                throw new Error("Invalid lcm input");
            }

            responseData = body.lcm.reduce((a, b) => getLcm(a, b));
        }

        else if (key === "hcf") {

            if (!Array.isArray(body.hcf) || body.hcf.length === 0) {
                throw new Error("Invalid hcf input");
            }

            responseData = body.hcf.reduce((a, b) => getGcd(a, b));
        }


        else if (key === "AI") {

            if (typeof body.AI !== "string") {
                throw new Error("Invalid AI input");
            }

            const model = genAI.getGenerativeModel({
                model: "gemini-2.5-flash"
            });

            const result = await model.generateContent(
                `${body.AI}. Answer in exactly one word only.`
            );

           responseData = result.response.text().trim().replace(/[^a-zA-Z]/g,'');

        }

        else {
            return res.status(400).json({
                is_success: false,
                error: "Invalid key"
            });
        }

        res.status(200).json({
            is_success: true,
            official_email: OFFICIAL_EMAIL,
            data: responseData
        });

    } catch (error) {

        res.status(400).json({
            is_success: false,
            error: error.message
        });

    }
});



const serverless = require("serverless-http");

if (process.env.NODE_ENV !== "production") {
    const PORT = process.env.PORT || 3011;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = serverless(app);
