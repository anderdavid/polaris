import { useState } from "react";
import { StarIcon } from "../components/startIcon";
import { Button } from "../components/Button";
import { ActionButton } from "../components/ActionButton";
import { AddTaskModal } from "../components/AddTaskModal";
import { FaClipboardList } from "react-icons/fa";
import { FaPlus } from "react-icons/fa6";
import { MdOutlineEdit } from "react-icons/md";
import { RiDeleteBinLine } from "react-icons/ri";
import { FaFileUpload } from "react-icons/fa";

import "./listTaskPage.css";

export const ListTaskPage = ({ currently }) => {
  const listTasks = [
    "Analize projects requeriments and define scope",
    "Design the system architecture",
    "Implement autentication module",
    "Run test and validate functionality",
    "Prepare deployment  and release notes",
  ];
  const [isTaskModal, setIsTaskModal] = useState(false);
  return (
    <>
      <div
        className="lt-container"
        style={{
          marginLeft: `${currently ? "0" : "100%"}`,
          zIndex: "2000",
        }}
      >
        <div className="lt-header">
          <div className="lt-icon-container">
            <StarIcon />
          </div>
          <div className="lt-container-title">
            <h1>POLARIS</h1>
            <h3>From Vision to Execution</h3>
          </div>
        </div>
        <div className="lt-subheader">
          <div className="lt-subtitle">
            <div className="lt-taskicon-container">
              <FaClipboardList style={{ fontSize: "44px", color: "#9ccdec" }} />
            </div>
            <div className="lt-container-subtitle">
              <h1>Project Tasks</h1>
              <h3>Turn your goals into actionable steps</h3>
            </div>
          </div>

          <Button
            icon={<FaPlus style={{ fontSize: "18px", color: "white" }} />}
            title={"Create New Task"}
            onClick={() => {
              setIsTaskModal(true);
              /* alert("open modal"); */
            }}
          />
        </div>
        <div className="table-container">
          <table>
            <thead>
              <th width={"10%"}>#</th>
              <th width={"70%"}>Description</th>
              <th width={"20%"}>Actions</th>
            </thead>
            <tbody>
              {listTasks.map((index, i) => (
                <>
                  <tr>
                    <td>{i}</td>
                    <td>{index}</td>
                    <td>
                      <div className="lt-buttons-container">
                        <ActionButton
                          title={"Edit"}
                          icon={
                            <MdOutlineEdit
                              style={{ fontSize: "18px", color: "blue" }}
                            />
                          }
                          color={"blue"}
                        />
                        <ActionButton
                          title={"Delete"}
                          icon={
                            <RiDeleteBinLine
                              style={{ fontSize: "18px", color: "red" }}
                            />
                          }
                          color={"red"}
                        />
                      </div>
                    </td>
                  </tr>
                </>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lt-submitButtonContainer">
          <Button
            icon={<FaFileUpload style={{ fontSize: "18px", color: "white" }} />}
            title={"Create Project"}
            background={"green"}
          />
        </div>
      </div>
      <AddTaskModal
        open={isTaskModal}
        onClose={() => {
          setIsTaskModal(false);
        }}
      />
    </>
  );
};
