import React, { createContext, useState } from "react";

export const TripPopupContext = createContext();

export const TripPopupProvider = ({ children }) => {

  const [showStartPopup, setShowStartPopup] = useState(false);
  const [tripData, setTripData] = useState(null);

  return (
    <TripPopupContext.Provider
      value={{
        showStartPopup,
        setShowStartPopup,
        tripData,
        setTripData
      }}
    >
      {children}
    </TripPopupContext.Provider>
  );
};