import { clientName } from "./clientCredentails.js";

const sendMail = async (emailAddress, content) => {

  const footer = `
<hr>
<p>Best regards,</p>
<p>Futurrizon Technologies</p>
<p>
  <a href="https://www.linkedin.com/company/futurrizon-technologies/">
    LinkedIn
  </a>
</p>
`;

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
        from: {
          emailAddress: {
            address: "business@futurrizontech.onmicrosoft.com",
          },
        },
      },
    });
  } catch (err) {
    console.log(err);
  }
};
export default sendMail;
