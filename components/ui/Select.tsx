import { SelectHTMLAttributes, forwardRef } from "react";

const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className = "", children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={`block w-full rounded border border-black/20 bg-white px-3 py-2 text-sm text-black focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});

Select.displayName = "Select";
export default Select;
