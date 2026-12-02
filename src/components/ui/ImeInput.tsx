import { useRef, useState, type InputHTMLAttributes } from 'react';

export interface ImeInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> {
  value: string;
  onValueChange: (nextValue: string) => void;
}

/**
 * Controlled text input that preserves IME composition (e.g. Vietnamese Telex/VNI)
 * until composition ends while staying synchronously synced with external resets.
 */
export function ImeInput({
  value,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  ...rest
}: ImeInputProps) {
  const [draft, setDraft] = useState(value);
  const [prevPropValue, setPrevPropValue] = useState(value);
  const isComposingRef = useRef(false);

  if (value !== prevPropValue) {
    setPrevPropValue(value);
    if (!isComposingRef.current) {
      setDraft(value);
    }
  }

  return (
    <input
      {...rest}
      value={draft}
      onCompositionStart={(e) => {
        isComposingRef.current = true;
        onCompositionStart?.(e);
      }}
      onCompositionEnd={(e) => {
        isComposingRef.current = false;
        const next = e.currentTarget.value;
        setDraft(next);
        onValueChange(next);
        onCompositionEnd?.(e);
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (!isComposingRef.current) {
          onValueChange(next);
        }
      }}
    />
  );
}
