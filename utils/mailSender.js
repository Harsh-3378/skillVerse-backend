const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
dotenv.config();

const mailSender = async (email, title, body) => {
    try{
            // Validate environment variables
            if (!process.env.MAIL_HOST || !process.env.MAIL_USER || !process.env.MAIL_PASS) {
                throw new Error("Email configuration is missing. Please check MAIL_HOST, MAIL_USER, and MAIL_PASS environment variables.");
            }

            console.log("[MAIL] Configuring transporter...");
            console.log("[MAIL] Host:", process.env.MAIL_HOST);
            console.log("[MAIL] User:", process.env.MAIL_USER);

            let transporter = nodemailer.createTransport({
              host: process.env.MAIL_HOST,
              port: 587,
              secure: false, // true for 465, false for other ports
              auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS,
              },
              connectionTimeout: 10000, // 10 seconds
              greetingTimeout: 10000,
              socketTimeout: 10000,
              tls: {
                rejectUnauthorized: false,
                ciphers: 'SSLv3'
              },
              debug: true, // Enable debug output
              logger: true // Log to console
            });

            // Verify transporter configuration
            console.log("[MAIL] Verifying transporter...");
            await transporter.verify();
            console.log("[MAIL] ✅ Transporter verified successfully");

            console.log("[MAIL] Sending email to:", email);
            let info = await transporter.sendMail({
                from: `"SkillVerse Platform" <${process.env.MAIL_USER}>`,
                to: email,
                subject: title,
                html: body,
            });
            
            console.log("[MAIL] ✅ Email sent successfully!");
            console.log("[MAIL] Message ID:", info.messageId);
            console.log("[MAIL] Response:", info.response);
            
            return info;
    }
    catch(error) {
        console.error("[MAIL] ❌ Error sending email");
        console.error("[MAIL] Error message:", error.message);
        console.error("[MAIL] Error code:", error.code);
        console.error("[MAIL] Error command:", error.command);
        
        if (error.code === 'ETIMEDOUT' || error.code === 'ECONNECTION') {
            console.error("[MAIL] 🔴 CONNECTION TIMEOUT - Gmail may be blocking Render's IP");
            console.error("[MAIL] 💡 Solution: Use SendGrid, Mailgun, or another email service");
        }
        
        throw error; // Re-throw to handle in calling function
    }
}


module.exports = mailSender;
