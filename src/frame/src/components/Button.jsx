import "./button.css";

export const Button = ({ icon, title, background, onClick }) => {
  return (
    <>
      <div
        className="btn-container"
        style={{
          background: `${background ? background : ""}`,
        }}
        onClick={onClick}
      >
        {icon}
        <span>{title}</span>
      </div>
    </>
  );
};
