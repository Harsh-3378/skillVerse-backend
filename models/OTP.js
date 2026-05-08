const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");
const emailTemplate = require("../templates/emailVerificationTemplate");
const OTPSchema = new mongoose.Schema({
	email: {
		type: String,
		required: true,
	},
	otp: {
		type: String,
		required: true,
	},
	createdAt: {
		type: Date,
		default: Date.now,
		expires: 60 * 5, // The document will be automatically deleted after 5 minutes of its creation time
	},
});

// Define a function to send emails
async function sendVerificationEmail(email, otp) {
	try {
		console.log(`[OTP EMAIL] Attempting to send verification email to: ${email}`);
		console.log(`[OTP EMAIL] Using MAIL_HOST: ${process.env.MAIL_HOST}`);
		console.log(`[OTP EMAIL] Using MAIL_USER: ${process.env.MAIL_USER}`);
		
		const mailResponse = await mailSender(
			email,
			"Verification Email - SkillVerse",
			emailTemplate(otp)
		);
		
		if (mailResponse) {
			console.log("[OTP EMAIL] ✅ Email sent successfully!");
			console.log("[OTP EMAIL] Message ID:", mailResponse.messageId);
		}
		
		return mailResponse;
	} catch (error) {
		console.error("[OTP EMAIL] ❌ Failed to send verification email");
		console.error("[OTP EMAIL] Error:", error.message);
		console.error("[OTP EMAIL] Error code:", error.code);
		console.error("[OTP EMAIL] Email:", email);
		
		// Don't throw error to prevent OTP document creation failure
		// The OTP will still be saved and can be verified
		console.error("[OTP EMAIL] ⚠️ WARNING: OTP saved in database but email failed to send");
		console.error("[OTP EMAIL] User can still verify with OTP:", otp);
	}
}

// Define a post-save hook to send email after the document has been saved
OTPSchema.pre("save", async function (next) {
	console.log("[OTP] New OTP document being saved to database");
	console.log("[OTP] Email:", this.email, "| OTP:", this.otp);

	// Only send an email when a new document is created
	if (this.isNew) {
		await sendVerificationEmail(this.email, this.otp);
	}
	next();
});

const OTP = mongoose.model("OTP", OTP Schema);

module.exports = OTP;
