import {
  credentialName,
  clientName,
} from "../Authentication/clientCredentails.js";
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
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .select("id")
      // .expand(
      //   "fields($select=Title,field_0,field_1,Email,field_17,field_3,field_8,field_7,field_10,ProcessingStatus)",
      // )
      .expand("fields")
      //  .filter("fields/ProcessingStatus eq 'New'")
      .top(5)
      .get();

    console.log(items.value);
  } catch (err) {
    console.error(err);
  }
}
async function insertLeadListData(dataObject) {
  console.log("******************")
  console.log("Object:",dataObject)
  console.log("******************")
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
          Title: dataObject.title || null,
          field_0: dataObject.firstName || null,
          field_1: dataObject.lastName || null,
          field_3: dataObject.companyName || null,
          field_5: dataObject.department || null,
          field_6:Number(dataObject.corporatePhone) || null,
          field_7: Number(dataObject.employees) || null,
          field_8: dataObject.industry || null,
          field_9: dataObject.personLinkedin || null,
          field_10: dataObject.websiteUrl || null,
          field_11: dataObject.compnayLinkedin || null,
          field_12: dataObject.facebookUrl || null,
          field_13: dataObject.twitterUrl || null,
          field_14: dataObject.city || null,
          field_15: dataObject.state || null,
          field_16: dataObject.country || null,
          field_17: dataObject.address || null,
          field_18: Number(dataObject.compnayPhone) ||null,
          Email: dataObject.email || null,
          ProcessingStatus: "New",
          EmailStatus:"Subscribed",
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

if (newStatus === "F1Sent") {

  const responseNew = await clientName
    .api(
      `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items`
    )
    .query({
      $filter: `fields/LeadIdLookupId eq ${itemId}`,
    })
    .get();

  if (responseNew.value.length > 0) {
    const emailHistoryItemId = responseNew.value[0].id;

    await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items/${emailHistoryItemId}/fields`
      )
      .patch({
        Subject: "Follow-up1",
      });

    console.log("Subject updated to Follow-Up1");
  } else {
    console.log(`No Email History item found for LeadId ${itemId}`);
  }
}
    console.log("✅ Status updated successfully");
  } catch (err) {
    console.error("Error updating item:", err);
  }
}

async function insertLeadEmail(emailContent, LeadId, processingStatus,token) {
  let Sequence = 1;
  let Subject = "Introduction";
   if (processingStatus == "F1Sent") {
    Sequence = 2;
    Subject = "Follow-up1";
  }
  if (processingStatus == "F2Sent") {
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
          TrackingToken: token
        },
      });

    console.log("********INSERTED IN LEAD EMAIL********");
  } catch (err) {
    console.log(JSON.stringify(err.body, null, 2));
    console.log(err);
  }
}
async function updateLeadEmailStatus(itemId, newStatus = "Unsubscribed", emailAddress = null) {
  try {
    if (itemId) {
      await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${itemId}/fields`
        )
        .patch({
          EmailStatus: newStatus,
        });
      console.log(`✅ EmailStatus updated successfully to '${newStatus}' for item ${itemId}`);
    }
 
    if (emailAddress) {
      const items = await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`
        )
        .expand("fields($select=Email)")
        .filter(`fields/Email eq '${emailAddress.replace(/'/g, "''")}'`)
        .get();
 
      if (items && items.value) {
        for (const item of items.value) {
          if (String(item.id) !== String(itemId)) {
            await clientName
              .api(
                `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${item.id}/fields`
              )
              .patch({
                EmailStatus: newStatus,
              });
            console.log(`✅ EmailStatus updated to '${newStatus}' for item ${item.id}`);
          }
        }
      }
    }
  } catch (err) {
    console.error("Error updating EmailStatus:", err);
    throw err;
  }
}
 
async function isLeadSubscribed(itemId) {
  try {
    const item = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${itemId}/fields`
      )
      .select("EmailStatus")
      .get();
 
    const status = item?.EmailStatus;
    return status !== "Unsubscribed";
  } catch (err) {
    console.error("Error checking lead EmailStatus:", err);
    return true;
  }
}
 
async function isEmailSubscribed(emailAddress) {
  try {
    if (!emailAddress) return true;
 
    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`
      )
      .expand("fields($select=Email,EmailStatus)")
      .filter(`fields/Email eq '${emailAddress.replace(/'/g, "''")}'`)
      .get();
 
    if (items && items.value && items.value.length > 0) {
      const isUnsubscribed = items.value.some(
        (item) => item.fields?.EmailStatus === "Unsubscribed"
      );
      if (isUnsubscribed) {
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error("Error checking subscription status by email:", err);
    return true;
  }
}
 
//  getLeadListData();
export {
  getLeadListData,
  insertLeadListData,
  insertLeadEmail,
  updateLeadStatus,
  isEmailSubscribed,
  isLeadSubscribed,
  updateLeadEmailStatus,
};
