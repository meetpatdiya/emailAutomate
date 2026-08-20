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
import RenderUnsubscribe from "./Email/RenderUnsubscribe.js";
import isReply from "./ReplyEmail/IsReply.js";
import sendClick from "./Email/ClickEmail.js";
import {
  getLeadListData,
  insertLeadListData,
  insertLeadEmail,
  updateLeadStatus,
  updateLeadEmailStatus,
  isEmailSubscribed,
  doesEmailExist,
  updateLeadEmailStatusByLeadId,
  getFollowTwoData,
  getLeadNameEmail,
  isAlreadyClicked,
  isAlreadyReplied,
  isLeadSubscribed,
} from "./ListData/leadListData.js";
import { getSharedMailBoxes } from "./ListData/Updater.js";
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
import { checkAndRenewSubscriptions } from "./Authentication/createSubscription.js";
import renderUnsubscribePage from "./Email/RenderUnsubscribe.js";
import crypto from "crypto";
import processScheduledEmails from "./Scheduler/ScheduledEmailJob.js";

const trackingToken = crypto.randomBytes(16).toString("hex");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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
  console.log("Notification received in POST METHOD:");
  if (token) {
    console.log("Validation request");
    res.setHeader("Content-Type", "text/plain");
    return res.status(200).send(token);
  }
  res.status(202).send("Accepted in post");
  const notification = req.body.value[0];

  if (notification.resource.includes("/Messages")) {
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
const handleLeadClick = async (req, res) => {
  const leadId = req.params.leadId;
  const redirect = req.params.redirect;
  const redirectUrls = {
    book: "https://calendly.com/futurrizon/30min",
    instagram: "https://www.instagram.com/futurrizon",
    linkedin: "https://www.linkedin.com/company/futurrizon-technologies",
    talk: "https://www.linkedin.com/in/yasheshnagori",
    explore: "https://futurrizon.com/",
  };

  if (!leadId || !redirect) {
    return res.status(400).json({
      success: false,
      message: "leadId is required",
    });
  }
  const target = redirectUrls[redirect];
  if (!target) {
    return res.status(400).json({
      success: false,
      message: "Invalid redirect type",
    });
  }
  try {
    const isClicked = await isAlreadyClicked(leadId);
    const isSubscribed = await isLeadSubscribed(leadId);
    const isReplied = await isAlreadyReplied(leadId);
    if (isClicked) {
      console.log("Lead is Already Clicked so skipping LeadId:", leadId);
      return res.redirect(target);
    }
    if (!isSubscribed) {
      console.log("Lead is Unsubscibed so skipping leadId: ", leadId);
      return res.redirect(target);
    }
    if (isReplied) {
      console.log("Lead is Replied so skipping leadId: ", leadId);
      return res.redirect(target);
    }
    await updateLeadEmailStatusByLeadId(leadId, "Clicked");
    const output = await getLeadNameEmail(leadId);
    await sendClick(output.Email, output.field_3, output.field_0);
    return res.redirect(target);
  } catch (err) {
    console.error("Error updating lead click status:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update lead click status",
    });
  }
};

app.post(
  "/track-click/:leadId/a83f91c7e52b4d8f9a1c23e7d91f5a42/:redirect",
  handleLeadClick,
);
app.get(
  "/track-click/:leadId/a83f91c7e52b4d8f9a1c23e7d91f5a42/:redirect",
  handleLeadClick,
);

app.get("/unsubscribe", async (req, res) => {
  try {
    const token = req.query.token;

    if (!token) {
      return res.status(400).send(
        renderUnsubscribePage({
          title: "Unsubscribe Error",
          isSuccess: false,
          badgeText: "Link Error",
          heading: "Invalid Unsubscribe Link",
          message:
            "No unsubscribe token was provided. Please ensure you clicked the full link in your email.",
        }),
      );
    }

    const decoded = verifyUnsubscribeToken(token);

    if (!decoded || !decoded.itemId) {
      return res.status(400).send(
        renderUnsubscribePage({
          title: "Unsubscribe Error",
          isSuccess: false,
          badgeText: "Link Expired",
          heading: "Invalid or Expired Link",
          message: "This unsubscribe link is invalid or has expired.",
        }),
      );
    }

    await updateLeadEmailStatus(decoded.itemId, "Unsubscribed", decoded.email);

    return res.status(200).send(
      renderUnsubscribePage({
        title: "Unsubscribed Successfully",
        isSuccess: true,
        badgeText: "Preferences Updated",
        heading: "You've Been Unsubscribed",
        message: `Your email address <strong>${decoded.email || ""}</strong> has been successfully removed from our mailing list. You won't receive future emails from us.`,
      }),
    );
  } catch (err) {
    console.error("Error processing unsubscribe request:", err);
    return res.status(500).send(
      renderUnsubscribePage({
        title: "Unsubscribe Error",
        isSuccess: false,
        badgeText: "Server Error",
        heading: "Error Processing Request",
        message:
          "An unexpected error occurred while attempting to process your unsubscribe request. Please try again later.",
      }),
    );
  }
});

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
      console.log(sender,": subject: ",subject)
      console.log("Ignoring system bounce notification:", subject);
      return;
    }

    const body = response.data.body.content;
    const emailExists = await doesEmailExist(sender);
    // if (emailExists) {
    //   console.log(
    //     "Email exists in the lead list, so it is a reply email. Processing as a reply.",
    //   );
    //   await isReply(body, sender);
    // } else {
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
      // console.log(dataObject);
    } catch (err) {
      console.error("Invalid JSON");
      console.error(err.message);
      console.log(text);
      return;
    }

    if (!dataObject.email) {
      console.log("No email found in payload. Skipping processing.");
      return;
    }

    const subscribed = await isEmailSubscribed(dataObject.email);
    if (!subscribed) {
      console.log(
        ` User ${dataObject.email} is unsubscribed. Skipping email processing.`,
      );
      return;
    }

    const { resId, processingStatus } = await insertLeadListData(dataObject);
    const mailboxes = await getSharedMailBoxes();
    const senderMail = mailboxes[resId%mailboxes.length];
    const emailContent = await askAI(dataObject);
    const unsubscribeToken = generateUnsubscribeToken(resId, dataObject.email);
    const baseUrl = process.env.BASE_URL || "http://localhost:3000";
    const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${unsubscribeToken}`;
    const trackingUrl = `${baseUrl}/track-click/${resId}/a83f91c7e52b4d8f9a1c23e7d91f5a42`;
    await sendMail(
      senderMail,
      dataObject.email,
      emailContent,
      unsubscribeUrl,
      dataObject.companyName,
      trackingUrl,
    );
    await insertLeadEmail(
      emailContent,
      resId,
      processingStatus,
      unsubscribeToken,
    );
    await updateLeadStatus(resId, "F1Sent");


    // }
  } catch (err) {
    console.log(err);
    console.error(err.response ? err.response.data : err.message);
  }
}

app.listen(3000, async () => {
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
      15 * 60 * 1000,
    );
  } catch (err) {
    console.error("Initial subscription check failed:", err);
  }
 try {
    console.log("Starting email scheduler...");
    await processScheduledEmails();
    console.log("Initial scheduled email processing completed");
    setInterval(async () => {
      try {
        console.log("inside scheduler....");
        await processScheduledEmails();
        console.log("Scheduled email processing completed");
      } catch (error) {
        console.error("Error occurred while scheduling emails:", error);
      }
    }, 10 * 60 * 1000);
  } catch (error) {
    console.log("Error occured while scheduling emails: ",error)
  }
});
