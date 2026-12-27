export class GenericPage {
  /**
   * @param {Object<string,string|undefined>} [args]
   */
  static initiatePageUpdate(args) {
    const pageData = { name: this.name, args: args };
    document.location.hash = JSON.stringify(pageData);
  }

  /**
   * @param {Object<string,string>|undefined} _args
   */
  static populatePage(_args) {
    throw new Error("must be implemented by subclass");
  }
}
