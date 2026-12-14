import { useState } from "react";
import { RoleSelector } from "./RoleSelector";
import { IoMdClose } from "react-icons/io";
import { FaClipboardList } from "react-icons/fa";
import { ButtonSmall } from "./ButtonSmall";
import { FaPlus } from "react-icons/fa6";
import "./addTask.css";

export const AddTaskModal = ({ open, onClose, onCreate }) => {
  const [newTask, setNewTask] = useState("");
  const [role, setRole] = useState("frontend");

  if (!open) return null;

  return (
    <div className="at-modalOverlay">
      <div className="at-container">
        <div className="at-header">
          <div className="ad-title-container">
            <FaClipboardList
              style={{ fontSize: "44px", color: "#9ccdec", cursor: "pointer" }}
            />

            <h2>Create New Task</h2>
          </div>
          <IoMdClose
            style={{ color: "white", fontSize: "18px" }}
            onClick={onClose}
          />
        </div>
        <div className="at-form">
          <p>
            Description <span>*</span>
          </p>
          <textarea
            type="textarea"
            placeholder="Enter task description"
            onChange={(ev) => {
              setNewTask(ev.target.value);
            }}
          />
        </div>
        <div className="at-form">
          <RoleSelector
            role={role}
            setRole={(role) => {
              setRole(role);
            }}
          />
        </div>
        <div className="at-buttonsContainer">
          <ButtonSmall
            title={"Cancel"}
            color={"rgb(18, 35, 105)"}
            background={"transparent"}
            onClick={onClose}
          />
          <ButtonSmall
            icon={<FaPlus style={{ fontSize: "12px", color: "white" }} />}
            title={"Create Task"}
            color={"#fff"}
            background={"rgb(13, 13, 211)"}
            onClick={() => onCreate(newTask, role)}
          />
        </div>
      </div>
    </div>
  );
};
