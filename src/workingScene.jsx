import React, { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  Environment,
  PerspectiveCamera,
  OrbitControls,
} from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Device } from "./Device";
import { use } from "react";

gsap.registerPlugin(ScrollTrigger);

const Scene = ({ progress }) => {
  const cameraRef = useRef(null);

  useFrame(() => {
    // Your existing lookAt code can be removed from here
    // as we'll handle it in the useEffect
  });

  useEffect(() => {
    const updateCamPosAndLookAt = () => {
      const positions = [
        [5.76, 2.44, 7.25], // Full View
        [2.23, 4.13, -2.76], // Rain
        [-1.34, 3.21, -1.3], // UV
        [0.08, 4, -1.57], // Wind Speed
        [1.37, 4.12, 1.36], // Wind Direction
      ];

      const lookAtTargets = [
        [-0.46, 1.07, -0.46], // Full View - General
        [-0.46, 1.07, -0.46], // Rain - General
        [2.16, -2.67, 5.96], // UV
        [-4.27, -0.7, 6.11], // Wind Speed
        [-1.38, -1.72, -6.28], // Wind Direction
      ];

      if (progress >= 1) {
        // Final position
        gsap.to(cameraRef.current.position, {
          x: 0.08,
          y: 4,
          z: -1.57,
          duration: 0.5,
          ease: "power1.out",
        });

        // Create a temporary object for lookAt animation
        const target = { x: -4.27, y: -0.7, z: 6.11 };
        gsap.to(target, {
          x: -4.27,
          y: -0.7,
          z: 6.11,
          duration: 0.5,
          ease: "power1.out",
          onUpdate: () => {
            cameraRef.current.lookAt(target.x, target.y, target.z);
          },
        });
      } else {
        const segmentProgress = 1 / 3;
        const segmentIndex = Math.floor(progress / segmentProgress);
        const percentage = (progress % segmentProgress) / segmentProgress;

        // Position interpolation
        const [startX, startY, startZ] = positions[segmentIndex];
        const [endX, endY, endZ] =
          positions[segmentIndex + 1] || positions[segmentIndex];
        const x = startX + (endX - startX) * percentage;
        const y = startY + (endY - startY) * percentage;
        const z = startZ + (endZ - startZ) * percentage;

        // LookAt target interpolation
        const [startLookX, startLookY, startLookZ] =
          lookAtTargets[segmentIndex];
        const [endLookX, endLookY, endLookZ] =
          lookAtTargets[segmentIndex + 1] || lookAtTargets[segmentIndex];
        const lookX = startLookX + (endLookX - startLookX) * percentage;
        const lookY = startLookY + (endLookY - startLookY) * percentage;
        const lookZ = startLookZ + (endLookZ - startLookZ) * percentage;

        // Animate both position and lookAt
        gsap.to(cameraRef.current.position, {
          x,
          y,
          z,
          duration: 0.5,
          ease: "power1.out",
        });

        // Use a temporary object for lookAt animation
        const target = { x: lookX, y: lookY, z: lookZ };
        gsap.to(target, {
          x: lookX,
          y: lookY,
          z: lookZ,
          duration: 0.5,
          ease: "power1.out",
          onUpdate: () => {
            cameraRef.current.lookAt(target.x, target.y, target.z);
          },
        });
      }
    };

    updateCamPosAndLookAt();
  }, [progress, cameraRef.current]);

  return (
    <>
      {/* <OrbitControls /> */}
      <PerspectiveCamera
        ref={cameraRef}
        fov={45}
        near={0.1}
        far={10000}
        makeDefault
        position={[5.76, 2.44, 7.25]}
      />
      <Environment preset="city" />
      <Device />
      <axesHelper args={[500]} />
    </>
  );
};

export default Scene;
