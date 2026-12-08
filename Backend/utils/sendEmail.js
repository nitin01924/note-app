import SibApiV3Sdk from "sib-api-v3-sdk";

const getEmailConfiguration = () => {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL, CLIENT_URL } = process.env;

  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL || !CLIENT_URL) {
    const error = new Error(
      "Email service is not configured. Set BREVO_API_KEY, BREVO_SENDER_EMAIL, and CLIENT_URL.",
    );
    error.statusCode = 503;
    throw error;
  }

  return { BREVO_API_KEY, BREVO_SENDER_EMAIL, CLIENT_URL };
};

const toEmailServiceError = (error) => {
  const providerMessage =
    error.response?.body?.message || error.response?.body?.code || error.message;
  const serviceError = new Error(`Unable to send email: ${providerMessage}`);
  serviceError.statusCode = 502;
  return serviceError;
};

//
// !!==================== Verification Email ====================!!
//

export const sendVerificationEmail = async (email, token) => {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL, CLIENT_URL } =
    getEmailConfiguration();
  const defaultClient = SibApiV3Sdk.ApiClient.instance;

  defaultClient.authentications["api-key"].apiKey = BREVO_API_KEY;

  const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
  try {
    const verifyLink = `${CLIENT_URL}/verify-email?token=${token}`;
    console.log("📨 Sending verification email...");

    await apiInstance.sendTransacEmail({
      sender: {
        name: "Notes App",
        email: BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: email,
        },
      ],

      subject: "Verify your email",

      htmlContent: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        
        <h2 style="color: #111;">Verify your email</h2>

        <p>Hi,</p>

        <p>
          Welcome to <b>Notes App</b> 🧧
        </p>

        <p>
          Please confirm your email address to activate your account.
        </p>

        <a href="${verifyLink}" 
          style="
            display: inline-block;
            padding: 10px 16px;
            background-color: #16a34a;
            color: #fff;
            text-decoration: none;
            border-radius: 6px;
            margin-top: 10px;
          ">
          Verify Email
        </a>

        <p style="margin-top: 20px;">
          If you didn’t create this account, you can safely ignore this email.
        </p>

        <hr style="margin: 20px 0;" />

        <p style="font-size: 12px; color: #777;">
          — Notes App Team
        </p>

      </div>
      `,
    });

    console.log("✅ Verification email sent");
  } catch (error) {
    console.error("Verification email failed:", error.response?.body || error.message);
    throw toEmailServiceError(error);
  }
};

//
// !!==================== Reset Password Email ====================!!
//

export const sendResetPasswordEmail = async (email, token) => {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL, CLIENT_URL } =
    getEmailConfiguration();
  const defaultClient = SibApiV3Sdk.ApiClient.instance;

  defaultClient.authentications["api-key"].apiKey = BREVO_API_KEY;

  const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

  try {
    const resetLink = `${CLIENT_URL}/reset-password?token=${token}`;

    console.log("📨 Sending reset password email...");

    await apiInstance.sendTransacEmail({
      sender: {
        name: "Notes App",
        email: BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: email,
        },
      ],

      subject: "Reset your password",

      htmlContent: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        
        <h2 style="color: #111;">Reset your password</h2>

        <p>Hi,</p>

        <p>
          We received a request to reset your password for your <b>Notes App</b> account.
        </p>

        <p>
          Click the button below to reset your password:
        </p>

        <a href="${resetLink}" 
          style="
            display: inline-block;
            padding: 10px 16px;
            background-color: #2563eb;
            color: #fff;
            text-decoration: none;
            border-radius: 6px;
            margin-top: 10px;
          ">
          Reset Password
        </a>

        <p style="margin-top: 20px;">
          This link will expire in <b>10 minutes</b>.
        </p>

        <p style="margin-top: 10px;">
          If you didn’t request this, you can safely ignore this email.
        </p>

        <hr style="margin: 20px 0;" />

        <p style="font-size: 12px; color: #777;">
          — Notes App Team
        </p>

      </div>
      `,
    });

    console.log("✅ Reset password email sent");
  } catch (error) {
    console.error("Reset password email failed:", error.response?.body || error.message);
    throw toEmailServiceError(error);
  }
};
