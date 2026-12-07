import type {
  ChangeEvent,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '../../utils/cn';

const controlClass =
  'min-h-11 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground shadow-soft transition-colors placeholder:text-muted-foreground hover:border-secondary focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted/50 disabled:opacity-70';

const fieldClass = 'grid gap-1.5';
const labelClass = 'text-sm font-medium text-foreground';

type TextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'onKeyDown' | 'placeholder' | 'value'
> & {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
  inputClassName?: string;
  iconClassName?: string;
  Icon?: LucideIcon;
};

export function TextField({
  value,
  onChange,
  onKeyDown,
  placeholder,
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  inputClassName,
  iconClassName,
  Icon,
  ...props
}: TextFieldProps) {
  const inputId = id ?? props.name;
  const hintId = hint && inputId ? `${inputId}-hint` : undefined;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className={cn(fieldClass, containerClassName)}>
      {label && inputId && (
        <label className={labelClass} htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground',
              iconClassName,
            )}
          />
        )}
        <input
          {...props}
          id={inputId}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
          }
          className={cn(controlClass, Icon && 'ps-10', inputClassName, className)}
        />
      </div>
      <FieldMessage hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}

export function SearchInput(props: Omit<TextFieldProps, 'Icon' | 'type'>) {
  return <TextField {...props} type="search" Icon={Search} />;
}

type SelectOption = { label: string; value: string; disabled?: boolean };

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  options: SelectOption[];
  containerClassName?: string;
  Icon?: LucideIcon;
  iconClassName?: string;
}

export function Select({
  label,
  hint,
  error,
  placeholder,
  options,
  id,
  className,
  containerClassName,
  Icon,
  iconClassName,
  ...props
}: SelectProps) {
  const selectId = id ?? props.name;
  const hintId = hint && selectId ? `${selectId}-hint` : undefined;
  const errorId = error && selectId ? `${selectId}-error` : undefined;
  return (
    <div className={cn(fieldClass, containerClassName)}>
      {label && selectId && (
        <label className={labelClass} htmlFor={selectId}>
          {label}
        </label>
      )}
      <div className="relative">
        <select
          {...props}
          id={selectId}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
          }
          className={cn(controlClass, 'appearance-none pe-10 text-ellipsis', Icon && 'ps-10', className)}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        {Icon && (
          <Icon
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground',
              iconClassName,
            )}
          />
        )}
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <FieldMessage hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}

interface MultiSelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'children' | 'multiple'
> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  containerClassName?: string;
}

export function MultiSelect({
  label,
  hint,
  error,
  options,
  id,
  className,
  containerClassName,
  ...props
}: MultiSelectProps) {
  const selectId = id ?? props.name;
  const hintId = hint && selectId ? `${selectId}-hint` : undefined;
  const errorId = error && selectId ? `${selectId}-error` : undefined;
  return (
    <div className={cn(fieldClass, containerClassName)}>
      {label && selectId && (
        <label className={labelClass} htmlFor={selectId}>
          {label}
        </label>
      )}
      <select
        {...props}
        id={selectId}
        multiple
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={
          [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
        }
        className={cn(controlClass, 'min-h-32 rounded-2xl py-2', className)}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="rounded-lg px-2 py-1.5"
          >
            {option.label}
          </option>
        ))}
      </select>
      <FieldMessage hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  hint?: string;
  containerClassName?: string;
}

export function Checkbox({
  label,
  hint,
  id,
  className,
  containerClassName,
  ...props
}: CheckboxProps) {
  const inputId = id ?? props.name;
  const hintId = hint && inputId ? `${inputId}-hint` : undefined;
  return (
    <div className={cn('grid gap-1', containerClassName)}>
      <label
        className="inline-flex min-h-8 cursor-pointer items-center gap-2.5 text-sm text-foreground"
        htmlFor={inputId}
      >
        <input
          {...props}
          id={inputId}
          type="checkbox"
          aria-describedby={
            [hintId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
          }
          className={cn(
            'size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            className,
          )}
        />
        <span>{label}</span>
      </label>
      {hint && (
        <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

interface RadioOption {
  label: ReactNode;
  value: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: RadioOption[];
  label?: string;
  hint?: string;
  error?: string;
  orientation?: 'vertical' | 'horizontal';
  containerClassName?: string;
}

export function RadioGroup({
  name,
  value,
  defaultValue,
  onChange,
  options,
  label,
  hint,
  error,
  orientation = 'vertical',
  containerClassName,
}: RadioGroupProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset
      className={cn(fieldClass, containerClassName)}
      aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
    >
      {label && <legend className={labelClass}>{label}</legend>}
      <div className={cn('grid gap-2', orientation === 'horizontal' && 'flex flex-wrap gap-x-5')}>
        {options.map((option) => (
          <label
            key={option.value}
            className="inline-flex min-h-8 cursor-pointer items-center gap-2.5 text-sm text-foreground"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === undefined ? undefined : value === option.value}
              defaultChecked={defaultValue === option.value}
              disabled={option.disabled}
              onChange={() => onChange?.(option.value)}
              className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      <FieldMessage hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </fieldset>
  );
}

interface DatePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export function DatePicker({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  ...props
}: DatePickerProps) {
  const inputId = id ?? props.name;
  const hintId = hint && inputId ? `${inputId}-hint` : undefined;
  const errorId = error && inputId ? `${inputId}-error` : undefined;
  return (
    <div className={cn(fieldClass, containerClassName)}>
      {label && inputId && (
        <label className={labelClass} htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        {...props}
        id={inputId}
        type="date"
        dir="ltr"
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={
          [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
        }
        className={cn(controlClass, 'font-numeric text-start', className)}
      />
      <FieldMessage hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}

interface RangeSliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  hint?: string;
  valueLabel?: ReactNode;
  containerClassName?: string;
}

export function RangeSlider({
  label,
  hint,
  valueLabel,
  id,
  className,
  containerClassName,
  ...props
}: RangeSliderProps) {
  const inputId = id ?? props.name;
  const hintId = hint && inputId ? `${inputId}-hint` : undefined;
  return (
    <div className={cn(fieldClass, containerClassName)}>
      {(label || valueLabel) && (
        <div className="flex items-center justify-between gap-3">
          {label && inputId ? (
            <label className={labelClass} htmlFor={inputId}>
              {label}
            </label>
          ) : (
            <span />
          )}
          {valueLabel && (
            <output htmlFor={inputId} className="font-numeric text-sm text-primary">
              {valueLabel}
            </output>
          )}
        </div>
      )}
      <input
        {...props}
        id={inputId}
        type="range"
        aria-describedby={
          [hintId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
        }
        className={cn(
          'h-2 w-full cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
          className,
        )}
      />
      {hint && (
        <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  ...props
}: TextareaProps) {
  const textareaId = id ?? props.name;
  const hintId = hint && textareaId ? `${textareaId}-hint` : undefined;
  const errorId = error && textareaId ? `${textareaId}-error` : undefined;
  return (
    <div className={cn(fieldClass, containerClassName)}>
      {label && textareaId && (
        <label className={labelClass} htmlFor={textareaId}>
          {label}
        </label>
      )}
      <textarea
        {...props}
        id={textareaId}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={
          [hintId, errorId, props['aria-describedby']].filter(Boolean).join(' ') || undefined
        }
        className={cn(controlClass, 'min-h-28 resize-y rounded-2xl', className)}
      />
      <FieldMessage hint={hint} error={error} hintId={hintId} errorId={errorId} />
    </div>
  );
}

interface FieldMessageProps {
  hint?: string;
  error?: string;
  hintId?: string;
  errorId?: string;
}

function FieldMessage({ hint, error, hintId, errorId }: FieldMessageProps) {
  return (
    <>
      {error ? (
        <p id={errorId} role="alert" className="text-xs leading-relaxed text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </>
  );
}
