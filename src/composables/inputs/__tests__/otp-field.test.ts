import {
  otpFieldPatterns,
  useOtpField,
  type UseOtpFieldOptions,
} from "@/composables/inputs/otp-field.ts";
import { required } from "@/composables/inputs/rules.ts";
import { reactive, ref } from "vue";

describe("otp-field", () => {
  describe("otpFieldPatterns", () => {
    it("should map each type to a pattern of Vuetify", () => {
      expect(otpFieldPatterns).toEqual({ number: "numeric", text: "alphanumeric" });
    });
  });

  describe("useOtpField", () => {
    describe("pattern", () => {
      it("should follow the type", () => {
        const props = reactive<UseOtpFieldOptions>({ length: 6, type: "number" });
        const { pattern } = useOtpField(props, ref(""), vi.fn());

        expect(pattern.value).toBe("numeric");

        props.type = "text";
        expect(pattern.value).toBe("alphanumeric");
      });
    });

    describe("rules", () => {
      it("should require a value only when required", () => {
        const props = reactive<UseOtpFieldOptions>({ length: 6, type: "number" });
        const { rules } = useOtpField(props, ref(""), vi.fn());

        expect(rules.value).toHaveLength(2);
        expect(validate(rules.value, "")).toEqual([]);

        props.required = true;

        expect(rules.value).toHaveLength(3);
        expect(rules.value).toContain(required);
        expect(validate(rules.value, "")).toEqual(["Campo obrigatório"]);
      });

      it.each<[string, string[]]>([
        ["123456", []],
        ["1", ["Valor incompleto"]],
        ["12345", ["Valor incompleto"]],
        ["1234567", ["Valor inválido"]],
        ["12a456", ["Valor inválido"]],
        ["12a4", ["Valor inválido"]],
        ["12 456", ["Valor inválido"]],
        ["١٢٣٤٥٦", ["Valor inválido"]],
      ])('should validate "%s" of type "number" with %j', (value, errors) => {
        const { rules } = useOtpField({ length: 6, type: "number" }, ref(""), vi.fn());

        expect(validate(rules.value, value)).toEqual(errors);
      });

      it.each<[string, string[]]>([
        ["aB3dE9", []],
        ["ABCDEF", []],
        ["123456", []],
        ["aB3", ["Valor incompleto"]],
        ["aB3dE9x", ["Valor inválido"]],
        ["aB-dE9", ["Valor inválido"]],
        ["aBçdE9", ["Valor inválido"]],
        ["aBédE9", ["Valor inválido"]],
      ])('should validate "%s" of type "text" with %j', (value, errors) => {
        const { rules } = useOtpField({ length: 6, type: "text" }, ref(""), vi.fn());

        expect(validate(rules.value, value)).toEqual(errors);
      });

      it("should validate with the current length and type", () => {
        const props = reactive<UseOtpFieldOptions>({ length: 6, type: "number" });
        const { rules } = useOtpField(props, ref(""), vi.fn());

        expect(validate(rules.value, "1234")).toEqual(["Valor incompleto"]);
        expect(validate(rules.value, "ab12")).toEqual(["Valor inválido"]);

        props.length = 4;
        props.type = "text";

        expect(validate(rules.value, "1234")).toEqual([]);
        expect(validate(rules.value, "ab12")).toEqual([]);
        expect(validate(rules.value, "ab123")).toEqual(["Valor inválido"]);
      });
    });

    describe("update", () => {
      it("should update the model without completing while the code is incomplete", () => {
        const model = ref("");
        const onComplete = vi.fn();
        const { update } = useOtpField({ length: 6, type: "number" }, model, onComplete);

        update("12345");

        expect(model.value).toBe("12345");
        expect(onComplete).not.toHaveBeenCalled();
      });

      it("should complete with the code when all of its characters are filled", () => {
        const model = ref("12345");
        const onComplete = vi.fn();
        const { update } = useOtpField({ length: 6, type: "number" }, model, onComplete);

        update("123456");

        expect(model.value).toBe("123456");
        expect(onComplete).toHaveBeenCalledExactlyOnceWith("123456");
      });

      it("should complete with the current length", () => {
        const props = reactive<UseOtpFieldOptions>({ length: 6, type: "number" });
        const onComplete = vi.fn();
        const { update } = useOtpField(props, ref(""), onComplete);

        props.length = 4;
        update("1234");

        expect(onComplete).toHaveBeenCalledExactlyOnceWith("1234");
      });

      it("should not complete when the model is set by the app", () => {
        const model = ref("");
        const onComplete = vi.fn();
        useOtpField({ length: 6, type: "number" }, model, onComplete);

        model.value = "123456";

        expect(onComplete).not.toHaveBeenCalled();
      });
    });
  });
});

function validate(rules: Array<(value: string) => unknown>, value: string) {
  return rules.map((rule) => rule(value)).filter((result) => result !== true);
}
