import { getFollowTwoData, insertLeadEmail, updateLeadEmailStatus } from "../ListData/leadListData.js";
import sendEmail from "../Email/SendEmail.js";
import askAI from "../Email/Prompt.js";
import { generateUnsubscribeToken } from "../Authentication/unsubscribeToken.js";
import dotenv from "dotenv";
dotenv.config();
const sendSecondEmail = async () => {
const followTwoData = await getFollowTwoData();
for (const lead of followTwoData) {
  const { id, fields } = lead;
  const dataObject = {
    title: fields.Title || "",
    email: fields.Email || "",
    firstName: fields.field__0 || "",
    companyName: fields.field_3 || "",
    firstName: fields.FirstName || "",
    websiteUrl: fields.field_10 || "",
    industry: fields.field_8 || "",
    title: fields.Title || "",
    address: fields.field_9 || "",
    employees: fields.field_7 || "",
  };
  try{
    const emailContent = await askAI(dataObject,true);
    console.log(`Email content generated for: ${dataObject.email}`);
    console.log(emailContent);
      //  try {
      //   await sendEmail(
      //     dataObject.email,
      //     emailContent,
      //     `http://localhost:3000/unsubscribe?token=${generateUnsubscribeToken(
      //       id,
      //       dataObject.email
      //     )}`,
      //     dataObject.companyName,
      //     `http://localhost:3000/track?leadId=${id}`
      //   );

      //   console.log(`Email sent: ${dataObject.email}`);
      // } catch (err) {
      //   console.error(`Email failed: ${dataObject.email}`);
      //   console.error(err.message);
      //   continue; 
      // }

      // try {
      //   await insertLeadEmail(emailContent,id,"F2Sent",generateUnsubscribeToken(id, dataObject.email));
      //   console.log(`LeadEmail inserted: ${dataObject.email}`);
      // } catch (err) {
      //   console.error(`LeadEmail insertion failed: ${dataObject.email}`);
      //   console.error(err.message);
      //   continue;
      // }

      // try {
      //   await updateLeadEmailStatus(id, "F2Sent");
      // } catch (err) {
      //   console.error(`Lead status update failed: ${dataObject.email}`);
      //   console.error(err.message);
      // }
  }

  catch(err){
    console.error("Error occurred while inserting follow-up 2 email:", err);
  }
}

}
 sendSecondEmail();
// export default sendSecondEmail;