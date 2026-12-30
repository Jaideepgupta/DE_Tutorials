"use client";

import React, { createContext, useContext, useReducer, useState, ReactNode } from "react";
import type { Stage } from "../types";
import { emptyJourney, journeyReducer, type Journey, type JourneyAction } from "../lib/journey";
import { DOMAIN_CONFIG, type DomainConfig } from "../config/domainConfig";

interface JourneyContextProps {
  journey: Journey;
  dispatch: React.Dispatch<JourneyAction>;
  config: DomainConfig;
  stage: Stage;
  setStage: (stage: Stage) => void;
  isEli5Mode: boolean;
  setIsEli5Mode: React.Dispatch<React.SetStateAction<boolean>>;
}

const JourneyContext = createContext<JourneyContextProps | undefined>(undefined);

export const JourneyProvider = ({ children }: { children: ReactNode }) => {
  const [journey, dispatch] = useReducer(journeyReducer, "ECOMMERCE", emptyJourney);
  const [stage, setStage] = useState<Stage>("CAPTURE");
  const [isEli5Mode, setIsEli5Mode] = useState(false);
  const config = DOMAIN_CONFIG[journey.domain];

  return (
    <JourneyContext.Provider value={{ journey, dispatch, config, stage, setStage, isEli5Mode, setIsEli5Mode }}>
      {children}
    </JourneyContext.Provider>
  );
};

export const useJourney = () => {
  const context = useContext(JourneyContext);
  if (!context) {
    throw new Error("useJourney must be used within a JourneyProvider");
  }
  return context;
};
