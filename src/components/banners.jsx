import { useCalendar } from "../context/CalendarContext";
import { useEffect, useRef } from "react";
import { FaAngleRight } from "react-icons/fa6";
import { FaAngleLeft } from "react-icons/fa6";
import { gsap } from "gsap";


const MONTHS = [
  {
    image: "https://images.pexels.com/photos/3408744/pexels-photo-3408744.jpeg",
    quote:
      "January: A fresh start, a blank page — write something worth reading.",
  },
  {
    image:
      "https://images.pexels.com/photos/56866/garden-rose-red-pink-56866.jpeg",
    quote: "February: Love is not just a feeling, it's a decision made daily.",
  },
  {
    image: "https://images.pexels.com/photos/931177/pexels-photo-931177.jpeg",
    quote: "March: Like flowers, we too bloom best after the coldest winters.",
  },
  {
    image:
      "https://images.pexels.com/photos/13410061/pexels-photo-13410061.jpeg",
    quote: "April: Let the rain wash away all the pain of yesterday.",
  },
  {
    image: "https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg",
    quote:
      "May: Growth is never by chance — it is the result of forces working together.",
  },
  {
    image: "https://images.pexels.com/photos/994605/pexels-photo-994605.jpeg",
    quote:
      "June: Summer is the time when one sheds one's tensions with one's clothes.",
  },
  {
    image: "https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg",
    quote: "July: In the middle of every difficulty lies opportunity.",
  },
  {
    image:
      "https://images.pexels.com/photos/20083971/pexels-photo-20083971.jpeg",
    quote: "August: Harvest your dreams before the season changes.",
  },
  {
    image: "https://images.pexels.com/photos/1415364/pexels-photo-1415364.jpeg",
    quote: "September: Every leaf is a flower — find beauty in the letting go.",
  },
  {
    image: "https://images.pexels.com/photos/1303082/pexels-photo-1303082.jpeg",
    quote: "October: Autumn shows us how beautiful it is to let things go.",
  },
  {
    image: "https://images.pexels.com/photos/573238/pexels-photo-573238.jpeg",
    quote:
      "November: Be grateful for what you have while working for what you want.",
  },
  {
    image: "https://images.pexels.com/photos/688660/pexels-photo-688660.jpeg",
    quote: "December: End the year with a grateful heart and an open mind.",
  },
];

const Banners = () => {
  const { currentMonth, goToPrevMonth, goToNextMonth } = useCalendar();
  const { image, quote } = MONTHS[currentMonth];

  const imgA = useRef(null);
  const imgB = useRef(null);
  const quoteRef = useRef(null);

  const activeImg = useRef("A");

  useEffect(() => {
    const nextImg = activeImg.current === "A" ? imgB.current : imgA.current;
    const currentImg = activeImg.current === "A" ? imgA.current : imgB.current;

    const loader = new Image();
    loader.src = image;

    loader.onload = () => {
      nextImg.src = image;

      const tl = gsap.timeline();

      tl.set(nextImg, { opacity: 0, zIndex: 2 });

      tl.to(nextImg, {
        opacity: 1,
        duration: 0.6,
        ease: "power2.out",
      }).to(
        currentImg,
        {
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
        },
        "<",
      );

      // animate quote AFTER React updates it
      gsap.fromTo(
        quoteRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4 },
      );

      activeImg.current = activeImg.current === "A" ? "B" : "A";
    };
  }, [currentMonth]);

  return (
    <div className="banner-container">
      <img ref={imgA} className="banner imgA" />
      <img ref={imgB} className="banner imgB" />

      <div className="month-quote">
        <p ref={quoteRef}>{quote}</p>
      </div>

      <div className="display-mobile move-buttons" onClick={goToPrevMonth}>
        <FaAngleLeft />
      </div>
      <div className="display-mobile move-buttons-2 " onClick={goToNextMonth}>
        <FaAngleRight />
      </div>

      
    </div>
  );
};

export default Banners;
