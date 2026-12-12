export interface ButtonProps {
  text: string;
  href?: string;
  isSubmit?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}
