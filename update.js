import { clientName } from "./clientCredentails.js";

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

export default updateLeadStatus;
