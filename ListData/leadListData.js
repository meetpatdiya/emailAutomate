import {
  credentialName,
  clientName,
} from "../Authentication/clientCredentails.js";
import getScheduledAt from "../Scheduler/Sheduler.js";
import dotenv from "dotenv";
dotenv.config();
async function getLeadListData() {
  try {
    // const site = await clientName
    //   .api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`)
    //   .get();
    //  console.log(site.id);

    const list = await clientName
      .api(`/sites/${process.env.SITE_ID}/lists`)
      .get();
    console.log(list.value);
    // const items = await clientName
    //   .api(
    //     `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
    //   )
    //   .select("id")
    //   // .expand(
    //   //   "fields($select=Title,field_0,field_1,Email,field_17,field_3,field_8,field_7,field_10,ProcessingStatus)",
    //   // )
    //   .expand("fields")
    //   .top(1)
    //   .get();

    // console.log(items.value);
  } catch (err) {
    console.error(err);
  }
}
async function insertLeadListData(dataObject) {
  try {
    const site = await clientName
      .api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`)
      .get();

    const list = await clientName
      .api(`/sites/${process.env.SITE_ID}/lists`)
      .get();

    const scheduledAt = await getScheduledAt(dataObject.country);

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
          field_6: Number(dataObject.corporatePhone) || null,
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
          field_18: Number(dataObject.compnayPhone) || null,
          Email: dataObject.email || null,
          ProcessingStatus: dataObject.processingStatus || "New",
          EmailStatus: "Subscribed",
          ScheduledAt:
            scheduledAt ||
            new Date(Date.now() + 24 * 60 * 60 * 1000)
              .toISOString()
              .split("T")[0] + "T09:00:00Z",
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
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${itemId}/fields`,
      )
      .patch({
        ProcessingStatus: newStatus,
      });

    if (newStatus === "F1Sent") {
      const responseNew = await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items`,
        )
        .query({
          $filter: `fields/LeadIdLookupId eq ${itemId}`,
        })
        .get();

      if (responseNew.value.length > 0) {
        const emailHistoryItemId = responseNew.value[0].id;

        await clientName
          .api(
            `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items/${emailHistoryItemId}/fields`,
          )
          .patch({
            Subject: "Follow-up1",
          });
      } else {
        console.log(`No Email History item found for LeadId ${itemId}`);
      }
    }
    console.log("Status updated successfully for ID", itemId, "to", newStatus);
  } catch (err) {
    console.error("Error updating item:", err);
  }
}

async function insertLeadEmail(emailContent, LeadId, processingStatus, token) {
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
          TrackingToken: token,
        },
      });

    console.log("********INSERTED IN LEAD EMAIL********");
  } catch (err) {
    console.log(JSON.stringify(err.body, null, 2));
    console.log(err);
  }
}
async function updateLeadEmailStatus(
  itemId,
  newStatus = "Unsubscribed",
  emailAddress = null,
) {
  try {
    if (itemId) {
      await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${itemId}/fields`,
        )
        .patch({
          EmailStatus: newStatus,
        });
      console.log(
        `EmailStatus updated successfully to '${newStatus}' for item ${itemId}`,
      );
    }

    if (emailAddress) {
      const items = await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
        )
        .expand("fields($select=Email)")
        .filter(`fields/Email eq '${emailAddress.replace(/'/g, "''")}'`)
        .get();

      if (items && items.value) {
        for (const item of items.value) {
          if (String(item.id) !== String(itemId)) {
            await clientName
              .api(
                `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${item.id}/fields`,
              )
              .patch({
                EmailStatus: newStatus,
              });
            console.log(
              `EmailStatus updated to '${newStatus}' for item ${item.id}`,
            );
          }
        }
      }
    }
  } catch (err) {
    console.error("Error updating EmailStatus:", err);
    throw err;
  }
}

async function updateLeadEmailStatusByLeadId(LeadId, newStatus) {
  try {
    if (LeadId) {
      const result = await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items`,
        )
        .query({
          $expand: "fields",
          $filter: `fields/LeadIdLookupId eq ${LeadId}`,
        })
        .get();

      if (!result.value || result.value.length === 0) {
        console.log(`No item found for LeadId: ${LeadId}`);
        return;
      }
      const itemId = result.value[0].id;
      await clientName
        .api(
          `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items/${itemId}/fields`,
        )
        .patch({
          Status: newStatus,
        });
      console.log(
        `Status updated successfully to '${newStatus}' for LeadId: ${LeadId}`,
      );
    }
  } catch (err) {
    console.error("Error updating Status by LeadId:", err);
  }
}

async function isLeadSubscribed(itemId) {
  try {
    const item = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${itemId}/fields`,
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
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .expand("fields($select=Email,EmailStatus)")
      .filter(`fields/Email eq '${emailAddress.replace(/'/g, "''")}'`)
      .get();

    if (items && items.value && items.value.length > 0) {
      const isUnsubscribed = items.value.some(
        (item) => item.fields?.EmailStatus === "Unsubscribed",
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

async function doesEmailExist(emailAddress) {
  try {
    if (!emailAddress) return false;
    const cleanEmail = emailAddress.trim();

    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .expand("fields($select=Email)")
      .filter(`fields/Email eq '${cleanEmail.replace(/'/g, "''")}'`)
      .get();

    return Boolean(items && items.value && items.value.length > 0);
  } catch (err) {
    console.error("Error checking if email exists in SharePoint:", err);
    return false;
  }
}

async function getFollowTwoData() {
  try {
    const fourDaysAgo = new Date();
    fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
    // const filter = `fields/ProcessingStatus eq 'F1Sent' and fields/EmailStatus eq 'Subscribed' and fields/Created ge '${fourDaysAgo.toISOString()}'`;
    const filter = ` fields/EmailStatus eq 'Subscribed'`;
    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .select("id")
      .expand("fields")
      .filter(filter)
      .get();
    // console.log(items.value)
    return items.value;
  } catch (err) {
    console.log(err);
  }
}

async function getLeadEmailIdByEmail(emailAddress) {
  try {
    if (!emailAddress) {
      return null;
    }

    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .query({
        $expand: "fields",
        $filter: `fields/Email eq '${emailAddress}'`,
        $top: 1,
      })
      .get();

    if (!response.value || response.value.length === 0) {
      console.log(`No LeadEmail found for: ${emailAddress}`);
      return null;
    }

    const leadEmailId = response.value[0].id;

    console.log(`LeadEmail ID for ${emailAddress}: ${leadEmailId}`);

    return leadEmailId;
  } catch (error) {
    console.error(
      `Error finding LeadEmail for ${emailAddress}:`,
      error.message,
    );

    throw error;
  }
}

const getLastEmailContent = async (LeadId) => {
  try {
    if (!LeadId) {
      return null;
    }

    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items`,
      )
      .query({
        $expand: "fields",
        $filter: `fields/LeadIdLookupId eq ${LeadId}`,
        $orderby: "fields/Sequence desc",
        $top: 1,
      })
      .get();

    if (!response.value || response.value.length === 0) {
      console.log(`No LeadEmail found for LeadId: ${LeadId}`);
      return null;
    }

    const item = response.value[0];

    const emailContent = item.fields?.EmailContent;

    console.log(
      `Last email found for LeadId ${LeadId}, Sequence: ${item.fields?.Sequence} `,
    );

    return emailContent || null;
  } catch (error) {
    console.error(
      `Error getting last email content for LeadId ${LeadId}:`,
      error.message,
    );

    throw error;
  }
};
const insertLeadReply = async ({
  LeadId,
  EmailAddress,
  UserReply,
  Classification,
  EmailContent = null,
}) => {
  try {
    const response = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_REPLIES_ID}/items`,
      )
      .post({
        fields: {
          LeadIdLookupId: LeadId,
          EmailAddress: EmailAddress,
          ReplyText: UserReply,
          Classification: Classification,
          NextEmailContent: EmailContent,
        },
      });

    console.log(`LeadReply inserted successfully for ${EmailAddress}`);

    return response;
  } catch (error) {
    console.error(
      `Error inserting LeadReply for ${EmailAddress}:`,
      error.message,
    );

    throw error;
  }
};

async function getNewLeadListData() {
  try {
    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items`,
      )
      .query({
        $expand: "fields",
        $filter: `fields/ProcessingStatus eq 'New'`,
      })
      .top(2)
      .get();

    return items.value || [];
  } catch (error) {
    console.error(
      "Error fetching LeadList data with ProcessingStatus = New:",
      error,
    );
    return [];
  }
}
async function getLeadNameEmail(ID) {
  try {
    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${ID}/`,
      )
      .expand("fields($select=Email,field_0,field_3)")
      .top(1)
      .get();
    return items.fields;
  } catch (err) {
    console.error(err);
  }
}

async function isAlreadyClicked(ID) {
  try {
    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_EMAIL_ID}/items/`,
      )
      .expand("fields($select=LeadId,Status)")
      .filter(`fields/LeadId eq '${ID}' and fields/Status eq 'Clicked'`)
      .top(1)
      .get();
    return items.value.length >= 1;
  } catch (err) {
    console.error(err);
  }
}

async function isAlreadyReplied(ID) {
  try {
    const items = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.LEAD_LIST_ID}/items/${ID}`,
      )
      .expand("fields($select=Id,ProcessingStatus)")
      .get();
    return items.fields.ProcessingStatus === "Replied";
  } catch (err) {
    console.error(err);
    return false;
  }
}

// getLeadListData();
export {
  getLeadListData,
  insertLeadListData,
  insertLeadEmail,
  updateLeadStatus,
  isEmailSubscribed,
  isLeadSubscribed,
  updateLeadEmailStatus,
  updateLeadEmailStatusByLeadId,
  getLeadNameEmail,
  isAlreadyClicked,
  isAlreadyReplied,
  doesEmailExist,
  getFollowTwoData,
  getLeadEmailIdByEmail,
  insertLeadReply,
  getLastEmailContent,
  getNewLeadListData,
};
