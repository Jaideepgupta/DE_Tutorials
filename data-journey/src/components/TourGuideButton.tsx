"use client";

import React from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { Info } from "lucide-react";

export const TourGuideButton = () => {
  const startTour = () => {
    const driverObj = driver({
      showProgress: true,
      steps: [
        { element: "#pipeline-map", popover: { title: "The life of your data", description: "Eight stages, from an order in an app to a pipeline that runs itself. Click any stage to jump to it.", side: "bottom", align: "start" } },
        { element: "#order-tracker", popover: { title: "Follow one order", description: "This shows how your first order looks at every layer. Amber values are the ones a stage changed. On a phone, use the button at the bottom.", side: "left", align: "start" } },
        { element: "#concept-index", popover: { title: "Every concept in one place", description: "Each stage teaches its concepts as you use them. Search them all here, with interview questions.", side: "bottom", align: "end" } },
        { element: "#eli5-toggle", popover: { title: "Too much jargon?", description: "Switch to plain, everyday explanations at any time.", side: "bottom", align: "end" } },
      ]
    });
    
    driverObj.drive();
  };

  return (
    <button 
      onClick={startTour}
      aria-label="Start Quick Tour"
      className="flex items-center gap-2 bg-sub-bg hover:border-text-muted text-text-main px-3 py-1.5 rounded-lg border border-panel-border transition-colors text-sm font-medium"
    >
      <Info size={16} className="text-blue-400" />
      <span className="hidden sm:inline">Tour</span>
    </button>
  );
};
