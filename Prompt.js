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
                content:`You are an expert B2B cold email copywriter.
                Generate a highly personalized cold outreach email using the information below.   
                Company Website:
                ${dataObject.websiteUrl}
                
                Company Name:
                ${dataObject.companyName}
                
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
                
                Instructions:
                - First, analyze the company website to understand what the company does.
                - Use publicly available information about the company and the recipient's role if available.
                - If possible, mention one relevant fact about the company or the recipient that makes the email feel personalized.
                - Do NOT invent facts. If information cannot be verified, simply don't mention it.
                - The email should sound natural and human-written, not AI-generated.
                - Show that you have researched the company.
                - Explain briefly how our solution could help their business based on their industry.
                - End with a simple call-to-action asking if they are open to a short discussion.
                - first write hello then firtName given then in next line give me first paragraph which has the main line then in second and last paragraph about call
                
                Rules:
                1. Write in a professional and friendly tone.
                2. Keep the email under 150 words.
                3. Do not use emojis.
                4. Address the recipient by their first name.
                5. If the company name is unavailable, use "your company".
                6. If the recipient's name is unavailable, use "Hello".
                7. Return ONLY the email body.
                8. Do not include a subject line.
                9. Do not use placeholders like [Company] or [Name].
                10. Do not fabricate achievements, products, or LinkedIn details.`
            }
        ],
        // model: "llama-3.1-8b-instant"
        model:"openai/gpt-oss-20b"
    });
    // console.log(
    //     response.choices[0].message.content
    // );
    console.log("********EMAIL CONTENT GENERATED*********")
     return response.choices[0].message.content
}
export default askAI