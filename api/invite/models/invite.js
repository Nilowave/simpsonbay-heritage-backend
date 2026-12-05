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
      const existing = await strapi.services.invite.findOne({ email: data.email });
      if (existing) {
        throw strapi.errors.badRequest("This email has already been invited");
      }

      const v1options = {
        msecs: new Date().getTime(),
      };
      const uuid = uuidv1(v1options);
      const link = `${process.env.API_DOMAIN}/register/${uuid}`;
      data.code = uuid;
      data.invite_link = link;

      try {
        const res = await strapi.services.invite.sendInviteEmail(data.email, link);
        console.log("email send success", res);
        data.email_sent = true;
        data.email_sent_at = new Date().toISOString();
        data.email_error = null;
      } catch (err) {
        console.error(err);
        console.log("error sending email", err.response ? err.response.body : err.message);
        data.email_sent = false;
        data.email_sent_at = null;
        data.email_error = err.message || "Failed to send invite email";
      }
    },
  },
};
