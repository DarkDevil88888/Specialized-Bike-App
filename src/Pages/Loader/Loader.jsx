import React from "react";
import "../Loader/Loader.css";

export default function Loader() {
  return (
    <div className="loader-container">
      <svg
        width="120"
        height="120"
        viewBox="0 0 100 100"
        className="s-logo"
      >
        <path
          d="M70,10 
             C40,10 40,40 70,40 
             C90,40 90,70 50,70 
             C20,70 20,90 50,90"
          fill="none"
          stroke="black"
          strokeWidth="4"
        />
      </svg>
    </div>
  );
}