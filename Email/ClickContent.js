import crypto from "crypto"

const wrapEmail = (bodyHtml) => `
<div style="font-family: Arial, Helvetica, sans-serif; font-size: 15px; line-height: 1.6; color: #333333; max-width: 600px; margin: 0 auto;">
  ${bodyHtml}
</div>
`;

const buttonLinks = `
  <p style="margin: 24px 0;">
    <a href="https://calendly.com/futurrizon/30min" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; margin-right: 10px;">Book a Free Review</a>
    <a href="https://futurrizon.com/" style="display: inline-block; padding: 12px 24px; background-color: #f3f4f6; color: #2563eb; text-decoration: none; border-radius: 6px; font-weight: bold; border: 1px solid #2563eb;">Visit Solution</a>
  </p>
`;

const clickContentA = (FirstName) => wrapEmail(`
  <p>Hi ${FirstName},</p>
  <p>We're currently offering a limited number of businesses a <b>complimentary technology &amp; automation review</b>.</p>
  <p>In just 20 minutes, we'll walk through your current workflow and pinpoint areas where automation, AI, or smarter software could save your team time and cut down on manual work.</p>
  <p>No obligation to work with us afterward — it's simply a free, no-strings-attached session.</p>
  <p>If you'd like to grab a slot, here are a couple of quick links:</p>
  ${buttonLinks}
  <p>Best,<br>Futurrizon Technologies</p>
`);

const clickContentB = (FirstName) => wrapEmail(`
  <p>Hey ${FirstName},</p>
  <p>We're setting aside a small number of <b>free technology &amp; automation audits</b> for select businesses right now.</p>
  <p>It only takes 20 minutes — we'll dig into how your team currently works and flag spots where AI or better tooling could cut down on wasted time.</p>
  <p>No strings attached, and zero obligation to move forward afterward.</p>
  <p>Want in? Here's how to grab a time:</p>
  ${buttonLinks}
  <p>Best,<br>Futurrizon Technologies</p>
`);

const clickContentC = (FirstName) => wrapEmail(`
  <p>Hi ${FirstName},</p>
  <p>For a limited time, we're offering a handful of businesses a <b>free technology &amp; automation assessment</b>, no charge.</p>
  <p>In a quick 20-minute session, we'll review how your workflow runs today and point out where automation or smarter software could lighten the load.</p>
  <p>There's no pressure to work with us after — it's purely informational.</p>
  <p>Ready to book your spot?</p>
  ${buttonLinks}
  <p>Best,<br>Futurrizon Technologies</p>
`);

const clickContentD = (FirstName) => wrapEmail(`
  <p>Hello ${FirstName},</p>
  <p>We're currently running a <b>complimentary automation &amp; tech review</b> for a select group of businesses.</p>
  <p>Just 20 minutes of your time — we'll look at how your team operates now and identify where AI or automation could realistically save hours.</p>
  <p>No obligation, no sales pitch — just insight.</p>
  <p>If that sounds useful, grab a slot below:</p>
  ${buttonLinks}
  <p>Best,<br>Futurrizon Technologies</p>
`);

const clickContentE = (FirstName) => wrapEmail(`
  <p>Hi ${FirstName},</p>
  <p>We've opened up a few <b>free tech &amp; automation reviews</b> for businesses like yours this month.</p>
  <p>In 20 minutes, we'll walk through your current workflow together and flag where automation or AI tools could realistically save your team time.</p>
  <p>No commitment needed afterward — this one's on us.</p>
  <p>Happy to find a time that works:</p>
  ${buttonLinks}
  <p>Best,<br>Futurrizon Technologies</p>
`);

const templates = [clickContentA, clickContentB, clickContentC, clickContentD, clickContentE];

function pickTemplateIndex(identifier) {
  const hash = crypto.createHash('md5').update(String(identifier)).digest('hex');
  const num = parseInt(hash.substring(0, 8), 16);
  return num % templates.length;
}

function getClickEmailHtml(identifier, FirstName) {
  const index = pickTemplateIndex(identifier);
  return templates[index](FirstName);
}

export default getClickEmailHtml