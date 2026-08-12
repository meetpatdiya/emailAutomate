const getFooter = (unsubscribeUrl = "#", trackingUrl = "#") => {

  const bookUrl = `${trackingUrl}/book`;
  const instagramUrl = `${trackingUrl}/instagram`;
  const linkedinUrl = `${trackingUrl}/linkedin`;
  const websiteUrl = `${trackingUrl}/explore`;
  const expertUrl = `${trackingUrl}/talk`;
  
  return ` 
<div style="margin: 0; padding: 25px; font-family: Arial, sans-serif; background: #fff; color: #444;">
      <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />
 
      <div style="text-align: center; color: #555;">
        <p style="margin: 0; font-size: 22px; font-weight: bold; color: #222;">Futurrizon Technologies</p>
        <p style="margin: 10px 0 25px; font-size: 16px; color: #666;">Connect with us</p>
 
        <table align="center" cellpadding="0" cellspacing="0" role="presentation" style="margin: 0 auto;">
          <tr>
            <td style="padding: 0 18px; text-align: center; vertical-align: top;">
              <a href=${expertUrl} target="_blank" style="text-decoration: none; color: #7c3aed; display: inline-block; width: 100%;">
                <img src="https://cdn-icons-png.flaticon.com/512/4140/4140048.png" width="42" alt="Talk with Experts" style="display: block; margin: 0 auto 8px;" />
                <span style="font-size: 14px; font-weight: bold; display: block; line-height: 1.2;">Talk with<br />Experts</span>
              </a>
            </td>
   
            <td style="padding: 0 18px; text-align: center; vertical-align: top;">
              <a href=${websiteUrl} target="_blank" style="text-decoration: none; color: #7c3aed; display: inline-block; width: 100%;">
                <img src="https://cdn-icons-png.flaticon.com/512/3126/3126647.png" width="42" alt="Explore Solutions" style="display: block; margin: 0 auto 8px;" />
                <span style="font-size: 14px; font-weight: bold; display: block; line-height: 1.2;">Explore<br />Solutions</span>
              </a>
            </td>
 
            <td style="padding: 0 18px; text-align: center; vertical-align: top;">
              <a href=${linkedinUrl} target="_blank" style="text-decoration: none; color: #7c3aed; display: inline-block; width: 100%;">
                <img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" width="42" alt="LinkedIn" style="display: block; margin: 0 auto 8px;" />
                <span style="font-size: 14px; font-weight: bold; display: block; line-height: 1.2;">LinkedIn</span>
              </a>
            </td>
 
            <td style="padding: 0 18px; text-align: center; vertical-align: top;">
              <a href=${instagramUrl} target="_blank" style="text-decoration: none; color: #7c3aed; display: inline-block; width: 100%;">
                <img src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png" width="42" alt="Instagram" style="display: block; margin: 0 auto 8px;" />
                <span style="font-size: 14px; font-weight: bold; display: block; line-height: 1.2;">Instagram</span>
              </a>
            </td>
          </tr>
        </table>
 
        <p style="margin: 28px 0 18px; font-size: 16px; line-height: 1.4;">
          Have a project in mind? Let's connect and explore how we can help.
        </p>
 
        <table align="center" cellpadding="0" cellspacing="0" role="presentation" style="margin-top: 28px; margin-left: auto; margin-right: auto;">
          <tr>
            <td style="vertical-align: middle; padding-right: 12px;">
              <a href="${bookUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: #2563eb; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 15px; font-weight: bold;">
                📅 Book a Meeting
              </a>
            </td>
            <td style="vertical-align: middle; padding-left: 12px;">
              <a href="${unsubscribeUrl}" style="color: #7c3aed; font-size: 15px; font-weight: bold; text-decoration: underline;">
                Unsubscribe
              </a>
            </td>
          </tr>
        </table>
 
         <p style="margin-top: 20px; font-size: 12px; color: #888;">© ${new Date().getFullYear()} Futurrizon Technologies. All rights reserved.</p>
      </div>
    </div>
`;
};
export default getFooter;
