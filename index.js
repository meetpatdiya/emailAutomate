import dotenv from "dotenv";
dotenv.config();
import { Client } from "@microsoft/microsoft-graph-client";
import { ClientSecretCredential } from "@azure/identity";
import { Groq } from "groq-sdk";
import "isomorphic-fetch";
import express from "express";
import cors from "cors";
import axios from "axios";
import { convert } from "html-to-text";
import askAI from "./Email/Prompt.js";
import sendMail from "./Email/SendEmail.js";
import {
  getLeadListData,
  insertLeadListData,
  insertLeadEmail,
  updateLeadStatus,
} from "./ListData/leadListData.js";
import {
  clientName,
  credentialName,
} from "./Authentication/clientCredentails.js";
import getAccessToken from "./Authentication/auth.js";
import processUploadedFile from "./Excel/ReadExcel.js";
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

app.get("/get", async (req, res) => {
  return res.status(200).json({ message: "hey there i am checking the email" });
});

app.post("/webhook", async (req, res) => {
  const token = req.query.validationToken;

  if (token) {
    console.log("Validation request");
    res.setHeader("Content-Type", "text/plain");
    return res.status(200).send(token);
  }

  console.log("Notification received in POST METHOD:");
  res.status(202).send("Accepted in post");
  const notification = req.body.value[0];

  console.log(notification.resource);
  console.log(JSON.stringify(notification, null, 2));
  if (notification.resource.includes("/Messages")) {
    console.log("hey i am inside mailbox");
    // await getEmail(notification.resourceData.id);
    await getEmail(req.body.value[0].resourceData.id);
  } else if (notification.resource.includes("/drives")) {
    const parts = notification.resource.split("/");
    const driveId = parts[2];
    console.log("Drive ID:", driveId);
    await processUploadedFile();
  }
  return;
});

app.get("/webhook", async (req, res) => {
  const token = req.query.validationToken;

  if (token) {
    console.log("Validation request");
    res.setHeader("Content-Type", "text/plain");
    return res.status(200).send(token);
  }

  res.sendStatus(200);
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

    // console.log("✅ Emails:\n");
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
    // console.log(text);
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
    const emailContent = await askAI(dataObject);
    const { resId, processingStatus } = await insertLeadListData(dataObject);

    await sendMail(dataObject.email, emailContent);
    await insertLeadEmail(emailContent, resId, processingStatus);
    await updateLeadStatus(resId, "IntroSent");
  } catch (err) {
    console.log(err);
    console.error(err.response ? err.response.data : err.message);
  }
}

app.listen(3000, () => {
  console.log("The app is listening on port 3000");
});

export default getAccessToken;
