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
  const classes = `inline-flex h-10 items-center justify-center whitespace-nowrap rounded border px-5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`;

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
