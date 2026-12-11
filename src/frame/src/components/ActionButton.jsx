import "./actionButton.css";

export const ActionButton = ({ icon, title, color, onClick }) => {
  return (
    <>
      <div
        className="ab-btn-container"
        onClick={onClick}
        style={{
          border: `solid 2px ${color}`,
        }}
      >
        {icon}
        <span
          style={{
            color: `${color}`,
          }}
        >
          {title}
        </span>
      </div>
    </>
  );
};
