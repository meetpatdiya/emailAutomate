import { Groq } from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const clientGroQ = new Groq({
  apiKey: process.env.GROQ_API,
});

async function askAI(dataObject,isSecondEmail = false) {

   const emailTypeInstructions = isSecondEmail
    ? `
This is a FOLLOW-UP email.

Follow-up rules:
- Do not introduce the company or services again in detail.
- Assume the recipient has already received the previous email.
- Keep the message short, natural, and conversational.
- Briefly reference the previous outreach without repeating its full content.
- Do not sound pushy or desperate.
- Ask whether they had a chance to consider the previous message.
- Start with follow up on the previous email and reference the recipient's company or role.
- You can assume that privous email was written by you and was sent to the recipient.
- Mention only the most relevant Futurrizon capability instead of listing all services.
- End with a simple call-to-action asking if they would be open to a short discussion.
- Keep the email under 100 words.
- Write exactly two short paragraphs.
`
    : `
This is the FIRST outreach email.

First-email rules:
- Introduce the relevant Futurrizon capability naturally.
- Personalize the email using the recipient/company information provided.
- Briefly relate one relevant Futurrizon solution to the recipient's industry or role.
- End with a simple call-to-action asking if they would be open to a short discussion.
- Keep the email under 150 words.
- Write exactly two short paragraphs.
`;

  const response = await clientGroQ.chat.completions.create({
    messages: [
      {
        role: "user",
        content: `You are an expert B2B cold email copywriter.
 
Generate a personalized cold outreach email using ONLY the information provided below.
 
Recipient Information:
 
Company Name:
${dataObject.companyName}
 
Company Website:
${dataObject.websiteUrl}
 
Industry:
${dataObject.industry}
 
Location:
${dataObject.address}
 
Number of Employees:
${dataObject.employees}
 
Recipient Name:
${dataObject.firstName}
 
Recipient Job Title:
${dataObject.title}
 
About Futurrizon Technologies:
 
Futurrizon Technologies helps businesses accelerate digital transformation using Microsoft 365, SharePoint, Power Apps, Power Automate, Power BI, Azure, AI solutions, workflow automation, document management, and custom business applications. Our goal is to help organizations automate manual processes, improve collaboration, increase productivity, and build secure, scalable business solutions.
 
Instructions:${emailTypeInstructions}
 
Rules:
1. Keep the email under 150 words.
2. Do not use emojis.
3. Do not include a subject line.
4. Return ONLY the email body.
5. Do not use placeholders such as [Company] or [Name].
6. Do not fabricate facts, achievements, products, or recipient details.
7. Mention only the most relevant Futurrizon capability instead of listing all services
.`,
      },
    ],
    // model: "llama-3.1-8b-instant"
    model: "openai/gpt-oss-20b",
  });
  // console.log(
  //     response.choices[0].message.content
  // );
  console.log("********EMAIL CONTENT GENERATED*********");
  return response.choices[0].message.content;
}
export default askAI;
