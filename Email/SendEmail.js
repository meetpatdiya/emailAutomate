import { clientName } from "../Authentication/clientCredentails.js";
import footer from "./footer.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const headerImageBase64 = fs.readFileSync(
  path.join(__dirname, "..","Images", "header.png"),
  { encoding: "base64" }
);
const staticOneImageBase64 = fs.readFileSync(
  path.join(__dirname, "..","Images", "static1.png"),
  { encoding: "base64" }
);
const staticTwoImageBase64 = fs.readFileSync(
  path.join(__dirname,"..", "Images", "static2.png"),
  { encoding: "base64" }
);
  
const sendMail = async (senderEmail,emailAddress, content, unsubscribeUrl = "#", companyName, trackingUrl = "#") => {
  try {
    console.log("The email will be send from: ",senderEmail)
    await clientName.api(`/users/${senderEmail}/sendMail`).post({
      message: {
        subject: `A quick idea for, ${companyName} `,
        body: {
          contentType: "HTML",
          content: `
        <img src='cid:headerImage' alt="Header image">
          <pre style="font-family: Arial, sans-serif; white-space: pre-wrap; line-height: 1.6;">${content}</pre>
                  <img src='cid:oneImage' alt="Header image">
        <img src='cid:twoImage' alt="Header image">

          ${footer(unsubscribeUrl,trackingUrl)}
        `,
        },
        toRecipients: [
          {
            emailAddress: {
              address: `${emailAddress}`,
            },
          },
        ],
        attachments: [
           {
             "@odata.type": "#microsoft.graph.fileAttachment",
             name: "header.png",
             contentId: "headerImage",
             isInline: true,
             contentBytes: headerImageBase64,
           },
           {
             "@odata.type": "#microsoft.graph.fileAttachment",
             name: "one.png",
             contentId: "oneImage",
             isInline: true,
             contentBytes: staticOneImageBase64,
           },
           {
             "@odata.type": "#microsoft.graph.fileAttachment",
             name: "two.png",
             contentId: "twoImage",
             isInline: true,
             contentBytes: staticTwoImageBase64,
           },
         ],
      },
    });
  } catch (err) {
    console.log(err);
  }
};
export default sendMail;
