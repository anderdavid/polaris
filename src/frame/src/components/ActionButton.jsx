import "./actionButton.css";

export const ActionButton = ({ icon, title, color }) => {
  return (
    <>
      <div
        className="ab-btn-container"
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
