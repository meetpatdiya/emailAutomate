import axios from "axios";
import XLSX from "xlsx";
import getAccessToken from "../Authentication/auth.js";
import { getDeltaLink, updateDeltaLink } from "./DeltaLink.js";
import { insertLeadListData,doesEmailExist } from "../ListData/leadListData.js";

async function processUploadedFile() {
  try {
    const accessToken = await getAccessToken();
    const deltaLink = await getDeltaLink();
    const response = await axios.get(deltaLink, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    for (const item of response.data.value) {
      if (!item.file) {
        console.log(`${item.name} is not a file`);
        continue;
      }

      if (item.deleted) {
        console.log(`${item.name} was deleted`);
        continue;
      }

      const isExcel =
        item.file.mimeType ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        item.name.toLowerCase().endsWith(".xlsx");

      if (!isExcel) {
        console.log(`${item.name} is NOT an Excel file`);
        continue;
      }

      const isModified = item.createdDateTime !== item.lastModifiedDateTime;

      console.log(
        `Item: ${item.name}, Created: ${item.createdDateTime}, Modified: ${item.lastModifiedDateTime}`,
      );
      if (isModified) {
        console.log(`${item.name} was MODIFIED`);
        continue;
      }

      console.log(`${item.name} is a NEW upload`);

      const fileResponse = await axios.get(
        `https://graph.microsoft.com/v1.0/drives/${item.parentReference.driveId}/items/${item.id}/content`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          responseType: "arraybuffer",
        },
      );

      const workbook = XLSX.read(fileResponse.data, {
        type: "buffer",
      });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      // console.log(`Found ${rows.length} rows in ${item.name}`);
      // console.log(`\n===== ${item.name} =====`);
      // console.table(rows);

      const batchSize = 100;

      for (let i = 0; i < rows.length; i += batchSize) {
        const batch = rows.slice(i, i + batchSize);

        for (const row of batch) {
          
          // const emailExists = await doesEmailExist(row.Email);
          // if (emailExists) {
          //   console.log(`Email ${row.Email} already exists in the lead list. Skipping.`);
          //   continue;
          // }

          await insertLeadListData({
            title: row.Title,
            firstName: row["First Name"],
            lastName: row["Last Name"],
            companyName: row["Company Name"],
            department: row.Departments,
            corporatePhone: row["Corporate Phone"],
            employees: row["# Employees"],
            industry: row.Industry,
            personLinkedin: row["Person Linkedin Url"],
            websiteUrl: row.Website,
            compnayLinkedin: row["Company Linkedin Url"],
            facebookUrl: row["Facebook Url"],
            twitterUrl: row["Twitter Url"],
            city: row.City,
            state: row.State,
            country: row.Country,
            address: row["Company Address"],
            compnayPhone: row["Company Phone"],
            email: row.Email,
            processingStatus: "New",
          });
        }

        console.log(
          `Processed ${Math.min(i + batchSize, rows.length)} of ${rows.length} rows from ${item.name}`,
        );
      }
    }

    const newDeltaLink = response.data["@odata.deltaLink"];

    if (newDeltaLink) {
      await updateDeltaLink(newDeltaLink);
    }
  } catch (err) {
    console.log(err.response?.data || err.message);
  }
}

export default processUploadedFile;
