import React, { useEffect, useState } from "react";
import { Box, Paper, useTheme } from "@mui/material";
import { motion } from "framer-motion";

export const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    style={{ width: "100%" }}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, delay = 0.06 }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: delay,
        },
      },
    }}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 20, scale: 0.98 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
      },
    }}
    style={{ height: "100%" }}
  >
    {children}
  </motion.div>
);

export const AnimatedCard = ({ children, hoverLift = -6, sx, ...rest }) => {
  const theme = useTheme();
  return (
    <motion.div
      whileHover={{ y: hoverLift }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      style={{ height: "100%" }}
    >
      <Paper
        elevation={0}
        sx={{
          height: "100%",
          borderRadius: 4,
          transition: "box-shadow 0.25s ease, border-color 0.25s ease",
          "&:hover": {
            borderColor: theme.palette.primary.main,
            boxShadow:
              theme.palette.mode === "dark"
                ? "0 20px 44px rgba(0,0,0,0.48)"
                : "0 20px 44px rgba(79,70,229,0.12)",
          },
          ...sx,
        }}
        {...rest}
      >
        {children}
      </Paper>
    </motion.div>
  );
};

export const PulseDot = ({ color = "#10B981", size = 10 }) => (
  <Box sx={{ position: "relative", display: "inline-flex", width: size, height: size }}>
    <motion.span
      animate={{ scale: [1, 2.1, 1], opacity: [0.75, 0, 0.75] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        backgroundColor: color,
      }}
    />
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: "50%",
        bgcolor: color,
        position: "relative",
      }}
    />
  </Box>
);

export const AnimatedCounter = ({ value, prefix = "", suffix = "" }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 28;
    const startVal = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(frame / totalFrames, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (progress >= 1) window.clearInterval(timer);
    }, 18);

    return () => window.clearInterval(timer);
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
};

export const FloatingOrb = ({
  size,
  color,
  top,
  left,
  right,
  bottom,
  duration = 12,
}) => (
  <motion.div
    animate={{
      x: [0, 28, -18, 0],
      y: [0, -24, 18, 0],
      scale: [1, 1.08, 0.95, 1],
    }}
    transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
    style={{
      position: "absolute",
      width: size,
      height: size,
      borderRadius: "50%",
      background: color,
      filter: "blur(72px)",
      opacity: 0.42,
      pointerEvents: "none",
      zIndex: 0,
      top,
      left,
      right,
      bottom,
    }}
  />
);
