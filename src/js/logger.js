export class Logger {
  /**
   * @param {string} message
   */
  static log(message) {
    const ts = Temporal.Now.zonedDateTimeISO();

    const currentLogStr = localStorage.getItem("log");
    const currentLog = currentLogStr === null ? [] : JSON.parse(currentLogStr);
    currentLog.push({ message: message, time: ts });
    localStorage.setItem("log", JSON.stringify(currentLog));
  }
}
