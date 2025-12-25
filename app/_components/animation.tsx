"use client";

import React from "react";
import Lottie from "lottie-react";
import loadingAnimation from "@/public/loading.json";

const TodoEmptyAnimation = React.memo(() => {
  return (
    <Lottie
      animationData={loadingAnimation}
      loop
      autoplay
      style={{ width: 200, height: 200 }}
    />
  );
});

export default TodoEmptyAnimation;
