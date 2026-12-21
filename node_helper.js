/* Magic Mirror
 * Node Helper: MMM-kudos
 *
 * By Thomas Mohaupt
 * MIT Licensed.
 */

const NodeHelper = require("node_helper");
const Log = require("logger");

module.exports = NodeHelper.create({
  // Longer messages are cut in the log.
  maxMessageLength: 1000,

  /**
   * Write failed `remoteFile` loads, reported by the browser, to the server
   * log (e.g. the pm2 logs). Any client of the mirror can send messages, so
   * control characters (e.g. newlines) are replaced and the length is limited.
   * @param {string} notification name of the notification
   * @param {*} payload the error message
   */
  socketNotificationReceived: function (notification, payload) {
    if (notification !== "KUDOS_LOAD_FAILED" || typeof payload !== "string") {
      return;
    }
    const message = payload.slice(0, this.maxMessageLength).replace(/\p{Cc}+/gu, " ");
    Log.error(`${this.name}: ${message}`);
  },
});
