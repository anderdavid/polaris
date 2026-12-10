import "./button.css";

export const Button = ({ icon, title, background }) => {
  return (
    <>
      <div
        className="btn-container"
        style={{
          background: `${background ? background : ""}`,
        }}
      >
        {icon}
        <span>{title}</span>
      </div>
    </>
  );
};
