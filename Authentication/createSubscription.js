import dotenv from "dotenv";
dotenv.config();
import getAccessToken from "./auth.js";
import { clientName } from "./clientCredentails.js";
import axios from "axios";
async function createSubscription(type, resource, changeType) {
  try {
    const accessToken = await getAccessToken();
    // console.log('Access Token:',accessToken)
    const response = await axios.post(
      "https://graph.microsoft.com/v1.0/subscriptions",
      {
        changeType: changeType,
        notificationUrl: `${process.env.BASE_URL}/webhook`,
        resource: resource,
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
    console.log("🔥 GRAPH SUBSCRIPTION CREATED:");
    // console.log(JSON.stringify(subscription, null, 2));
    // console.log(type, "'s Subscription created successfully");
    return response.data;
    // console.log(response.data);
  } catch (err) {
    console.log("Status:", err.response?.status);
    console.log(JSON.stringify(err.response?.data, null, 2));
  }
}

async function renewSubscription(subscriptionId) {
  try {
    const accessToken = await getAccessToken();

    const response = await axios.patch(
      `https://graph.microsoft.com/v1.0/subscriptions/${subscriptionId}`,
      {
        expirationDateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );
    console.log("Renewed successfully");
    return response.data;
  } catch (err) {
    throw err;
  }
}

async function checkAndRenewSubscriptions() {
  console.log("Checking subscriptions...");

  const subscriptions = await getSubscriptionDetail();

  console.log("Subscriptions found:", subscriptions.length);

  const now = Date.now();

  for (const subscription of subscriptions) {
    if (subscription.Title === "Delta_link") {
      continue;
    }
    console.log("\nChecking:", subscription.Title);
    console.log("Resource:", subscription.ResourceType);
    console.log("Expiry:", subscription.Value);
    // console.log("Subscription details:");
    // console.log(JSON.stringify(subscription, null, 2));

    const expiration = String(subscription.Value).trim();
    const expiry = Date.parse(expiration);
    // console.log("Raw expiry:", JSON.stringify(subscription.Value));
    // console.log("Clean expiry:", expiration);
    // console.log("Parsed expiry:", expiry);
    if (isNaN(expiry)) {
      console.log("Invalid expiration date:", subscription.Value);
      continue;
    }

    const remainingTime = expiry - now;

    console.log("Minutes remaining:", Math.floor(remainingTime / 60000));

    // Renew when less than 10 minutes remain
    if (remainingTime <= 20 * 60 * 1000) {
      try {
        const renewed = await renewSubscription(subscription.Title);

        await updateSubscription(
          subscription.itemId,
          renewed.id,
          renewed.expirationDateTime,
        );

        console.log("Subscription renewed successfully.");
      } catch (err) {
        if (err.response?.status === 404) {
          console.log(
            "Subscription expired/not found. Creating new subscription...",
          );

          let created;

          if (subscription.ResourceType.startsWith("/users/")) {
            created = await createSubscription(
              "Mailbox",
              `/users/${process.env.SENDER_EMAIL}/mailFolders('Inbox')/messages`,
              "created",
            );
          } else if (subscription.ResourceType.startsWith("/drives/")) {
            created = await createSubscription(
              "Library",
              `/drives/${process.env.LEAD_LIBRARY_ID}/root`,
              "updated",
            );
          }

          if (!created) {
            console.log("Failed to create new subscription.");
            continue;
          }

          await updateSubscription(
            subscription.itemId,
            created.id,
            created.expirationDateTime,
          );

          console.log("New subscription created and saved.");
        } else {
          console.log(
            "Subscription renewal error:",
            err.response?.data || err.message,
          );
        }
      }
    } else {
      console.log("Subscription is still valid. No action needed.");
    }
  }
}

async function updateSubscription(itemId, subscriptionId, expirationDateTime) {
  try {
    await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.APP_SETTING_ID}/items/${itemId}/fields`,
      )
      .patch({
        Title: subscriptionId,
        Value: expirationDateTime,
      });

    console.log("Subscription updated.");
  } catch (err) {
    console.log(err);
  }
}

async function getSubscriptionDetail() {
  const items = await clientName
    .api(
      `/sites/${process.env.SITE_ID}/lists/${process.env.APP_SETTING_ID}/items`,
    )
    .select("id")
    .expand("fields")
    .get();
  return items.value.map((item) => ({
    itemId: item.id,
    ...item.fields,
  }));
}
// await createSubscription(
//   "Mailbox",
//   `/users/${process.env.SENDER_EMAIL}/mailFolders('Inbox')/messages`,
//   "created",
// );

// await createSubscription(
//   "Library",
//   `/drives/${process.env.LEAD_LIBRARY_ID}/root`,
//   "updated",
// );

export { checkAndRenewSubscriptions };
