export const StarIcon = ({
  size = 24,
  color = "#FFFFFF",
  className = "starIcon",
}) => {
  return (
    <svg
      xmlns="http://w3.org"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      className={className}
    >
      <path
        d="M12 1C12 7.5 16.5 12 23 12C16.5 12 12 16.5 12 23C12 16.5 7.5 12 1 12C7.5 12 12 7.5 12 1Z"
        fill={color}
      />
    </svg>
  );
};
