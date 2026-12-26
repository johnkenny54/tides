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
    if (typeof localStorage === "undefined") {
      console.error(`localStorage undefined logging message "${message}"`);
      return;
    }

    const ts = Temporal.Now.zonedDateTimeISO();

    const currentLogStr = localStorage.getItem(LOG_KEY);
    /** @type {LogEntryArray} */
    const currentLog = currentLogStr === null ? [] : JSON.parse(currentLogStr);
    currentLog.push({ message: message, time: ts.toString() });
    while (currentLog.length > 40) {
      currentLog.shift();
    }
    localStorage.setItem(LOG_KEY, JSON.stringify(currentLog));
  }
}
