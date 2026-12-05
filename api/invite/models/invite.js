"use strict";
const { v1: uuidv1 } = require("uuid");
const { findInvite } = require("../../group-invite/controllers/group-invite");

/**
 * Read the documentation (https://strapi.io/documentation/developer-docs/latest/development/backend-customization.html#lifecycle-hooks)
 * to customize this model
 */

module.exports = {
  lifecycles: {
    beforeCreate: async (data) => {
      const invites = await strapi.services.invite.find();
      const exists = invites.filter((invite) => invite.email === data.email);
      if (exists.length) {
        throw strapi.errors.badRequest("This email has already been invited");
      }

      const v1options = {
        msecs: new Date().getTime(),
      };
      const uuid = uuidv1(v1options);
      const link = `${process.env.API_DOMAIN}/register/${uuid}`;
      data.code = uuid;
      data.invite_link = link;

      await strapi.plugins["email"].services.email
        .send({
          to: data.email,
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
        })
        .then((res) => {
          console.log("email send success", res);
        })
        .catch((err) => {
          console.error(err);
          console.log("error sending email", err.response ? err.response.body : err.message);
        });
    },
  },
};
