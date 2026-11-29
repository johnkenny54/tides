const LOG_KEY = "tidy-log";

export class Logger {
  /**
   * @returns {{message:string,time:Temporal}[]}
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
    const currentLog = currentLogStr === null ? [] : JSON.parse(currentLogStr);
    currentLog.push({ message: message, time: ts });
    localStorage.setItem(LOG_KEY, JSON.stringify(currentLog));
  }
}
