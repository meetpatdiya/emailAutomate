import { Groq } from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const clientGroQ = new Groq({
  apiKey: process.env.GROQ_API,
});

async function askAI(dataObject) {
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
 
Instructions:
- Use ONLY the information provided above.
- Do not use external knowledge or make assumptions.
- If any information is missing, simply ignore it.
- Briefly relate one relevant Futurrizon solution to the recipient's industry or role.
- Keep the email personalized, professional, and conversational.
- Start with "Hello {First Name}" (or "Hello" if the name is unavailable).
- Write exactly two short paragraphs.
- End with a simple call-to-action asking if they would be open to a short discussion.
 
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
