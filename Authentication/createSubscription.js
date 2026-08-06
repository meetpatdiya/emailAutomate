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
          notificationUrl: "https://0qnwv2jq-3000.asse.devtunnels.ms/webhook",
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
      console.log(type, "'s Subscription created successfully");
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

      return response.data;
    } catch (err) {
      throw err;
    }
  }

  async function checkAndRenewSubscriptions() {
    const subscriptions = await getSubscriptionDetail();

    const now = Date.now();

    for (const subscription of subscriptions) {
      const expiry = new Date(subscription.expirationDateTime).getTime();

      // Renew when less than 10 minutes remain
      if (expiry - now <= 10 * 60 * 1000) {
        try {
          const renewed = await renewSubscription(subscription.subscriptionId);

          await updateSubscription(subscription.id, renewed.expirationDateTime);

          console.log(`${subscription.subscriptionName} renewed successfully`);
        } catch (err) {
          if (err.response?.status === 404) {
            console.log(
              `${subscription.subscriptionName} expired. Creating new subscription...`,
            );

            let created;

            if (subscription.subscriptionName === "Mailbox") {
              created = await createSubscription();
            } else {
              created = await createSubscription();
            }

            await updateSubscription(
              subscription.id,
              created.id,
              created.expirationDateTime,
            );
          } else {
            console.log(err.response?.data);
          }
        }
      }
    }
  }

  async function updateSubscription(
    itemId,
    subscriptionId,
    expirationDateTime,
  ) {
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
await createSubscription(
  "Mailbox",
  `/users/${process.env.SENDER_EMAIL}/mailFolders('Inbox')/messages`,
  "created"
);

await createSubscription(
  "Library",
  `/drives/${process.env.LEAD_LIBRARY_ID}/root`,
  "updated"
);
