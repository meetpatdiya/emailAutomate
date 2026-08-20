import clickContent from "./ClickContent.js";
import { clientName } from "../Authentication/clientCredentails.js";
const sendClick = async (emailAddress,compnanyName,firstName) => {
    const content = await clickContent(emailAddress,firstName)
  try {
    await clientName.api(`/users/${process.env.SENDER_EMAIL}/sendMail`).post({
      message: {
        subject: `Something useful of ${compnanyName}`,
        body: {
          contentType: "HTML",
          content: `${content}`,
        },
        toRecipients: [
          {
            emailAddress: {
              address: `${emailAddress}`,
            },
          },
        ],
        // attachments: [
        //    {
        //      "@odata.type": "#microsoft.graph.fileAttachment",
        //      name: "header.png",
        //      contentId: "headerImage",
        //      isInline: true,
        //      contentBytes: headerImageBase64,
        //    },
        //    {
        //      "@odata.type": "#microsoft.graph.fileAttachment",
        //      name: "one.png",
        //      contentId: "oneImage",
        //      isInline: true,
        //      contentBytes: staticOneImageBase64,
        //    },
        //    {
        //      "@odata.type": "#microsoft.graph.fileAttachment",
        //      name: "two.png",
        //      contentId: "twoImage",
        //      isInline: true,
        //      contentBytes: staticTwoImageBase64,
        //    },
        //  ],
      },
    });
    console.log("***CLICK EMAIL SENT******")
  } catch (err) {
    console.log(err);
  }
};
export default sendClick;