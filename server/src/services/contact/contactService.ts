import CONFIG from "../../config";
import { ContactFormState } from "../../models/types";
import { DBCollectionsEnum } from "../../models/mongoDb/index";
import SMTPTransport from "nodemailer/lib/smtp-transport";
import { SalesContact } from "../../models/types/database";
import fs from "fs";
import { google } from "googleapis";
import handlebars from "handlebars";
import nodeMailer from "nodemailer";
import path from "path";
import { saveToDb } from "../../models/mongoDb";

type ContactSupportParams = ContactFormState & {
  appUrl: string; // Add appUrl to the type
};

const oAuth2Client = new google.auth.OAuth2(
  CONFIG.GMAIL_CLIENT_ID,
  CONFIG.GMAIL_CLIENT_SECRET
);

oAuth2Client.setCredentials({
  refresh_token: CONFIG.GMAIL_REFRESH_TOKEN,
});

export const handleBookDiscoveryCall = async (props: ContactSupportParams) => {
  const { name, email, companyName, phoneNumber, appUrl } = props;

  // Save the contact submission to database
  const salesContact: SalesContact = {
    name,
    email,
    companyName,
    phoneNumber,
    createdAt: new Date(),
  };
  await saveToDb(salesContact, DBCollectionsEnum.sales_contacts);

  try {
    const { token: accessToken } = await oAuth2Client.getAccessToken();

    const transporter = nodeMailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: CONFIG.GMAIL_SENDER,
        clientId: CONFIG.GMAIL_CLIENT_ID,
        clientSecret: CONFIG.GMAIL_CLIENT_SECRET,
        refreshToken: CONFIG.GMAIL_REFRESH_TOKEN,
        accessToken,
      },
      debug: true,
      logger: true,
    } as SMTPTransport.Options);

    // Load and compile template
    const templatePath = path.resolve(
      __dirname,
      "../../templates/contactEmailTemplate.hbs"
    );
    console.log("ℹ️  Resolved template path:", templatePath);
    console.log("ℹ️  Template file exists:", fs.existsSync(templatePath));
    if (!fs.existsSync(templatePath)) {
      throw new Error(`❌ Template file not found at path: ${templatePath}`);
    }
    const templateSource = fs.readFileSync(templatePath, "utf-8");
    const compiledTemplate = handlebars.compile(templateSource);

    // Fill with dynamic data
    const htmlBody = compiledTemplate({
      name,
      email,
      companyName,
      phoneNumber,
      date: new Date().toLocaleString("en-GB"),
      websiteURL: appUrl,
    });

    // Mail options for the admin
    const mailOptionsAdmin = {
      from: CONFIG.GMAIL_SENDER,
      to: CONFIG.GMAIL_FORWARD_TO,
      subject: `📬 New Contact Form Submission: ${companyName}`,
      // text: `You have received a new message from ${name} | (${email}):\n\n${phoneNumber}`,
      html: htmlBody,
    };

    // // Mail options for the user
    // const mailOptionsUser = {
    //   from: CONFIG.GMAIL_SENDER,
    //   to: email,
    //   // to: CONFIG.EMAIL,
    //   subject: "Thank you for contacting us!",
    //   text: `Hello ${name},\n\nThank you for reaching out. We have received your message and will get back to you as soon as possible.\n\nWe might contact ${companyName} at ${phoneNumber}\n\nBest regards,\nThe Hirivo Team`,
    // };

    // Send email to the admin
    await transporter.sendMail(mailOptionsAdmin);

    // // Send confirmation email to the user
    // await transporter.sendMail(mailOptionsUser);

    console.log("✅ Email sent and contact saved successfully", {
      adminEmail: CONFIG.GMAIL_SENDER,
      forwardToEmail: CONFIG.GMAIL_FORWARD_TO,
      userEmail: email,
    });
  } catch (error) {
    console.error("❌ Failed to send email or save contact!", {
      error,
    });
  }
};
