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

gsap.registerPlugin(ScrollTrigger);

const Scene = ({ progress }) => {
  const cameraRef = useRef(null);

  // useFrame(() => {
  //   // const pos = cameraRef.current.position;
  //   // console.log({
  //   //   x: Math.floor(pos.x * 100) / 100,
  //   //   y: Math.floor(pos.y * 100) / 100,
  //   //   z: Math.floor(pos.z * 100) / 100,
  //   // });

  //   // cameraRef.current.lookAt(-0.46, 1.07, -0.46); // General
  //   // cameraRef.current.lookAt(2.16, -2.67, 5.96); // UV
  //   // cameraRef.current.lookAt(-4.27, -0.7, 6.11); // Wind Speed
  //   // cameraRef.current.lookAt(-1.38, -1.72, -6.28); // Wind Direction
  // });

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

      {
        const segmentProgress = 1 / 4;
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
        // Positions:

        position={[5.76, 2.44, 7.25]} // Full View
        // position={[2.23, 4.13, -2.76]} // Rain
        // position={[-1.34, 3.21, -1.33]} // UV
        // position={[0.08, 4, -1.57]} // Wind Speed
        // position={[1.37, 4.12, 1.36]} // Wind Direction

        // General lookAt
        // position={[-1.55, 3.43, 1.28]} // Bad UV
        // position={[-1.98, 3.16, -1.43]} // Idk
        // position={[1, 5.98, 1.91]} // Both Winds
      />
      <Environment preset="city" />
      <Device />
      {/* <axesHelper args={[500]} /> */}
    </>
  );
};

export default Scene;
