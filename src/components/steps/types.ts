import type { Icon } from "@/consts/types.ts";

/**
 * Value that identifies a step and pairs it with its content.
 */
export type StepsValue = string | number;

/**
 * A step of the {@link USteps} component.
 */
export type StepsItem = {
  /**
   * Name of the step.
   */
  title: string;

  /**
   * Icon of the step. Without it, the step shows its number, starting at 1.
   */
  icon?: Icon;

  /**
   * Value that identifies the step, set on the `v-model` when it's the current
   * one, and pairs it with the `UStepsItem` of the same `value`. Without it,
   * the step takes its position, starting at 0. Must be unique among the
   * steps, and set on all of them or on none.
   */
  value?: StepsValue;

  /**
   * Whether the step is complete, which shows a check in place of its icon or
   * number. With `navigable`, a complete step can be clicked to go back to it.
   */
  complete?: boolean;
};

/**
 * Props exposed by the {@link USteps} component.
 */
export type StepsProps = {
  /**
   * Steps to display, in order.
   */
  items: StepsItem[];

  /**
   * Whether the complete steps can be clicked, making them the current step.
   * Steps that aren't complete can't be clicked either way.
   */
  navigable?: boolean;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};

/**
 * Props exposed by the {@link UStepsContent} component.
 */
export type StepsContentProps = {
  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};

/**
 * Props exposed by the {@link UStepsItem} component.
 */
export type StepsItemProps = {
  /**
   * Value of the step whose content this is, the same as the step's `value`
   * in the `USteps` items. Without it, the content takes its position,
   * starting at 0. Must be unique among the contents.
   */
  value?: StepsValue;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
