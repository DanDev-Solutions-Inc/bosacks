import { IconSizeProps } from "@interfaces/IconSizeProps";

const Twitter = ({ size }: IconSizeProps) => {
  return (
    <svg
      width={size === "lg" ? "21" : "15"}
      height={size === "lg" ? "21" : "15"}
      viewBox="0 0 21 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="hover:text-primary transition-all"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.908 2.65608C20.1543 2.99015 19.3432 3.21514 18.4924 3.31672C19.3609 2.79721 20.0279 1.97499 20.3415 0.995274C19.5297 1.47661 18.6284 1.825 17.671 2.01385C16.9036 1.19845 15.8096 0.688477 14.6007 0.688477C12.278 0.688477 10.3947 2.56745 10.3947 4.88481C10.3947 5.21342 10.4323 5.53386 10.5041 5.84134C7.00807 5.6668 3.90909 3.99577 1.83445 1.45684C1.47227 2.07657 1.26522 2.79721 1.26522 3.56626C1.26522 5.02185 2.00665 6.30632 3.13622 7.059C2.44604 7.03718 1.79823 6.84833 1.23036 6.53403V6.58652C1.23036 8.62026 2.68111 10.3158 4.60405 10.7024C4.25144 10.7979 3.8797 10.8497 3.49634 10.8497C3.22506 10.8497 2.96128 10.8231 2.70435 10.774C3.23941 12.4409 4.79334 13.6545 6.63359 13.6886C5.19446 14.8135 3.38086 15.4851 1.41009 15.4851C1.06978 15.4851 0.73494 15.4653 0.40625 15.4257C2.26769 16.6161 4.47831 17.3115 6.85363 17.3115C14.5898 17.3115 18.8204 10.9172 18.8204 5.37227C18.8204 5.19024 18.817 5.00889 18.8081 4.82959C19.6309 4.23644 20.3443 3.49739 20.908 2.65608Z"
        fill="CurrentColor"
      />
    </svg>
  );
};

const LinkedIn = ({ size }: IconSizeProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size === "lg" ? "21" : "15"}
      height={size === "lg" ? "21" : "15"}
      viewBox="0 0 24 24"
      className="hover:text-primary transition-all"
    >
      <path
        fill="CurrentColor"
        d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
      />
    </svg>
  );
};

const Arrow = () => {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-primary transition-all"
    >
      <path
        d="M5.16667 14.875L4.29167 14L12.875 5.41669H5.00001V4.16669H15V14.1667H13.75V6.29169L5.16667 14.875Z"
        fill="CurrentColor"
      />
    </svg>
  );
};

const Mail = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="20"
      viewBox="0 96 960 960"
      width="20"
      className="hover:text-primary transition-all"
    >
      <path
        fill="CurrentColor"
        d="M157.694 875.999q-23.529 0-40.611-17.082-17.082-17.082-17.082-40.611V333.694q0-23.529 17.082-40.611 17.082-17.082 40.611-17.082h644.612q23.529 0 40.611 17.082 17.082 17.082 17.082 40.611v484.612q0 23.529-17.082 40.611-17.082 17.082-40.611 17.082H157.694ZM480 582.076 145.385 360.615v457.691q0 5.385 3.462 8.847 3.462 3.462 8.847 3.462h644.612q5.385 0 8.847-3.462 3.462-3.462 3.462-8.847V360.615L480 582.076Zm0-47.691 325.615-213h-650.23l324.615 213Zm-334.615-173.77v-39.23 496.921q0 5.385 3.462 8.847 3.462 3.462 8.847 3.462h-12.309v-470Z"
      />
    </svg>
  );
};

const HamburgerMenuIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="30"
      viewBox="0 96 960 960"
      width="30"
      className="hover:text-primary transition-all"
    >
      <path
        fill="CurrentColor"
        d="M130.001 801.384V756h699.998v45.384H130.001Zm0-202.692v-45.384h699.998v45.384H130.001Zm0-202.692v-45.384h699.998V396H130.001Z"
      />
    </svg>
  );
};

const CloseMenuIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="30"
      viewBox="0 96 960 960"
      width="30"
      className="hover:text-primary transition-all"
    >
      <path
        fill="CurrentColor"
        d="m250.923 837.076-31.999-31.999L448.001 576 218.924 346.923l31.999-31.999L480 544.001l229.077-229.077 31.999 31.999L511.999 576l229.077 229.077-31.999 31.999L480 607.999 250.923 837.076Z"
      />
    </svg>
  );
};

const SearchIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
};

const Spinner = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      className="animate-spin text-primary"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" />
    </svg>
  );
};

export {
  SearchIcon,
  Spinner,
  Twitter,
  LinkedIn,
  Arrow,
  Mail,
  HamburgerMenuIcon,
  CloseMenuIcon,
};
