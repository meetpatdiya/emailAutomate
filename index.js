import { Client } from "@microsoft/microsoft-graph-client";
import { ClientSecretCredential } from "@azure/identity";
import {Groq} from "groq-sdk"
import "isomorphic-fetch";
import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import nodemailer from "nodemailer"
import multer from "multer";
import XLSX from "xlsx";
import axios from "axios";
import askAI from "./Prompt";
import sendMail from "./SendEmail";
dotenv.config()

const app = express()

app.use(express.json())

app.use(cors({
    origin:"http://localhost:5173",
    credentials:true,
}))

app.use((req, res, next) => {
    console.log("Incoming:", req.method, req.originalUrl);
    next();
});

const storage = multer.memoryStorage();

const upload = multer({ storage });

app.get("/get",async(req,res)=>{
    return res.status(200).json({message:"hey there i am checking the email"})
})

app.post("/webhook", (req, res) => {
    const token = req.query.validationToken;
    if (token) {
        console.log("Validation request");
        res.setHeader("Content-Type", "text/plain");
        return res.status(200).send(token);
    }
    console.log("Notification received:");
    console.log(req.body);
    
    getEmails(req.body.value[0].resourceData.id)
    res.sendStatus(202);
});

app.post("/excelfile", upload.single("excelFile"), (req, res) => {
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    // Convert Excel to JSON
    const data = XLSX.utils.sheet_to_json(sheet);
    const rowNumber = 1;
    const sendData = data[rowNumber - 1];
    console.log(sendData);
    return res.status(200).json(sendData);
});

async function createSubscription() {
  try {
    const accessToken = await getAccessToken();

    const response = await axios.post(
      "https://graph.microsoft.com/v1.0/subscriptions",
      {
        changeType: "created",
        notificationUrl: " https://2xnmqj1f-3000.asse.devtunnels.ms/webhook",
        resource: `/users/${process.env.SENDER_EMAIL}/mailFolders('Inbox')/messages`,
        expirationDateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        clientState: "MeetSoniSecret"
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log(response.data);
  } catch (err) {
    console.log("Status:", err.response?.status);
    console.log(
        JSON.stringify(err.response?.data, null, 2)
    );
}
}

createSubscription();

async function getAccessToken() {
  try {
    const response = await axios.post(
      `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`,
      new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    // console.log("✅ Access Token:");
    // console.log(response.data.access_token);

    return response.data.access_token;
  } catch (err) {
    console.error(
      err.response ? err.response.data : err.message
    );
  }
}

async function getEmails(EmailId) {
  try {
    const accessToken = await getAccessToken();
    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/users/${process.env.SENDER_EMAIL}/messages/${EmailId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    console.log("✅ Emails:\n");
    console.log(response)

  } catch (err) {
    console.error(
      err.response ? err.response.data : err.message
    );
  }
}

const footer= `<a href="https://www.linkedin.com/company/futurrizon-technologies/">Linkedin</a>`

const credential = new ClientSecretCredential(
    process.env.TENANT_ID,
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
);

const client = Client.initWithMiddleware({
    authProvider: {
        getAccessToken: async () => {
            const token = await credential.getToken(
                "https://graph.microsoft.com/.default"
            );
 
            return token.token;
        },
    },
});

// sendMail(emailAddress,content)
// askAI(compnayName,companySite,industry,location,emp,firstName,jobTitle)

const clientGroQ = new Groq({
    apiKey: process.env.GROQ_API
});

app.listen(3000,()=>{
    console.log("The app is listening on port 3000");
})