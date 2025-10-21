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

const Scene = () => {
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

  useFrame(() => {
    const camera = cameraRef.current;

    // Only log if logging is enabled
    if (enableLoggingRef.current) {
      // Get camera position
      const pos = camera.position;

      // Calculate lookAt direction (camera's forward vector)
      camera.getWorldDirection(
        camera._direction || (camera._direction = new THREE.Vector3())
      );
      const lookAt = camera._direction;

      // You can also calculate the actual lookAt point by extending the direction
      const lookAtDistance = 10; // Choose an appropriate distance
      const lookAtPoint = new THREE.Vector3()
        .copy(camera.position)
        .add(lookAt.multiplyScalar(lookAtDistance));

      console.log({
        position: {
          x: Math.floor(pos.x * 100) / 100,
          y: Math.floor(pos.y * 100) / 100,
          z: Math.floor(pos.z * 100) / 100,
        },
        lookAtDirection: {
          x: Math.floor(lookAt.x * 100) / 100,
          y: Math.floor(lookAt.y * 100) / 100,
          z: Math.floor(lookAt.z * 100) / 100,
        },
        lookAtPoint: {
          x: Math.floor(lookAtPoint.x * 100) / 100,
          y: Math.floor(lookAtPoint.y * 100) / 100,
          z: Math.floor(lookAtPoint.z * 100) / 100,
        },
      });
    }

    // -2.26, 7.41, 6.16
    // -1.28, -8.42, -5.25
    // -3.54, -1.01, 0.92
    //   cameraRef.current.lookAt(-3.54, -1.01, 0.92);

    cameraRef.current.lookAt(0, 0, 0);
  });

  return (
    <>
      <OrbitControls />
      <PerspectiveCamera
        ref={cameraRef}
        fov={45}
        near={0.1}
        far={10000}
        makeDefault
        position={[0, 10, 0]}
      />
      <Environment preset="city" />
      <Device />
      <axesHelper args={[500]} />
    </>
  );
};

export default Scene;
