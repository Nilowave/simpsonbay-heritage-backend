'use strict';

/**
 * copylink.js controller
 *
 * @description: A set of functions called "actions" of the `copylink` plugin.
 */

module.exports = {

  /**
   * Default action.
   *
   * @return {Object}
   */

  index: async (ctx) => {
    // Add your own logic here.

    // Send 200 `ok`
    ctx.send({
      message: 'ok'
    });
  },

  resendInvite: async (ctx) => {
    const { id } = ctx.params;

    try {
      const updated = await strapi.services.invite.resend(id);
      ctx.send({
        ok: true,
        email_sent: updated.email_sent,
        email_sent_at: updated.email_sent_at,
        email_error: updated.email_error,
      });
    } catch (err) {
      if (err.statusCode === 404) {
        return ctx.notFound(err.message);
      }
      return ctx.badRequest(err.message || 'Failed to resend invite email');
    }
  }
};
