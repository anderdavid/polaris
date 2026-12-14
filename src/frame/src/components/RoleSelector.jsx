export const RoleSelector = ({ role, setRole }) => {
  return (
    <>
      <p>Role:</p>
      <select
        value={role}
        onChange={(e) => {
          setRole(e.target.value);
        }}
        style={{
          width: "250px",
          height: "30px",
        }}
      >
        <option value="devops">devops</option>
        <option value="frontend">frontend</option>
        <option value="backend">backend</option>
      </select>
    </>
  );
};
