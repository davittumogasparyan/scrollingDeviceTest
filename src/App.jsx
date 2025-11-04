import { useState, useRef, useEffect, Suspense } from "react";
import "./App.css";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Scene from "./Scene";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const mainRef = useRef(null);
  const sceneRef = useRef(null);
  const sectionRefs = useRef([]);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  // Initialize section refs
  useEffect(() => {
    sectionRefs.current = sectionRefs.current.slice(0, 5);
  }, []);

  // Intersection Observer to detect active section
  useEffect(() => {
    const options = {
      root: null,
      rootMargin: "0px",
      threshold: 0.6, // Section is considered active when 60% is visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = sectionRefs.current.indexOf(entry.target);
          if (index !== -1) {
            setActiveSection(index);
            // Update progress based on active section
            const newProgress = index / (sectionRefs.current.length - 1);
            setProgress(newProgress);

            ScrollTrigger.update();
          }
        }
      });
    }, options);

    // Observe all sections
    sectionRefs.current.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => {
      sectionRefs.current.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, []);

  const [tl, setTl] = useState(null);

  // GSAP animation based on active section
  useEffect(() => {
    const timeline = gsap
      .timeline({
        scrollTrigger: {
          trigger: mainRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.2, // This already provides smoothing!
          onUpdate: (self) => {
            console.log("updated", self.progress);
            setProgress(self.progress);
          },
        },
      })
      .to(sceneRef.current, {
        ease: "none",
        x: "-25vw",
        y: "100vh",
      })
      .to(sceneRef.current, {
        ease: "none",
        x: "25vw",
        y: "200vh",
      })
      .to(sceneRef.current, {
        ease: "none",
        x: "-25vw",
        y: "300vh",
      })
      .to(sceneRef.current, {
        ease: "none",
        x: "25vw",
        y: "400vh",
      });

    setTl(timeline);

    return () => {
      if (timeline) {
        timeline.scrollTrigger.kill();
      }
    };
  }, []);

  // Update timeline progress when active section changes - WITH SMOOTHING
  useEffect(() => {
    if (tl && tl.scrollTrigger) {
      const newProgress = activeSection / (sectionRefs.current.length - 1);

      // Temporarily disable scrub to set position, then re-enable
      // tl.scrollTrigger.scrub(0); // Disable scrub temporarily
      setTimeout(() => {
        tl.progress(newProgress);
        tl.scrollTrigger.update();
      }, 500);
      // tl.scrollTrigger.scrub(1); // Re-enable scrub for smooth scrolling
    }
  }, [activeSection, tl]);

  const [targetProgress, setTargetProgress] = useState(0);

  // Update target progress when active section changes
  useEffect(() => {
    const newProgress = activeSection / (sectionRefs.current.length - 1);
    setTargetProgress(newProgress);
  }, [activeSection]);

  // Smooth progress animation
  useEffect(() => {
    if (!tl) return;

    let animationFrame;
    const animateProgress = () => {
      console.log("here");

      const currentProgress = tl.progress();
      const diff = targetProgress - currentProgress;

      // If we're close enough, just set it directly
      if (Math.abs(diff) < 0.001) {
        tl.progress(targetProgress);
        tl.scrollTrigger.update();
        return;
      }

      // Gradually approach the target progress
      const newProgress = currentProgress + diff * 0.15; // Adjust 0.1 for speed
      // tl.progress(newProgress);
      // tl.scrollTrigger.update();

      setTimeout(() => {
        tl.progress(newProgress);
        tl.scrollTrigger.update();
      }, 10);

      animationFrame = requestAnimationFrame(animateProgress);
    };

    animationFrame = requestAnimationFrame(animateProgress);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [targetProgress, tl]);

  // Function to add ref to each section
  const addToRefs = (el) => {
    if (el && !sectionRefs.current.includes(el)) {
      sectionRefs.current.push(el);
    }
  };

  return (
    <main ref={mainRef} className="overflow-x-hidden">
      <Suspense
        fallback={
          <div className="fixed inset-0 grid place-items-center bg-white text-black">
            Loading...
          </div>
        }
      >
        {/* Section 1 */}
        <section
          ref={addToRefs}
          className="relative grid place-items-center h-[100vh] sectionGeneral"
        >
          <p className="text-green-500 text-center absolute top-[5%] mx-4 w-fit text-8xl font-bold">
            ClimateNet
          </p>
          <button
            onClick={() => {
              const firstSection = document.querySelector(".sectionGeneral");
              firstSection.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
            className="bg-black fixed top-[5%] right-[5%] h-12 rounded-full text-green-500 font-semibold z-50"
            style={{ width: 100 }}
          >
            {activeSection + 1}/5
          </button>
          <p className="text-green-500 text-center absolute bottom-[5%] mx-4 w-fit text-8xl font-bold">
            Weather Station
          </p>

          <div ref={sceneRef} className="h-[100vh] w-[100vw] text-green-500">
            <Canvas>
              <Scene progress={progress} activeSection={activeSection} />
            </Canvas>
          </div>
        </section>

        {/* Section 2 */}
        <section
          ref={addToRefs}
          id="rain"
          className="relative flex items-center justify-evenly h-[100vh] sectionUV"
        >
          <p className="w-[50%] border-0 border-red-700"></p>
          <p className="text-green-500 w-[50%] text-center px-4 text-4xl font-semibold">
            Temperature, Humidity, Pressure, Air Pollution and UV Sensors — all
            in one compact dome design.
          </p>
        </section>

        {/* Section 3 */}
        <section
          ref={addToRefs}
          className="relative flex items-center justify-evenly h-[100vh] sectionRain"
        >
          <p className="text-green-500 order-1 w-[50%] text-center px-4 text-4xl font-semibold">
            Rain Gauge — precise measurements to keep you informed about every
            drop.
          </p>
          <p className="w-[50%] order-2"></p>
        </section>

        {/* Section 4 */}
        <section
          ref={addToRefs}
          className="relative flex items-center justify-evenly h-[100vh]"
        >
          <p className="w-[50%] border-0 border-red-700"></p>
          <p className="text-green-500 w-[50%] text-center px-4 text-4xl font-semibold sectionAnemometer">
            Anemometer — accurate wind speed readings for every adventure.
          </p>
        </section>

        {/* Section 5 */}
        <section
          ref={addToRefs}
          className="relative flex items-center justify-evenly h-[100vh]"
        >
          <p className="text-green-500 order-1 w-[50%] text-center px-4 text-4xl font-semibold sectionWindVane">
            Wind Vane — reliable wind direction data to guide your way.
          </p>
          <p className="w-[50%] order-2"></p>
        </section>
      </Suspense>
    </main>
  );
}

export default App;
