import { clientName } from "./clientCredentails.js";
import footer from "./footer.js";
const sendMail = async (emailAddress, content) => {

  try {
    await clientName.api(`/users/${process.env.SENDER_EMAIL}/sendMail`).post({
      message: {
        subject: "Hello Dear",
        body: {
          contentType: "HTML",
        content: `
          <pre style="font-family: Arial, sans-serif; white-space: pre-wrap; line-height: 1.6;">${content}</pre>
          ${footer}
        `,
        },
        toRecipients: [
          {
            emailAddress: {
              address: `${emailAddress}`,
            },
          },
        ],
      },
    });
  } catch (err) {
    console.log(err);
  }
};
export default sendMail;
