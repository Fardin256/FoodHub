import { useRef, useState } from "react";

/**
 * Wraps children with a subtle 3D tilt that follows the mouse position.
 * Lightweight: pure CSS transform via inline style, no animation loop.
 */
export default function TiltCard({ children, className = "", maxTilt = 18 }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  function handleMouseMove(e) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * maxTilt;
    const rotateX = -((y - centerY) / centerY) * maxTilt;

    setStyle({
      transform: `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`,
    });
  }

  function handleMouseLeave() {
    setStyle({
      transform: "perspective(700px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ ...style, transition: "transform 0.15s ease-out" }}
      className={className}
    >
      {children}
    </div>
  );
}