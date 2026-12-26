export class GenericPage {
  /**
   * @param {any[]} [args]
   */
  static initiatePageUpdate(args) {
    const pageData = { name: this.name, args: args };
    document.location.hash = JSON.stringify(pageData);
  }
}
