import dotenv from "dotenv";
dotenv.config();
import nodemon from "nodemon";
import { Client } from "@microsoft/microsoft-graph-client";
import { ClientSecretCredential } from "@azure/identity";
import { Groq } from "groq-sdk";
import "isomorphic-fetch";
import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import multer from "multer";
import XLSX from "xlsx";
import axios from "axios";
import askAI from "./Prompt.js";
import sendMail from "./SendEmail.js";
import { getLeadListData, insertLeadListData } from "./leadListData.js";
import { clientName, credentialName } from "./clientCredentails.js";
import { convert } from "html-to-text";

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use((req, res, next) => {
  console.log("Incoming:", req.method, req.originalUrl);
  next();
});

const storage = multer.memoryStorage();

const upload = multer({ storage });

app.get("/get", async (req, res) => {
  return res.status(200).json({ message: "hey there i am checking the email" });
});

app.post("/webhook", (req, res) => {
  const token = req.query.validationToken;
  if (token) {
    console.log("Validation request");
    res.setHeader("Content-Type", "text/plain");
  return  res.status(200).send(token);
  }
  console.log("Notification received:");
  getEmail(req.body.value[0].resourceData.id);
});

app.get("/webhook",async(req,res)=>{
const token = req.query.validationToken;
  if (token) {
    console.log("Validation request");
    res.setHeader("Content-Type", "text/plain");
    return res.status(200).send(token);
  }
  res.sendStatus(200);
})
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

// getLeadListData();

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
      },
    );

    // console.log("✅ Access Token:");
    // console.log(response.data.access_token);

    return response.data.access_token;
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
  }
}

async function getEmail(EmailId) {
  try {
    const accessToken = await getAccessToken();
    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/users/${process.env.SENDER_EMAIL}/messages/${EmailId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    console.log("✅ Emails:\n");
    // console.log(response)

    const body = response.data.body.content;
    const text = convert(body)
      .replace(/\u00A0/g, " ")
      .trim();
    console.log(JSON.stringify(text));
    const dataObject = JSON.parse(text);
    console.log(dataObject);
    await insertLeadListData(dataObject);
  } catch (err) {
    console.log(err);
    console.error(err.response ? err.response.data : err.message);
  }
}

const footer = `<a href="https://www.linkedin.com/company/futurrizon-technologies/">Linkedin</a>`;

// sendMail(emailAddress,content)
// askAI(compnayName,companySite,industry,location,emp,firstName,jobTitle)

const clientGroQ = new Groq({
  apiKey: process.env.GROQ_API,
});

app.listen(3000, () => {
  console.log("The app is listening on port 3000");
});

export default getAccessToken;
