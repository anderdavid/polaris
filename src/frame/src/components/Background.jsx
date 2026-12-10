import React from "react";
import "../app.css";

const Background = ({ children }) => {
  return (
    <>
      <div className="background">
        <section id="aurora"></section>
        <div className="stars">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>

          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div class="mountains">
          <div class="mountain mountain1"></div>
          <div class="mountain mountain2"></div>
          <div class="mountain mountain3"></div>
        </div>

        {children}
      </div>
    </>
  );
};

export default Background;
