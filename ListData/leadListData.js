import { credentialName, clientName } from "../Authentication/clientCredentails.js";
import dotenv from "dotenv";
dotenv.config();
async function getLeadListData() {
  try {
    const site = await clientName
      .api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`)
      .get();
    // console.log(site.id);

    const list = await clientName
      .api(`/sites/${process.env.SITE_ID}/lists`)
      .get();

    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items`,
      )
      .select("id")
      .expand(
        "fields($select=Title,field_0,field_1,Email,field_17,field_3,field_8,field_7,field_10,ProcessingStatus)",
      )
        //.expand("fields")
       .filter("fields/ProcessingStatus eq 'New'")
      .top(10)
      .get();

    console.log(items.value);
  } catch (err) {
    console.error(err);
  }
}
async function insertLeadListData(dataObject) {
  try {
    const site = await clientName
      .api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`)
      .get();
    console.log(site.id);

    const list = await clientName
      .api(`/sites/${process.env.SITE_ID}/lists`)
      .get();

    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .post({
        fields: {
          Title: dataObject.title || "Practise",
          field_0: dataObject.firstName || "firstPractise",
          field_1: dataObject.lastName || "secondPractise",
          field_3: dataObject.companyName || "compnayNam sifdfdfd ",
          field_5: dataObject.title || "Practise",
          field_17: dataObject.address || "Addrss is herer",
          field_7: dataObject.employees || 1,
          field_10: dataObject.websiteUrl || "websiteUrl",
          field_8: dataObject.industry || "industry",
          Email: dataObject.email || "temp@gmail.com",
          ProcessingStatus: "IntroSent",
        },
      });

    console.log("********INSERTED IN LEAD LIST********");
     
    return {
      resId: response.id,
      processingStatus: response.fields.ProcessingStatus,
    };
  } catch (err) {
    console.error(err);
  }
}

async function updateLeadStatus(itemId, newStatus) {
  try {
    
    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${itemId}/fields`
      )
      .patch({
        ProcessingStatus: newStatus,
      });

    console.log("✅ Status updated successfully");
  } catch (err) {
    console.error("Error updating item:",err);
  }
}

async function insertLeadEmail(emailContent, LeadId, processingStatus) {
 
  let Subject = "Introduction";
  let Sequence = 1;
  if (processingStatus == "IntroSent") {
    Sequence = 2;
    Subject = "Follow-up1";
  } else if (processingStatus == "F1Sent") {
    Sequence = 3;
    Subject = "Follow-up2";
  }

  try {
    const site = await clientName
      .api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`)
      .get();
    console.log(site.id);

    const list = await clientName
      .api(`/sites/${process.env.SITE_ID}/lists`)
      .get();

    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items`,
      )
      .post({
        fields: {
          LeadIdLookupId: Number(LeadId),
          Status: "Sent",
          EmailContent: emailContent,
          Subject: Subject,
          Sequence: Sequence,
        },
      });

    console.log("********INSERTED IN LEAD EMAIL********");
  } catch (err) {
    console.error(err);
  }
}

// getLeadListData()
export { getLeadListData, insertLeadListData, insertLeadEmail, updateLeadStatus };
