import React from "react";
import heroVideo from "../../assets/videos/professional-watches-new-air-king-2022-video.mp4";

const Hero = () => {
  return (
    <section className="hero-section min-h-screen">
      <video
        className="hero-canvas object-cover"
        src={heroVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
    </section>
  );
};

export default Hero;