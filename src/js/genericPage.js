export class GenericPage {
  static KEY_LAST_PAGE = "tidy-lastPage";
  /**
   * @param {any[]} [args]
   */
  static saveLastPage(args) {
    const pageData = { name: this.name, args: args };
    localStorage.setItem(this.KEY_LAST_PAGE, JSON.stringify(pageData));
  }
}
