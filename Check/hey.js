import axios from "axios";
import getAccessToken from "../Authentication/auth.js";
import dotenv from "dotenv"
dotenv.config()
import {clientName} from "../Authentication/clientCredentails.js"
async function listSubscriptions() {
  const accessToken = await getAccessToken();

  const response = await axios.get(
    "https://graph.microsoft.com/v1.0/subscriptions",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  console.log("Total subscriptions:", response.data.value.length);

  response.data.value.forEach((sub) => {
    console.log("----------------");
    console.log("ID:", sub.id);
    console.log("Resource:", sub.resource);
    console.log("Notification URL:", sub.notificationUrl);
    console.log("Expires:", sub.expirationDateTime);
  });
}

  listSubscriptions().catch(console.error);