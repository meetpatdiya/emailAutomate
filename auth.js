import dotenv from "dotenv"
dotenv.config()
import axios from "axios";
async function getAccessToken() {

  try {
    
    const response = await axios.post(
      `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`,
      new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

     console.log("✅ Access Token:");
    // console.log(response.data.access_token);

    return response.data.access_token;
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
  }
}
export default getAccessToken;