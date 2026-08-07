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
  updateLeadEmailStatus,
  isEmailSubscribed,
} from "./ListData/leadListData.js";
import {
  generateUnsubscribeToken,
  verifyUnsubscribeToken,
} from "./Authentication/unsubscribeToken.js";
import {
  clientName,
  credentialName,
} from "./Authentication/clientCredentails.js";
import getAccessToken from "./Authentication/auth.js";
import processUploadedFile from "./Excel/ReadExcel.js";
import {checkAndRenewSubscriptions} from "./Authentication/createSubscription.js"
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

app.get("/unsubscribe", async (req, res) => {
  try {
    const token = req.query.token;

    if (!token) {
      return res.status(400).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Unsubscribe Error</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background-color: #f9fafb; color: #374151; }
            .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
            h1 { color: #dc2626; font-size: 24px; margin-bottom: 16px; }
            p { font-size: 16px; line-height: 1.5; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Invalid Unsubscribe Link</h1>
            <p>No token provided. Please make sure you clicked the full link in your email.</p>
          </div>
        </body>
        </html>
      `);
    }

    const decoded = verifyUnsubscribeToken(token);

    if (!decoded || !decoded.itemId) {
      return res.status(400).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Unsubscribe Error</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background-color: #f9fafb; color: #374151; }
            .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
            h1 { color: #dc2626; font-size: 24px; margin-bottom: 16px; }
            p { font-size: 16px; line-height: 1.5; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Invalid or Expired Link</h1>
            <p>This unsubscribe link is invalid or has expired.</p>
          </div>
        </body>
        </html>
      `);
    }

    await updateLeadEmailStatus(decoded.itemId, "Unsubscribed", decoded.email);

    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Unsubscribed Successfully</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background-color: #f9fafb; color: #374151; }
          .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
          h1 { color: #16a34a; font-size: 24px; margin-bottom: 16px; }
          p { font-size: 16px; line-height: 1.5; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Unsubscribed Successfully</h1>
          <p>You have successfully unsubscribed from future emails.</p>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    console.error("Error processing unsubscribe request:", err);
    return res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Unsubscribe Error</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background-color: #f9fafb; color: #374151; }
          .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
          h1 { color: #dc2626; font-size: 24px; margin-bottom: 16px; }
          p { font-size: 16px; line-height: 1.5; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Error Processing Request</h1>
          <p>An error occurred while attempting to unsubscribe. Please try again later.</p>
        </div>
      </body>
      </html>
    `);
  }
});

// getLeadListData();

async function getEmail(EmailId) {
  try {
    const accessToken = await getAccessToken();
    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/users/${process.env.SENDER_EMAIL}/messages/${EmailId}`,
      {
       headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    const message = response.data;
    const sender = message.sender?.emailAddress?.address || "";
    const subject = message.subject || "";
    if (
      sender.toLowerCase().includes("postmaster") ||
      subject.toLowerCase().startsWith("undeliverable:")
    ) {
      console.log("Ignoring system bounce notification:", subject);
      return;
    }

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
    const subscribed = await isEmailSubscribed(dataObject.email);
    if (!subscribed) {
      console.log(
        `🚫 User ${dataObject.email} is unsubscribed. Skipping email processing.`,
      );
      return;
    }
    const emailContent = await askAI(dataObject);
    const { resId, processingStatus } = await insertLeadListData(dataObject);
    const token = generateUnsubscribeToken(resId, dataObject.email);
    const baseUrl = process.env.BASE_URL || "http://localhost:3000";
    const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${token}`;
    await sendMail(dataObject.email, emailContent,unsubscribeUrl);
    await insertLeadEmail(emailContent, resId, processingStatus);
    await updateLeadStatus(resId, "IntroSent");
  } catch (err) {
    console.log(err);
    console.error(err.response ? err.response.data : err.message);
  }
}

app.listen(3000,async () => {
  console.log("The app is listening on port 3000");
   try {
    await checkAndRenewSubscriptions();
    setInterval(
      async () => {
        try {
          await checkAndRenewSubscriptions();
        } catch (err) {
          console.error("Subscription renewal error:", err);
        }
      },
      10 * 60 * 1000
    );

  } catch (err) {
    console.error("Initial subscription check failed:", err);
  }
});
