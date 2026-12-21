const mockLog = { error: jest.fn() };

// Both modules are provided by MagicMirror at runtime.
jest.mock("node_helper", () => ({ create: definition => definition }), { virtual: true });
jest.mock("logger", () => mockLog, { virtual: true });

const helper = Object.assign({ name: "MMM-kudos" }, require("../node_helper.js"));

describe("node_helper", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("socketNotificationReceived - logs a failed load", () => {
    helper.socketNotificationReceived("KUDOS_LOAD_FAILED", "failed to load remoteFile");

    expect(mockLog.error).toHaveBeenCalledTimes(1);
    expect(mockLog.error).toHaveBeenCalledWith("MMM-kudos: failed to load remoteFile");
  });

  test("socketNotificationReceived - keeps the message on one line", () => {
    helper.socketNotificationReceived("KUDOS_LOAD_FAILED", "one\r\ntwo\u001b[31m");

    expect(mockLog.error).toHaveBeenCalledWith("MMM-kudos: one two [31m");
  });

  test("socketNotificationReceived - limits the message length", () => {
    helper.socketNotificationReceived("KUDOS_LOAD_FAILED", "x".repeat(5000));

    expect(mockLog.error).toHaveBeenCalledWith(`MMM-kudos: ${"x".repeat(1000)}`);
  });

  test.each([
    ["SOMETHING_ELSE", "text"],
    ["KUDOS_LOAD_FAILED", undefined],
    ["KUDOS_LOAD_FAILED", { text: "text" }],
  ])("socketNotificationReceived - ignores %p with payload %p", (notification, payload) => {
    helper.socketNotificationReceived(notification, payload);

    expect(mockLog.error).not.toHaveBeenCalled();
  });
});
