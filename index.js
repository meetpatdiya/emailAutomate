import dotenv from "dotenv";
dotenv.config();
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
import { convert } from "html-to-text";
import askAI from "./Prompt.js";
import sendMail from "./SendEmail.js";
import { getLeadListData, insertLeadListData } from "./leadListData.js";
import { clientName, credentialName } from "./clientCredentails.js";
import updateLeadStatus from "./update.js"
import getAccessToken from "./auth.js";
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

app.post("/webhook", async(req, res) => {

  const token = req.query.validationToken;

  if (token) {
    console.log("Validation request");
    res.setHeader("Content-Type", "text/plain");
    return res.status(200).send(token);
  }

  console.log("Notification received in POST METHOD:");
  res.status(202).send("Accepted in post")
  await getEmail(req.body.value[0].resourceData.id);
  return;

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
    let text = convert(body)
      .replace(/\u00A0/g, " ")
      .trim();
      text = text
  .replace(/\uFEFF/g, "")          

  .replace(/\u00A0/g, " ")        
  .replace(/\r/g, "")             
  .replace(/\n/g, " ")            
  .replace(/\t/g, " ")            
  .replace(/[“”]/g, '"')          
  .replace(/[‘’]/g, "'")           
  .replace(/\s+/g, " ")           
  .trim();

console.log("Clean JSON:");
console.log(text);
let dataObject;

try {
  dataObject = JSON.parse(text);
  console.log("Parsed Object:");
  console.log(dataObject);
} catch (err) {
  console.error("Invalid JSON");
  console.error(err.message);
  console.log(text);
  return;
}
    const emailContent = await askAI(dataObject)
    const resId = await insertLeadListData(dataObject,emailContent);
    await sendMail(dataObject.email,emailContent)
    await updateLeadStatus(resId,"Sent")

  } catch (err) {
    console.log(err);
    console.error(err.response ? err.response.data : err.message);
  }
}

app.listen(3000, () => {
  console.log("The app is listening on port 3000");
});

export default getAccessToken;
