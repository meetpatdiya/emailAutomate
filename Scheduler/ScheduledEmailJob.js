import { clientName } from "../Authentication/clientCredentails.js";
import sendMail from "../Email/SendEmail.js";
import askAI from "../Email/Prompt.js";
import { insertLeadEmail, updateLeadStatus } from "../ListData/leadListData.js";
import { generateUnsubscribeToken } from "../Authentication/unsubscribeToken.js";
import { getSharedMailBoxes } from "../ListData/Updater.js";

async function processScheduledEmails() {
  try {
    const now = new Date().toISOString();

    console.log("Checking scheduled emails:", now);

    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .expand("fields")
      .filter(
        `fields/ProcessingStatus eq 'New' and fields/ScheduledAt le '${now}'`,
      )
      .get();

    const leads = response.value || [];
    const mailboxes = await getSharedMailBoxes();
    console.log(`Found ${leads.length} scheduled leads`);

    for (const item of leads) {
      const lead = item.fields;
      
      try {
        console.log(`Sending email to: ${lead.Email}`);

        const emailContent = await askAI(lead);

        const resId = item.id;

        const mailIndex = resId%mailboxes.length;
        const senderEmail = mailboxes[mailIndex];
        
        const unsubscribeToken = generateUnsubscribeToken(resId, lead.Email);

        const baseUrl = process.env.BASE_URL || "http://localhost:3000";

        const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${unsubscribeToken}`;

        const trackingUrl = `${baseUrl}/track-click/${resId}/a83f91c7e52b4d8f9a1c23e7d91f5a42`;

        await sendMail(
          senderEmail,
          lead.Email,
          emailContent,
          unsubscribeUrl,
          lead.field_3,
          trackingUrl,
        );

        await insertLeadEmail(
          emailContent,
          resId,
          "Follow-up1",
          unsubscribeToken,
        );

        await updateLeadStatus(resId, "F1Sent");
        console.log(`Email sent successfully to ${lead.Email}`);
      } catch (error) {
        console.error(`Failed to send email to ${lead.Email}:`, error);
      }
    }
  } catch (error) {
    console.error("Scheduled email job error:", error);
  }
}

export default processScheduledEmails;
