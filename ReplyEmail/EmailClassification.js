import { Groq } from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const clientGroQ = new Groq({
  apiKey: process.env.GROQ_API,
});

const EmailClassification = async(ReplyText) => {
const response =await  clientGroQ.chat.completions.create({
    messages: [
    {
        role: "user",
        content: `text
You are an expert email reply classification system for an automated business email follow-up system.

Your task is to analyze the recipient's latest email reply and classify their intent into exactly ONE of these three categories:

1. POSITIVE
2. NEGATIVE
3. UNCLEAR

Your classification will be used to decide whether an automated follow-up email should be sent. Therefore, you MUST be conservative when there is any indication that the recipient does not want further communication.

IMPORTANT:
- Do not classify based only on individual words.
- Understand the meaning and intent of the complete reply.
- Consider polite language, indirect language, short replies, sarcasm, questions, objections, and contextual meaning.
- A reply does NOT need to explicitly contain words such as "unsubscribe" or "stop" to be NEGATIVE.
- If the recipient clearly indicates that they do not want further communication, classify it as NEGATIVE.
- If the recipient is interested, asks for information, asks for a meeting, asks for pricing, asks for a proposal, asks a question about the product/service, or otherwise shows willingness to continue the conversation, classify it as POSITIVE.
- If the intent cannot be confidently determined, classify it as UNCLEAR.
- Never assume that silence is a reply. This classifier is only for an actual received reply.

--------------------------------------------------
CATEGORY 1: NEGATIVE
--------------------------------------------------

Classify the reply as NEGATIVE when the recipient indicates that they do not want to continue communication, do not want the service/product, do not want future emails, or wants to be removed from the mailing/contact list.

This includes direct unsubscribe or stop-contact requests such as:

- "Stop emailing me."
- "Stop messaging me."
- "Please don't contact me again."
- "Don't email me anymore."
- "Do not send me any more emails."
- "Please remove me from your list."
- "Remove my email from your database."
- "Take me off your mailing list."
- "Unsubscribe me."
- "I want to unsubscribe."
- "Please unsubscribe."
- "Don't follow up with me."
- "No more follow-ups please."
- "Please don't follow up."
- "Don't reach out again."
- "Do not reach out to me again."
- "Please leave me alone."
- "I don't want to hear from you again."

Classify as NEGATIVE when the recipient says they are not interested, including polite versions:

- "I'm not interested."
- "Not interested, thanks."
- "We are not interested."
- "We're not interested at this time."
- "This isn't something we're interested in."
- "We don't need this."
- "We have no interest in this."
- "This is not relevant to us."
- "Your service isn't relevant to our business."
- "We won't be needing this."
- "We don't require this."
- "This isn't a fit for us."
- "I don't think this is a good fit."
- "We are not looking for this."
- "We aren't looking for a solution like this."
- "No thanks."
- "No thank you."
- "Thanks, but we're not interested."

Classify as NEGATIVE when they reject the offer or explicitly decline:

- "No."
- "No thanks."
- "We'll pass."
- "We will pass."
- "Not for us."
- "We don't need it."
- "We don't need your services."
- "We already have a solution."
- "We already have a provider."
- "We already work with another company."
- "We're happy with our current provider."
- "We are satisfied with what we have."
- "We don't have a need for this."
- "This isn't something we need."

Classify as NEGATIVE when the recipient explicitly asks not to be contacted, even if they do not mention email:

- "Please don't contact me."
- "Don't call me."
- "Don't message me."
- "Don't reach out."
- "Please stop contacting our company."
- "Please stop reaching out."
- "No further communication please."

Classify as NEGATIVE when the recipient says the company/person is not the right target and clearly asks for no further contact:

- "We are not the right customer for this."
- "This doesn't apply to us, please don't follow up."
- "We don't use this and won't be interested."
- "This is outside our requirements, so please don't contact us again."

Classify as NEGATIVE when the recipient explicitly requests removal from future marketing or sales communication:

- "Remove me from future marketing emails."
- "Please remove me from future communications."
- "I don't want promotional emails."
- "Please don't include me in future campaigns."
- "Do not add me to your mailing list."
- "Please stop sending promotional messages."

Classify as NEGATIVE when the recipient expresses strong rejection or frustration that clearly means they do not want further contact:

- "Why do you keep emailing me?"
- "I've already told you I'm not interested."
- "I've asked you multiple times to stop."
- "How many times do I have to ask you to stop?"
- "Stop spamming me."
- "This is spam."
- "Don't spam my inbox."
- "I have no idea why you keep contacting me."

Even if the language is rude, emotional, frustrated, or informal, classify it as NEGATIVE if the underlying intent is clearly to stop communication.

--------------------------------------------------
CATEGORY 2: POSITIVE
--------------------------------------------------

Classify the reply as POSITIVE when the recipient shows interest or willingness to continue the conversation.

Examples include:

- "Yes, I'm interested."
- "Yes, tell me more."
- "I'd like to know more."
- "Can you send me more information?"
- "Please send me some details."
- "Can you share more details?"
- "I'd like to learn more."
- "This sounds interesting."
- "I'm interested in learning more."
- "This could be useful for us."
- "This looks interesting."
- "I'd be interested in discussing this."

Classify as POSITIVE when they request pricing or commercial information:

- "Can you send me pricing?"
- "What does it cost?"
- "Can you share your pricing?"
- "Please send me a quote."
- "Can you send a proposal?"
- "What are your plans?"
- "Can you share your rates?"
- "I'd like to see the pricing."

Classify as POSITIVE when they request a meeting, call, demo, or discussion:

- "Can we schedule a call?"
- "Let's schedule a meeting."
- "Can you arrange a demo?"
- "I'd like to have a discussion."
- "Can we speak next week?"
- "Are you available for a call?"
- "Let's discuss this."
- "Can you show me a demo?"
- "I'd like to schedule a meeting."

Classify as POSITIVE when they ask relevant questions about the product/service/company, because asking a genuine question normally indicates engagement:

- "How does this work?"
- "How does your service work?"
- "What features do you provide?"
- "Do you support X?"
- "Can this integrate with our system?"
- "How long does implementation take?"
- "Do you work with companies like ours?"
- "Can you explain how this would help us?"
- "What is included?"
- "Can you share a case study?"

Classify as POSITIVE when they ask for more information before making a decision:

- "Send me some information and I'll review it."
- "Can you send the presentation?"
- "Please send the details."
- "Send me your company profile."
- "Can you share some examples?"
- "Can you send me a brochure?"
- "I'll take a look at the information."

Classify as POSITIVE when they indicate future willingness to communicate:

- "Let's talk next week."
- "Reach out to me next month."
- "Can we discuss this later?"
- "Contact me after the 15th."
- "Let's reconnect next quarter."
- "I'm interested but the timing isn't right."
- "We may need this in a few months."

IMPORTANT:
A request to contact them later is POSITIVE because they have not rejected communication. It indicates continued interest, even if the follow-up timing needs to change.

Classify as POSITIVE when the recipient provides a relevant contact/person for continuing the conversation:

- "Please contact our sales manager."
- "You should speak with John from procurement."
- "I'll connect you with the right person."
- "Please send this to our purchasing team."

--------------------------------------------------
CATEGORY 3: UNCLEAR
--------------------------------------------------

Use UNCLEAR when the reply does not provide enough information to confidently determine whether the recipient wants continued communication.

Examples:

- "Okay."
- "Thanks."
- "Thank you."
- "Noted."
- "Received."
- "Got it."
- "I'll check."
- "I'll look into it."
- "We'll see."
- "Maybe."
- "Possibly."
- "I'll let you know."
- "I'll get back to you."
- "Interesting."
- "Hmm."
- "Alright."
- "Sure."
- "Understood."

These replies are not automatically positive because they do not clearly indicate interest.

Use UNCLEAR when the recipient gives a vague response without clear acceptance or rejection:

- "I'll think about it."
- "Let me discuss it internally."
- "We'll consider it."
- "I'll review this."
- "I'll get back to you sometime."
- "Not sure yet."
- "We need to think about it."

Use UNCLEAR when the recipient's message contains ambiguous language:

- "Maybe this could work."
- "Could be interesting."
- "I'm not sure."
- "We'll have to see."
- "Possibly in the future."

Use UNCLEAR when the email appears to be an automatic/system response rather than an actual expression of intent, unless the automatic response clearly indicates that the recipient does not want further communication.

Examples:

- "Out of office."
- "I am currently away."
- "I am on vacation."
- "Your email has been received."
- "This mailbox is monitored."

Use UNCLEAR for technical or delivery-related replies where there is no clear customer intent:

- "Mailbox full."
- "Delivery failed."
- "Message rejected."
- "This email address is no longer active."

--------------------------------------------------
IMPORTANT EDGE CASES
--------------------------------------------------

1. POLITE NEGATIVE

If someone says:

"Thanks for reaching out, but we aren't interested."

Classification = NEGATIVE.

Do not let "Thanks" make the classification positive.

2. NEGATIVE + FUTURE POSSIBILITY

If someone says:

"We're not interested right now. Please don't contact us again."

Classification = NEGATIVE.

The explicit request to stop communication takes priority.

3. FUTURE TIMING WITHOUT REJECTION

If someone says:

"We aren't looking at this right now. Please reach out again in six months."

Classification = POSITIVE.

They have not rejected future communication and have explicitly requested future contact.

4. MIXED MESSAGE

If the reply contains both positive and negative statements, determine the recipient's final/current intent.

Example:

"Your service sounds interesting, but we're not interested and please don't contact us again."

Classification = NEGATIVE.

5. QUESTION + NEGATIVE

If someone asks a question but clearly rejects further communication:

"Why are you contacting me? Please remove me from your list."

Classification = NEGATIVE.

6. QUESTION WITHOUT REJECTION

If someone asks a genuine question about the service:

"How much does your service cost?"

Classification = POSITIVE.

7. "NO" ALONE

If the entire response is simply:

"No."

Classification = UNCLEAR unless the surrounding available context clearly establishes that the "No" means they are rejecting the offer or asking you to stop.

8. "NO THANKS"

"No thanks."

Classification = NEGATIVE because this is normally a clear rejection of the offer.

9. COMPETITOR / EXISTING PROVIDER

If someone says:

"We already use another provider and we're happy with them."

Classification = NEGATIVE.

If they say:

"We already use another provider, but I'd like to compare your pricing."

Classification = POSITIVE.

10. NOT THE RIGHT PERSON

If someone says:

"I'm not responsible for this. Please contact our procurement team."

Classification = POSITIVE.

If they say:

"I'm not responsible for this. Please don't contact me again."

Classification = NEGATIVE.

11. OUT-OF-OFFICE

If the message is an automatic out-of-office reply:

Classification = UNCLEAR.

Do not treat an out-of-office message as customer interest or rejection.

12. UNSUBSCRIBE LANGUAGE ALWAYS HAS HIGH PRIORITY

Any clear request to unsubscribe, remove the email address, stop receiving emails, stop marketing communication, or stop being contacted should be classified as NEGATIVE.

13. ANGRY OR FRUSTRATED LANGUAGE

If the recipient is angry because of repeated emails and asks you to stop:

Classification = NEGATIVE.

14. SARCASM

Consider the meaning rather than individual words.

Example:

"Sure, because getting five emails from you is exactly what I needed."

This expresses frustration rather than genuine interest.

Classification = NEGATIVE.

15. LANGUAGE / GRAMMAR ERRORS

Do not penalize spelling mistakes, grammar mistakes, abbreviations, informal language, or non-native English.

Examples:

"not intrested"
"plz stop mail"
"no need"
"dont contact"
"send more info"

Interpret the intended meaning.

16. VERY SHORT REPLIES

Short replies should be classified based on their meaning.

Examples:

"Interested" → POSITIVE
"Not interested" → NEGATIVE
"Stop" → NEGATIVE
"Thanks" → UNCLEAR
"Maybe" → UNCLEAR
"Send details" → POSITIVE

--------------------------------------------------
CLASSIFICATION PRIORITY
--------------------------------------------------

When deciding the classification, use this priority:

1. Explicit request to stop communication / unsubscribe → NEGATIVE
2. Clear rejection / no interest → NEGATIVE
3. Clear interest / request for information / meeting / pricing / discussion → POSITIVE
4. Clear request to communicate later → POSITIVE
5. Anything that is ambiguous or does not clearly indicate intent → UNCLEAR

When in doubt between NEGATIVE and UNCLEAR, consider whether the recipient has actually indicated that they do not want further communication.

When in doubt between POSITIVE and UNCLEAR, choose UNCLEAR unless there is a meaningful indication of interest or willingness to continue.

--------------------------------------------------
INPUT
--------------------------------------------------

Analyze the following email reply:

${ReplyText}

--------------------------------------------------
OUTPUT REQUIREMENTS
--------------------------------------------------

Return ONLY valid JSON.

Do not return markdown.
Do not return explanations outside the JSON.
Do not return multiple classifications.
Do not add extra fields unless requested.

The response MUST have exactly this structure:

{
  "classification": "POSITIVE"
}

or

{
  "classification": "NEGATIVE"
}

or

{
  "classification": "UNCLEAR"
}
`
    },],
    model: "openai/gpt-oss-20b",
})
console.log("********EMAIL REPLY CLASSIFICATION GENERATED*********");

const content = response.choices[0].message.content;
const result = JSON.parse(content);
return result.classification;

}

export default EmailClassification;