"use strict";

const { v1: uuidv1 } = require("uuid");

/**
 * Send the invite registration email for a single invite record.
 */
async function sendInviteEmail(email, link) {
  return strapi.plugins["email"].services.email.send({
    to: email,
    subject: "You're invited to Simpsonbay Heritage",
    text: [
      "You have been invited to join Simpsonbay Heritage.",
      "",
      `Complete your registration using this link: ${link}`,
    ].join("\n"),
    html: [
      `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px; margin: 0 auto;">`,
      `  <h2>You're invited to Simpsonbay Heritage</h2>`,
      `  <p>You have been invited to create an account on Simpsonbay Heritage.</p>`,
      `  <p style="margin: 24px 0;">`,
      `    <a href="${link}" style="background-color: #1f2937; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Complete Registration</a>`,
      `  </p>`,
      `  <p>Or copy and paste this link into your browser:</p>`,
      `  <p><a href="${link}">${link}</a></p>`,
      `</div>`,
    ].join("\n"),
  });
}

/**
 * Resend the invite email for an existing invite by ID and update delivery tracking fields.
 */
async function resend(id) {
  const invite = await strapi.services.invite.findOne({ id });
  if (!invite) {
    throw strapi.errors.notFound("Invite not found");
  }

  if (!invite.email) {
    throw strapi.errors.badRequest("Invite does not have an email address");
  }

  const code = invite.code || uuidv1({ msecs: Date.now() });
  const link =
    invite.invite_link ||
    (process.env.API_DOMAIN ? `${process.env.API_DOMAIN}/register/${code}` : "");

  if (!link) {
    throw strapi.errors.badRequest("Invite link is missing");
  }

  try {
    const res = await sendInviteEmail(invite.email, link);
    console.log("email resend success", res);

    return strapi.services.invite.update(
      { id: invite.id },
      {
        code,
        invite_link: link,
        email_sent: true,
        email_sent_at: new Date().toISOString(),
        email_error: null,
      }
    );
  } catch (err) {
    console.error(err);
    const errorMessage = err.message || "Failed to send invite email";
    await strapi.services.invite.update(
      { id: invite.id },
      {
        email_sent: false,
        email_error: errorMessage,
      }
    );
    throw err;
  }
}

module.exports = {
  sendInviteEmail,
  resend,
};
