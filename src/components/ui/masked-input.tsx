"use client";

import { forwardRef, type ComponentProps, type FormEvent } from "react";

type MaskedInputProps = ComponentProps<"input"> & {
  mask: (value: string) => string;
};

export const MaskedInput = forwardRef<HTMLInputElement, MaskedInputProps>(
  function MaskedInput({ mask, onChange, ...props }, ref) {
    function handleChange(event: FormEvent<HTMLInputElement>) {
      const input = event.currentTarget;
      const selectionStart = input.selectionStart ?? input.value.length;
      const digitsBeforeCursor = input.value.slice(0, selectionStart).replace(/\D/g, "").length;
      const formatted = mask(input.value);

      input.value = formatted;
      if (onChange) {
        onChange(event as unknown as React.ChangeEvent<HTMLInputElement>);
      }

      let formattedCursor = 0;
      let digitsSeen = 0;
      while (formattedCursor < formatted.length && digitsSeen < digitsBeforeCursor) {
        if (/\d/.test(formatted[formattedCursor])) digitsSeen += 1;
        formattedCursor += 1;
      }
      requestAnimationFrame(() => input.setSelectionRange(formattedCursor, formattedCursor));
    }

    return (
      <input
        {...props}
        ref={ref}
        onChange={handleChange as ComponentProps<"input">["onChange"]}
      />
    );
  },
);
