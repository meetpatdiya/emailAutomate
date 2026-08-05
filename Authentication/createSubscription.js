import dotenv from "dotenv";
dotenv.config();
import getAccessToken from "./auth.js";
import axios from "axios";
async function createSubscription() {
  try {
    const accessToken = await getAccessToken();
    // console.log('Access Token:',accessToken)
    const response = await axios.post(
      "https://graph.microsoft.com/v1.0/subscriptions",
      {
        changeType: "created",
        notificationUrl: "https://gk73rcgx-3000.asse.devtunnels.ms/webhook",
        resource: `/users/${process.env.SENDER_EMAIL}/mailFolders('Inbox')/messages`,
        expirationDateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        clientState: "MeetSoniSecret",
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );
    // console.log(response.data);
  } catch (err) {
    console.log("Status:", err.response?.status);
    console.log(JSON.stringify(err.response?.data, null, 2));
  }
}
async function createLibrarySubscription() {
  try {
    const accessToken = await getAccessToken();
    // console.log('Access Token:',accessToken)
    const response = await axios.post(
      "https://graph.microsoft.com/v1.0/subscriptions",
      {
        changeType: "updated",
        notificationUrl: "https://gk73rcgx-3000.asse.devtunnels.ms/webhook",
        resource: `/drives/${process.env.LEAD_LIBRARY_ID}/root`,
        expirationDateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        clientState: "MeetSoniSecret",
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );
    // console.log(response.data);
  } catch (err) {
    console.log("Status:", err.response?.status);
    console.log(JSON.stringify(err.response?.data, null, 2));
  }
}

// createLibrarySubscription()
 createSubscription();
