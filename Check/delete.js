import axios from "axios";
import getAccessToken from "../Authentication/auth.js";

async function deleteSubscriptions() {
  const accessToken = await getAccessToken();

  const response = await axios.get(
    "https://graph.microsoft.com/v1.0/subscriptions",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  console.log(`Found ${response.data.value.length} subscriptions`);

  for (const sub of response.data.value) {
    await axios.delete(
      `https://graph.microsoft.com/v1.0/subscriptions/${sub.id}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    console.log(`Deleted: ${sub.id}`);
  }

  console.log("All subscriptions deleted.");
}

deleteSubscriptions().catch(console.error);