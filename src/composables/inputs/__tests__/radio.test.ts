import { useRadioRules, type UseRadioRulesOptions } from "@/composables/inputs/radio.ts";
import { reactive } from "vue";

describe("useRadioRules", () => {
  it.each([[undefined], [null], [""]])("should reject %j only when required", (value) => {
    const options = reactive<UseRadioRulesOptions>({});
    const rules = useRadioRules(options);

    expect(rules.value.map((rule) => rule(value))).toEqual([true]);

    options.required = true;

    expect(rules.value.map((rule) => rule(value))).toEqual(["Campo obrigatório"]);
  });

  it.each([["F"], [true], [false], [1], [0], [{ id: 1 }]])(
    "should accept %j when required",
    (value) => {
      const rules = useRadioRules({ required: true });

      expect(rules.value.map((rule) => rule(value))).toEqual([true]);
    },
  );
});
