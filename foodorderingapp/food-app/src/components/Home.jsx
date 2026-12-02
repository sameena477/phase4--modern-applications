
import { useState } from 'react';
import './Home.css';

function Home() {
  const slides = [
    {
      title: 'Delicious Pizza',
      description: 'Enjoy freshly baked pizza with delicious toppings.',
      image:
        'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Tasty Burgers',
      description: 'Juicy burgers made fresh for you.',
      image:
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
    },
    {
      title: 'Fresh Food',
      description: 'Discover delicious meals every day.',
      image:
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80',
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  function nextSlide() {
    setCurrentSlide(currentSlide + 1 === slides.length ? 0 : currentSlide + 1);
  }

  function previousSlide() {
    setCurrentSlide(currentSlide === 0 ? slides.length - 1 : currentSlide - 1);
  }

  return (
    <div className="home">
      <div className="carousel">

        <img
          src={slides[currentSlide].image}
          alt={slides[currentSlide].title}
        />

        <div className="carousel-content">
          <h1>{slides[currentSlide].title}</h1>
          <p>{slides[currentSlide].description}</p>

          <button onClick={previousSlide}>Previous</button>
          <button onClick={nextSlide}>Next</button>
        </div>

      </div>
    </div>
  );
}

export default Home;
