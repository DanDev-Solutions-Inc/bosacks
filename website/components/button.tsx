import Link from "next/link";

import { ButtonProps } from "../interfaces/ButtonProps";

const variants = {
  primary:
    "bg-primary border-primary text-white hover:bg-white hover:text-primary",
  secondary:
    "bg-white border-neutral-300 text-black hover:border-primary hover:text-primary",
};

const Button = ({
  text,
  href,
  isSubmit,
  onClick,
  disabled,
  variant = "primary",
  className = "",
}: ButtonProps) => {
  const classes = `inline-flex h-10 items-center justify-center whitespace-nowrap rounded border px-5 text-sm font-medium transition-[color,background-color,border-color,opacity,transform] duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 motion-reduce:transition-none ${variants[variant]} ${className}`;

  if (href) {
    const isExternal = /^https?:/.test(href);
    return (
      <Link
        href={href}
        onClick={onClick}
        className={classes}
        {...(isExternal && { target: "_blank", rel: "noreferrer" })}
      >
        {text}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      type={isSubmit ? "submit" : "button"}
      onClick={onClick}
      disabled={disabled}
    >
      {text}
    </button>
  );
};

export default Button;
