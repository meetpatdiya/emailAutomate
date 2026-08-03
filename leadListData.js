import { credentialName,clientName } from "./clientCredentails.js";
import dotenv from "dotenv";
dotenv.config();
async function getLeadListData() {
  try {
   const site = await clientName.api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`).get(); 
    // console.log(site.id);

const list = await clientName.api(`/sites/${process.env.SITE_ID}/lists`).get();

// const columns = await clientName
//   .api(`/sites/${process.env.SITE_ID}/lists/${process.env.LIST_ID}/columns`)
//   .get();
// console.log(columns.value.find(c => c.name === "Status"));

const items = await clientName
  .api(`/sites/${process.env.SITE_ID}/lists/${process.env.LIST_ID}/items`)
  .select("id")
  // .expand("fields($select=Title,field_0,field_1,Email,field_17,field_3,field_8,field_7,field_10,Status,EmailContent)")
  .expand("fields")
  .filter("fields/Status eq 'Pending'")
  .top(3)
  .get();

console.log(items.value);

  } catch (err) {
    console.error(err);
  }
}
async function insertLeadListData(dataObject,EmailContent) {
  try {
   const site = await clientName.api(`/sites/${process.env.HOST_NAME}:/sites/${process.env.SITE_NAME}`).get(); 
    console.log(site.id);

const list = await clientName.api(`/sites/${process.env.SITE_ID}/lists`).get();

const response = await clientName.api(`/sites/${process.env.SITE_ID}/lists/${process.env.LIST_ID}/items`)
.post({
      fields: {
            Title: dataObject.title || "Practise",
            field_0:  dataObject.firstName || "firstPractise",
            field_1: dataObject.lastName || "secondPractise",
            field_3:  dataObject.companyName || "compnayNam sifdfdfd ",
            field_5:  dataObject.title || "Practise",
            field_17:  dataObject.address || "Addrss is herer",
            field_7:  dataObject.employees || 1,
            field_10: dataObject.websiteUrl || "websiteUrl",
            field_8: dataObject.industry || "industry",
            EmailContent: EmailContent || "Personalized EmailContent",
            Email:  dataObject.email || "temp@gmail.com",
            Status:"Pending"
      }
})
console.log("Item ID:", response.id);
console.log("item added ***********")
  return response.id
  } catch (err) {
    console.error(err);
  }
}
// getLeadListData()
export  {getLeadListData,insertLeadListData}