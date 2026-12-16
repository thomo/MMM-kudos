/**
 * @jest-environment jsdom
 */

const Module = {
  register: jest.fn()
};

global.Module = Module;
global.Log = { info: jest.fn(), error: jest.fn() };
global.moment = require("moment");

require("../MMM-kudos.js");
const moduleInstance = Module.register.mock.calls[0][1];

describe("MMM-kudos (DOM)", () => {
  let instance;

  beforeEach(() => {
    jest.clearAllMocks();
    instance = Object.assign({}, moduleInstance);
    instance.config = JSON.parse(JSON.stringify(moduleInstance.defaults));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  /**
   * Render getDom with a fixed kudo text.
   * @param {string} text the kudo text getRandomKudo returns
   * @returns {HTMLElement} the rendered wrapper
   */
  const renderKudo = (text) => {
    instance.getRandomKudo = jest.fn(() => text);
    return instance.getDom();
  };

  describe("getScripts", () => {
    test("getScripts - requests moment.js", () => {
      expect(instance.getScripts()).toEqual(["moment.js"]);
    });
  });

  describe("notificationReceived", () => {
    test("notificationReceived - CURRENTWEATHER_TYPE stores the weather type", () => {
      instance.notificationReceived("CURRENTWEATHER_TYPE", { type: "rain" });

      expect(instance.currentWeatherType).toBe("rain");
    });

    test("notificationReceived - unknown notifications change nothing", () => {
      instance.updateDom = jest.fn();
      instance.currentWeatherType = "";

      instance.notificationReceived("SOMETHING_ELSE", { type: "rain" });

      expect(instance.currentWeatherType).toBe("");
      expect(instance.updateDom).not.toHaveBeenCalled();
    });
  });

  describe("getDom", () => {
    test("getDom - uses the default classes", () => {
      const wrapper = renderKudo("Hello");

      expect(wrapper.tagName).toBe("DIV");
      expect(wrapper.className).toBe("thin xlarge bright pre-line");
    });

    test("getDom - uses configured classes", () => {
      instance.config.classes = "small dimmed";

      expect(renderKudo("Hello").className).toBe("small dimmed");
    });

    test("getDom - renders a single line kudo without a break", () => {
      const wrapper = renderKudo("Hello");

      expect(wrapper.innerHTML).toBe("<span>Hello</span>");
    });

    test("getDom - separates lines with a break and drops the trailing one", () => {
      const wrapper = renderKudo("Good\nmorning");

      expect(wrapper.innerHTML).toBe("<span>Good<br>morning</span>");
    });

    test("getDom - skips empty lines", () => {
      const wrapper = renderKudo("\nGood\n\nmorning\n");

      expect(wrapper.innerHTML).toBe("<span>Good<br>morning</span>");
    });

    test("getDom - renders text, not HTML", () => {
      const wrapper = renderKudo("<b>bold</b>");

      expect(wrapper.querySelector("b")).toBeNull();
      expect(wrapper.textContent).toBe("<b>bold</b>");
    });

    test.each([
      ["an empty kudo", ""],
      ["a kudo of only newlines", "\n\n"],
    ])("getDom - renders an empty wrapper for %s", (_, text) => {
      const wrapper = renderKudo(text);

      expect(wrapper.children).toHaveLength(0);
      expect(wrapper.innerHTML).toBe("");
    });
  });
});
