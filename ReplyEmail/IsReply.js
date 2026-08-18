import dotenv from "dotenv";
dotenv.config();
import {
  getLeadEmailIdByEmail,
  updateLeadStatus,
  getLastEmailContent,
  insertLeadReply,
  updateLeadEmailStatus,
} from "../ListData/leadListData.js";
import EmailClassification from "./EmailClassification.js";
import ReplyPrompt from "./ReplyPrompt.js";
import { convert } from "html-to-text";

const isReply = async (emailBody, emailAddress) => {
  const cleanReply = convert(emailBody, {
    wordwrap: false,
  }).slice(0, 12000);
  try {
    const emailClassification = cleanReply
      ? await EmailClassification(cleanReply)
      : null;
    console.log("email type: ", emailClassification);
    const LeadId = await getLeadEmailIdByEmail(emailAddress);
    let replyEmailContent = null;
    let lastEmailContent = null;
    if (LeadId) {
      await updateLeadStatus(LeadId, "Replied");
      lastEmailContent = await getLastEmailContent(LeadId);
    }

    if (emailClassification == "POSITIVE") {
      console.log("it is positive you can further process it");
      const replyPromptResult = await ReplyPrompt(cleanReply, lastEmailContent);
      replyEmailContent = replyPromptResult.emailContent;
    } else if (emailClassification == "NEGATIVE") {
      console.log(
        "it is NEGETIVE so proccess is stopped and saved in sharepoint list for futher processing",
      );
      await updateLeadEmailStatus(LeadId, "Unsubscribed");
    } else if (emailClassification == "UNCLEAR") {
      console.log(
        " is it UNCLEAR so proccess is saved in sharepoint list for further processing",
      );
    } else {
      console.log("email classification is not found");
    }
    await insertLeadReply({
      LeadId,
      EmailAddress: emailAddress,
      UserReply: cleanReply,
      Classification: emailClassification,
      EmailContent: replyEmailContent,
    });
  } catch (err) {
    console.log("error in isReply function: ", err);
  }
};

export default isReply;
