import { focusableSelector } from "@/utils/focusable.ts";

describe("focusableSelector", () => {
  it.each([
    ["an enabled button", "<button></button>"],
    ["a link", '<a href="#"></a>'],
    ["an enabled input", "<input />"],
    ["an enabled select", "<select></select>"],
    ["an enabled textarea", "<textarea></textarea>"],
    ["an element in the tab order", '<span tabindex="0"></span>'],
  ])("should match %s", (_, html) => {
    expect(matches(html)).toBe(true);
  });

  it.each([
    ["a disabled button", "<button disabled></button>"],
    ["an anchor without a link", "<a></a>"],
    ["a disabled input", "<input disabled />"],
    ["a hidden input", '<input type="hidden" />'],
    ["a disabled select", "<select disabled></select>"],
    ["a disabled textarea", "<textarea disabled></textarea>"],
    ["an element out of the tab order", '<span tabindex="-1"></span>'],
    ["plain text", "<span></span>"],
  ])("should not match %s", (_, html) => {
    expect(matches(html)).toBe(false);
  });
});

function matches(html: string) {
  const container = document.createElement("div");
  container.innerHTML = html;
  return container.firstElementChild?.matches(focusableSelector);
}
