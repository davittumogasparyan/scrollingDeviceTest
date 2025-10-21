import { useState, useRef, useEffect, Suspense } from "react";
import "./App.css";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Scene from "./Scene";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const mainRef = useRef(null);
  const sceneRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom easing function
      direction: "vertical",
      gestureDirection: "vertical",
      smooth: true,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    // Update ScrollTrigger on each Lenis scroll
    lenis.on("scroll", ScrollTrigger.update);

    // Add Lenis to GSAP ticker for synchronization
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    // Clean up function
    return () => {
      lenis.destroy();
      gsap.ticker.remove((time) => {
        lenis.raf(time * 1000);
      });
    };
  }, []);

  // useEffect(() => {
  //   console.log(window.innerHeight);

  //   // Auto-scroll logic based on progress ranges
  //   if (progress > 0 && progress < 0.25) {
  //     window.scrollTo({
  //       top: 0,
  //       behavior: "smooth",
  //     });
  //   } else if (progress >= 0.25 && progress < 0.5) {
  //     window.scrollTo({
  //       top: window.innerHeight,
  //       behavior: "smooth",
  //     });
  //   } else if (progress >= 0.5 && progress < 0.75) {
  //     window.scrollTo({
  //       top: window.innerHeight * 2,
  //       behavior: "smooth",
  //     });
  //   } else if (progress >= 0.75 && progress < 1) {
  //     window.scrollTo({
  //       top: window.innerHeight * 3,
  //       behavior: "smooth",
  //     });
  //   } else if (progress >= 1) {
  //     window.scrollTo({
  //       top: window.innerHeight * 4,
  //       behavior: "smooth",
  //     });
  //   }
  // }, [progress]);

  useEffect(() => {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: mainRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          onUpdate: (self) => {
            console.log(self.progress);
            setProgress(self.progress);
          },
        },
      })
      .to(sceneRef.current, {
        ease: "power1.inOut",
        x: "-25vw",
        y: "100vh",
      })
      .to(sceneRef.current, {
        ease: "power1.inOut",
        x: "25vw",
        y: "200vh",
      })
      .to(sceneRef.current, {
        ease: "power1.inOut",
        x: "-25vw",
        y: "300vh",
      })
      .to(sceneRef.current, {
        ease: "power1.inOut",
        x: "25vw",
        y: "400vh",
      });
  }, []);

  return (
    <main ref={mainRef} className="overflow-x-hidden">
      <Suspense
        fallback={
          <div className="fixed inset-0 grid place-items-center bg-black text-white">
            Loading...
          </div>
        }
      >
        <section className="relative grid place-items-center h-[100vh]">
          <p className="text-white text-center absolute top-[5%] mx-4 w-fit text-8xl font-bold">
            ClimateNet
          </p>
          <button
            onClick={() => {
              // setProgress(0);
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
            className="bg-white fixed top-[5%] right-[5%] h-12 rounded-full text-black font-semibold z-50"
            style={{ width: 100 }}
          >
            hello
          </button>
          <p className="text-white text-center absolute bottom-[5%] mx-4 w-fit text-8xl font-bold">
            Weather Station
          </p>

          <div ref={sceneRef} className="h-[100vh] w-[100vw] text-white">
            <Canvas>
              <Scene progress={progress} />
            </Canvas>
          </div>
        </section>

        <section
          id="rain"
          className=" relative flex items-center justify-evenly h-[100vh]"
        >
          <p className="w-[50%] border-0 border-red-700"></p>

          <p className="text-white w-[50%] text-center px-4 text-4xl font-semibold">
            Rain Gauge — precise measurements to keep you informed about every
            drop.
          </p>
        </section>

        <section className=" relative flex items-center justify-evenly h-[100vh]">
          <p className="text-white order-1 w-[50%] text-center px-4 text-4xl font-semibold">
            Temperature, Humidity, Pressure, Air Pollution and UV Sensors — all
            in one compact dome design.
          </p>
          <p className="w-[50%] order-2"></p>
        </section>

        <section className=" relative flex items-center justify-evenly h-[100vh]">
          <p className="w-[50%] border-0 border-red-700"></p>

          <p className="text-white w-[50%] text-center px-4 text-4xl font-semibold">
            Anemometer — accurate wind speed readings for every adventure.
          </p>
        </section>

        <section className=" relative flex items-center justify-evenly h-[100vh]">
          <p className="text-white order-1 w-[50%] text-center px-4 text-4xl font-semibold">
            Wind Vane — reliable wind direction data to guide your way.
          </p>
          <p className="w-[50%] order-2"></p>
        </section>
      </Suspense>
    </main>
  );
}

export default App;
