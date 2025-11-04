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
  const cameraRef = useRef();
  const enableLoggingRef = useRef(false);

  useEffect(() => {
    // Override console.log to detect when user writes a log
    const originalLog = console.log;
    console.log = (...args) => {
      enableLoggingRef.current = true;
      originalLog(...args);

      setTimeout(() => {
        enableLoggingRef.current = false;
      }, 10);
    };

    return () => {
      console.log = originalLog;
    };
  }, []);

  // useFrame(() => {
  //   const camera = cameraRef.current;

  //   // Only log if logging is enabled
  //   if (enableLoggingRef.current) {
  //     // Get camera position
  //     const pos = camera.position;

  //     // Calculate lookAt direction (camera's forward vector)
  //     camera.getWorldDirection(
  //       camera._direction || (camera._direction = new THREE.Vector3())
  //     );
  //     const lookAt = camera._direction;

  //     // You can also calculate the actual lookAt point by extending the direction
  //     const lookAtDistance = 10; // Choose an appropriate distance
  //     const lookAtPoint = new THREE.Vector3()
  //       .copy(camera.position)
  //       .add(lookAt.multiplyScalar(lookAtDistance));

  //     console.log({
  //       position: {
  //         x: Math.floor(pos.x * 100) / 100,
  //         y: Math.floor(pos.y * 100) / 100,
  //         z: Math.floor(pos.z * 100) / 100,
  //       },
  //       lookAtDirection: {
  //         x: Math.floor(lookAt.x * 100) / 100,
  //         y: Math.floor(lookAt.y * 100) / 100,
  //         z: Math.floor(lookAt.z * 100) / 100,
  //       },
  //       lookAtPoint: {
  //         x: Math.floor(lookAtPoint.x * 100) / 100,
  //         y: Math.floor(lookAtPoint.y * 100) / 100,
  //         z: Math.floor(lookAtPoint.z * 100) / 100,
  //       },
  //     });
  //   }

  //   // cameraRef.current.lookAt(-1.74, -2.8, 7.27);
  //   // cameraRef.current.lookAt(-6.43, -2.72, -7.17);

  //   // -2.26, 7.41, 6.16
  //   // -1.28, -8.42, -5.25
  //   // -3.54, -1.01, 0.92
  //   //   cameraRef.current.lookAt(-3.54, -1.01, 0.92);

  //   // cameraRef.current.lookAt(0, 0, 0);
  // });

  useEffect(() => {
    const updateCamPosAndLookAt = () => {
      const positions = [
        // [5.76, 2.44, 7.25], // Full View
        // [2.23, 4.13, -2.76], // Rain
        // [-1.34, 3.21, -1.3], // UV
        // [0.08, 4, -1.57], // Wind Speed
        // [1.37, 4.12, 1.36], // Wind Direction

        [4.09, 3.5, 4.36], // General
        [1.05, 2.02, 1.62], // UV
        [0.42, 1.4, -1.66], // Rain
        // [0.28, 1.58, -1.69], // Rain
        [-0.22, 3.17, -0.63], // Anemometer
        // [0.12, 3.45, -0.88], // Anemometer
        [0.74, 3.07, -0.8], // Wind Vane
        // [0.92, 2.91, 0.88], // Wind Vane
      ];

      const lookAtTargets = [
        // [-0.46, 1.07, -0.46], // Full View - General
        // [-0.46, 1.07, -0.46], // Rain - General
        // [2.16, -2.67, 5.96], // UV
        // [-4.27, -0.7, 6.11], // Wind Speed
        // [-1.38, -1.72, -6.28], // Wind Direction

        [-2.34, 0.22, -2.8], // General
        [-4.77, -0.5, -6.43], // UV
        [-3.15, -1.67, 7.16], // Rain
        // [-1.74, -2.8, 7.27], // Rain
        [-4.04, -3.02, 5.63], // Anemometer
        [-0.82, -1.87, 7.76], // Wind Vane
        // [-1.36, 0.05, -8.43], // Wind Vane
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
        fov={40}
        near={0.1}
        far={10000}
        makeDefault
        // Positions:

        position={[4.09, 3.5, 4.36]}
        // position={[5.76, 2.44, 7.25]} // Full View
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
