import React from "react";
import heroVideo from "../../assets/videos/hero-banner.mp4";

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