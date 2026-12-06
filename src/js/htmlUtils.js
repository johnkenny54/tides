import { hdom } from "@htmltools/hdom";

/**
 * @callback FnEventHandler
 * @param {Event} event
 * @returns void
 */

export class HTMLUtils {
  /**
   * @param {string} text
   * @param {Object<string,string>} attributes
   * @param {HTMLElement|undefined} parent
   * @param {FnEventHandler} fn
   * @returns {HTMLElement}
   */
  static createFunctionLink(text, attributes, parent, fn) {
    const link = hdom.createLinkElement("", text, attributes, parent);
    hdom.addEventListener(link, "click", (event) => {
      event.preventDefault();
      fn(event);
    });
    return link;
  }
}
