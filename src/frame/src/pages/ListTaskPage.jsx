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
import { IoMdClose } from "react-icons/io";

import "./listTaskPage.css";

export const ListTaskPage = ({ currently, createProject }) => {
  const listTasks = [
    "Analize projects requeriments and define scope",
    "Design the system architecture",
    "Implement autentication module",
    "Run test and validate functionality",
    "Prepare deployment  and release notes",
  ];
  const [isTaskModal, setIsTaskModal] = useState(false);
  const [tasks, setTasks] = useState(listTasks);
  const [isEdit, setIsEdit] = useState(null);
  const [udpdatedTask, setUpdatedTask] = useState("");

  const addTask = (newTask) => {
    let mTasks = tasks.slice();
    /*  mTasks.push(newTask); */
    mTasks.splice(0, 0, newTask);
    setTasks(mTasks);
  };

  const removeTask = (index) => {
    let mTasks = tasks.slice();
    mTasks.splice(index, 1);
    setTasks(mTasks);
  };

  const updateTask = (newTask, index) => {
    let mTasks = tasks.slice();
    mTasks.splice(index, 1);
    mTasks.splice(index, 0, newTask);
    setTasks(mTasks);
  };
  return (
    <>
      <div
        className="lt-container"
        style={{
          marginLeft: `${currently === 3 ? "0" : currently > 3 ? "-100%" : "100%"}`,
        }}
      >
        {/*    <p style={{ color: "brown" }}>{udpdatedTask}</p> */}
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
            }}
          />
        </div>
        <div className="table-container">
          <table>
            <thead>
              <th width={"10%"}>#</th>
              <th width={"65%"}>Description</th>
              <th
                width={"30%"}
                style={{
                  paddingLeft: "120px",
                }}
              >
                Actions
              </th>
            </thead>
            <tbody>
              {tasks.map((task, i) => (
                <>
                  <tr>
                    <td>{i + 1}</td>
                    <td>
                      {i !== isEdit ? (
                        <>{task}</>
                      ) : (
                        <>
                          <div className="lt-edit-container">
                            <input
                              type="text"
                              placeholder={task}
                              onChange={(ev) => {
                                setUpdatedTask(ev.target.value);
                              }}
                            />
                            <div className="lt-close-container">
                              <IoMdClose
                                style={{
                                  color: "white",
                                  fontSize: "18px",
                                  cursor: "pointer",
                                }}
                                onClick={() => {
                                  setIsEdit(null);
                                }}
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </td>
                    <td>
                      <div className="lt-buttons-container">
                        <ActionButton
                          title={i !== isEdit ? "Edit" : "Update"}
                          icon={
                            <MdOutlineEdit
                              style={{ fontSize: "18px", color: "blue" }}
                            />
                          }
                          color={"blue"}
                          onClick={() => {
                            if (i === isEdit) {
                              updateTask(udpdatedTask, i);
                              setIsEdit(null);
                              return;
                            }
                            setIsEdit(i);
                          }}
                        />
                        <ActionButton
                          title={"Delete"}
                          icon={
                            <RiDeleteBinLine
                              style={{ fontSize: "18px", color: "red" }}
                            />
                          }
                          color={"red"}
                          onClick={() => {
                            removeTask(i);
                          }}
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
            onClick={createProject}
          />
        </div>
      </div>
      <AddTaskModal
        open={isTaskModal}
        onClose={() => {
          setIsTaskModal(false);
        }}
        onCreate={(task) => {
          addTask(task);
          setIsTaskModal(false);
        }}
      />
    </>
  );
};
