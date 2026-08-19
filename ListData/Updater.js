import {
  credentialName,
  clientName,
} from "../Authentication/clientCredentails.js";
import dotenv from "dotenv";
dotenv.config();

async function getSharedMailBoxes() {
  try {
    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.SHARED_MAILBOX_ID}/items`,
      )
      .expand("fields")
      .get();

    const mailboxes = response.value.map((item) => item.fields.Title);
    console.log(mailboxes)
    return mailboxes;
  } catch (error) {
    console.log("Error while getting sharedmailbox data: ", error);
  }
}

export { getSharedMailBoxes };
