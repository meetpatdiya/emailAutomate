import axios from "axios";
import XLSX from "xlsx";
import getAccessToken from "../Authentication/auth.js";
import {getDeltaLink,updateDeltaLink} from "./DeltaLink.js"
async function processUploadedFile(driveId, itemId) {
  try {
    const accessToken = await getAccessToken();

//     const metadata = await axios.get(
//       `https://graph.microsoft.com/v1.0/drives/${driveId}/root/delta`,
//       {
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//         },
//       }
//     );
// console.log(metadata.data);
// console.log("**********************************")
// for (const item of response.data.value) {
//     console.log(item.name);
//     console.log(item.id);
//     console.log(item.parentReference?.path);
// }
const deltaLink = await getDeltaLink()
const response = await axios.get(deltaLink, {
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
});
response.data.value.forEach(item => {
  console.log({
    id: item.id,
    name: item.name,
    folder: !!item.folder,
    file: !!item.file,
    lastModified: item.lastModifiedDateTime,
    deleted: item.deleted
  });
});
const newDeltaLink = response.data["@odata.deltaLink"];

if (newDeltaLink) {
  await updateDeltaLink(newDeltaLink);
}
    // const file = metadata.data;
    // console.log("File Name:", file.name);

    // const excelExtensions = [".xlsx", ".xls", ".xlsm"];
    // const isExcel = excelExtensions.some((ext) =>
    //   file.name.toLowerCase().endsWith(ext)
    // );

    // if (!isExcel) {
    //   console.log("Not an Excel file. Ignoring...");
    //   return;
    // }

    // console.log("Excel file detected.");

    // const response = await axios.get(
    //   `https://graph.microsoft.com/v1.0/drives/${driveId}/items/${itemId}/content`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${accessToken}`,
    //     },
    //     responseType: "arraybuffer",
    //   }
    // );

    // const workbook = XLSX.read(response.data, {
    //   type: "buffer",
    // });

    // const sheet = workbook.Sheets[workbook.SheetNames[0]];
    // const rows = XLSX.utils.sheet_to_json(sheet);
    // console.log(rows);

    // for (const r of rows) {
    //    await insertIntoSharePoint(r);
    // }

  } catch (err) {
    console.log(err.response?.data || err.message);
  }
}

export default processUploadedFile