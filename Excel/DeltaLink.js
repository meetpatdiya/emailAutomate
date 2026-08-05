import getAccessToken from "../Authentication/auth.js";
import axios from "axios";
export async function getDeltaLink() {
  try {
    const accessToken = await getAccessToken();

    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/sites/${process.env.SITE_ID}/lists/${process.env.APP_SETTING_ID}/items/${process.env.APP_SETTING_ITEM}?$expand=fields`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data.fields.Value;
  } catch (err) {
    console.log(err.response?.data || err.message);
    return null;
  }
}
export async function updateDeltaLink(newDeltaLink) {
  try {
    const accessToken = await getAccessToken();

    await axios.patch(
      `https://graph.microsoft.com/v1.0/sites/${process.env.SITE_ID}/lists/${process.env.APP_SETTING_ID}/items/${process.env.APP_SETTING_ITEM}/fields`,
      {
        Value: newDeltaLink,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("****Delta Link Updated****");
  } catch (err) {
    console.log(err.response?.data || err.message);
  }
}
