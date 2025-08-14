import React from "react";

const Home = () => {
  return (
    <main className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to the <span className="highlight">Taru Foundation</span></h1>
          <p className="hero-subtitle">
            Empowering communities through sustainable practices and education.
          </p>
          <button
            className="cta-button"
            onClick={() => window.location.href = "/our-stories"}
          >
            Explore Our Initiatives
          </button>
        </div>
      </section>

      <section className="info-section">
        <div className="info-card">
          <h2>Our Mission</h2>
          <p>
            Creating lasting change by supporting eco-friendly projects, educating communities, and fostering sustainability.
          </p>
        </div>
        <div className="info-card">
          <h2>Shop Eco-Friendly</h2>
          <p>
            Browse sustainable products supporting local artisans and protecting the planet.
          </p>
          <button
            className="secondary-button"
            onClick={() => window.location.href = "/shop"}
          >
            Shop Now
          </button>
        </div>
        <div className="info-card">
          <h2>Stories & Impact</h2>
          <p>
            Learn about the communities we’ve empowered and the difference we make.
          </p>
          <button
            className="secondary-button"
            onClick={() => window.location.href = "/our-stories"}
          >
            Learn More
          </button>
        </div>
      </section>
    </main>
  );
};

export default Home;
