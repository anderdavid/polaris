import "./buttonSmall.css";

export const ButtonSmall = ({ icon, title, color, background, onClick }) => {
  return (
    <>
      <div
        className="bs-button-container"
        style={{
          color,
          background,
          border: `2px solid ${color}`,
        }}
        onClick={onClick}
      >
        {icon && <>{icon}</>}
        <span>{title}</span>
      </div>
    </>
  );
};
