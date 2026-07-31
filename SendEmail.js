const sendMail = async(emailAddress,content)=>{
    try {
        await client
            .api(`/users/${process.env.SENDER_EMAIL}/sendMail`)
            .post({
                message: {
                    subject: "Hello from Graph API",
                    body: {
                        contentType: "Text",
                        content: `${content}`,
                    },
                    toRecipients: [
                        {
                            emailAddress: {
                                address: `${emailAddress}`,
                            },
                        },
                    ],
                    "from":{
                        "emailAddress":{
                            "address":"business@futurrizontech.onmicrosoft.com"
                        }
                    }
                },
            });
    } catch (err) {
        console.log(err);    
    }
}
export default sendMail