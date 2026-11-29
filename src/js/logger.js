/**
 * @typedef {{message:string,time:string}[]} LogEntryArray
 */

const LOG_KEY = "tidy-log";

export class Logger {
  /**
   * @returns {LogEntryArray}
   */
  static getEntries() {
    const currentLogStr = localStorage.getItem(LOG_KEY);
    return currentLogStr === null ? [] : JSON.parse(currentLogStr);
  }

  /**
   * @param {string} message
   */
  static log(message) {
    const ts = Temporal.Now.zonedDateTimeISO();

    const currentLogStr = localStorage.getItem(LOG_KEY);
    /** @type {LogEntryArray} */
    const currentLog = currentLogStr === null ? [] : JSON.parse(currentLogStr);
    currentLog.push({ message: message, time: ts.toString() });
    while (currentLog.length > 10) {
      currentLog.shift();
    }
    localStorage.setItem(LOG_KEY, JSON.stringify(currentLog));
  }
}
