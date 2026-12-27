export class GenericPage {
  /**
   * @param {import("./index.js").PageID} name
   * @param {Object<string,string|undefined>} [args]
   */
  static initiatePageUpdate(name, args) {
    const pageData = { name: name, args: args };
    document.location.hash = JSON.stringify(pageData);
  }

  /**
   * @param {Object<string,string>|undefined} _args
   */
  static populatePage(_args) {
    throw new Error("must be implemented by subclass");
  }
}
