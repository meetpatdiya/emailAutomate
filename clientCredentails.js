import dotenv from "dotenv";
dotenv.config();
import { Client } from "@microsoft/microsoft-graph-client";
import { ClientSecretCredential } from "@azure/identity";
export const credentialName = new ClientSecretCredential(
    process.env.TENANT_ID,
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
);

export const clientName = Client.initWithMiddleware({
    authProvider: {
        getAccessToken: async () => {
            const token = await credentialName.getToken(
                "https://graph.microsoft.com/.default"
            );
            return token.token;
        },
    },
});
