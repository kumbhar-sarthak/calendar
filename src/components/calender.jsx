import { LuNotebookPen } from "react-icons/lu";
import { RiEmojiStickerLine } from "react-icons/ri";
import { FaAngleRight } from "react-icons/fa6";
import { FaAngleLeft } from "react-icons/fa6";
import { useCalendar } from "../context/CalendarContext";
import { TbChristmasTree } from "react-icons/tb";
import Overlay from "./overlay";
import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import MobileAgenda from "./mobile";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const animateDigit = (oldDigit, newDigit, currentEl, nextEl) => {
  if (oldDigit === newDigit) return;

  nextEl.textContent = newDigit;

  const tl = gsap.timeline();

  tl.to(currentEl, {
    y: "-100%",
    duration: 0.4,
    ease: "power2.inOut",
  })
    .to(
      nextEl,
      {
        y: "-100%",
        duration: 0.4,
        ease: "power2.inOut",
      },
      "<",
    )
    .add(() => {
      currentEl.textContent = newDigit;
      gsap.set(currentEl, { y: 0 });
      gsap.set(nextEl, { y: "100%" });
    });
};

const Calender = () => {
  const {
    today,
    selectedDate,
    setSelectedDate,
    currentMonth,
    currentYear,
    goToPrevMonth,
    goToNextMonth,
    getEventsForDate,
    getDateKey,
    getNoteForDate,
    getHolidaysForDate,
    getRangeNoteForDate,
    setSelectedRange,
  } = useCalendar();
  const [overlay, setOverlay] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);

  const firstDay = new Date(currentYear, currentMonth, 1);
  let startDow = firstDay.getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7;

  const cells = [];
  for (let i = 0; i < totalCells; i++) {
    if (i < startDow) {
      cells.push({ day: daysInPrevMonth - startDow + 1 + i, type: "prev" });
    } else if (i < startDow + daysInMonth) {
      cells.push({ day: i - startDow + 1, type: "current" });
    } else {
      cells.push({ day: i - startDow - daysInMonth + 1, type: "next" });
    }
  }

  const isToday = (day) =>
    day === today.getDate() &&
    currentMonth === today.getMonth() &&
    currentYear === today.getFullYear();

  const isSelected = (day) =>
    day === selectedDate.getDate() &&
    currentMonth === selectedDate.getMonth() &&
    currentYear === selectedDate.getFullYear();

  const getDateObj = (day) => new Date(currentYear, currentMonth, day);

  const handleDayClick = (day) => {
    const dateObj = getDateObj(day);
    setSelectedDate(dateObj);
  };

  const selectedDateKey = getDateKey(selectedDate);
  const selectedHoliday = getHolidaysForDate(selectedDateKey);
  const twoDigitDate = String(selectedDate.getDate()).padStart(2, "0");
  const firstCurrentRef = useRef(null);
  const firstNextRef = useRef(null);

  const secondCurrentRef = useRef(null);
  const secondNextRef = useRef(null);

  const prevDate = useRef(twoDigitDate);

  useEffect(() => {
    firstCurrentRef.current.textContent = twoDigitDate[0];
    gsap.set(firstCurrentRef.current, { y: 0 });

    secondCurrentRef.current.textContent = twoDigitDate[1];
    gsap.set(secondCurrentRef.current, { y: 0 });

    prevDate.current = twoDigitDate;
  }, []);

  useEffect(() => {
    const oldDate = String(prevDate.current).padStart(2, "0");
    const newDate = String(twoDigitDate).padStart(2, "0");

    animateDigit(
      oldDate[0],
      newDate[0],
      firstCurrentRef.current,
      firstNextRef.current,
    );

    animateDigit(
      oldDate[1],
      newDate[1],
      secondCurrentRef.current,
      secondNextRef.current,
    );

    prevDate.current = twoDigitDate;
  }, [twoDigitDate]);

  useEffect(() => {
    const stopSelection = () => {
      if (
        isSelecting &&
        rangeStart &&
        rangeEnd &&
        rangeStart.getTime() !== rangeEnd.getTime()
      ) {
        setSelectedRange({
          start: rangeStart,
          end: rangeEnd,
        });

        setOverlay("range-note");
      }

      setIsSelecting(false);
    };

    window.addEventListener("mouseup", stopSelection);

    return () => window.removeEventListener("mouseup", stopSelection);
  }, [isSelecting, rangeStart, rangeEnd]);

  const isInRange = (day) => {
    if (!rangeStart || !rangeEnd) return false;

    const current = new Date(currentYear, currentMonth, day);

    const start = rangeStart < rangeEnd ? rangeStart : rangeEnd;
    const end = rangeStart > rangeEnd ? rangeStart : rangeEnd;

    return current >= start && current <= end;
  };

  return (
    <div className="main-calender-box">
      <div className="date-show">
        <div className="date-box">
          <h1 className="today-date">
            <span className="date-box-digit">
              <span ref={firstCurrentRef} className="digit current"></span>
              <span ref={firstNextRef} className="digit next"></span>
            </span>
            <span className="date-box-digit">
              <span
                ref={secondCurrentRef}
                className="digit current second"
              ></span>
              <span ref={secondNextRef} className="digit next second"></span>
            </span>
          </h1>
        </div>
        <div className="full-date">
          {MONTH_NAMES[selectedDate.getMonth()]} {selectedDate.getDate()},{" "}
          {selectedDate.getFullYear()}
        </div>

        <div className="move-left-button" onClick={goToPrevMonth}>
          <FaAngleLeft />
        </div>
        <div className="move-right-button" onClick={goToNextMonth}>
          <FaAngleRight />
        </div>
        <div className="util-container">
          <div className="make-note">
            <LuNotebookPen onClick={() => setOverlay("note")} />
          </div>
          <div className="add-emoji">
            <RiEmojiStickerLine onClick={() => setOverlay("emoji")} />
          </div>
        </div>
        {selectedHoliday && (
          <div className="holiday-util">
            <TbChristmasTree
              onClick={() => selectedHoliday && setOverlay("holiday")}
            />
          </div>
        )}
      </div>
      <div className="month-date-box">
        <div className="month-year-header">
          {MONTH_NAMES[currentMonth]} {currentYear}
        </div>
        <div className="seven-days">
          <div className="day-name">m</div>
          <div className="day-name">t</div>
          <div className="day-name">w</div>
          <div className="day-name">t</div>
          <div className="day-name">f</div>
          <div className="day-name">s</div>
          <div className="day-name" style={{ color: "#fd6b6b" }}>
            s
          </div>
        </div>
        <div className="days">
          {cells.map((cell, i) => {
            const isCurrentMonth = cell.type === "current";
            const todayCell = isCurrentMonth && isToday(cell.day);
            const selectedCell = isCurrentMonth && isSelected(cell.day);
            const dateObj = isCurrentMonth ? getDateObj(cell.day) : null;
            const dateKey = dateObj ? getDateKey(dateObj) : null;
            const cellEvents = dateObj ? getEventsForDate(dateObj) : [];
            const note = dateObj ? getNoteForDate(dateObj) : null;
            const holiday = dateKey ? getHolidaysForDate(dateKey) : null;
            const rangeNote = dateObj ? getRangeNoteForDate(dateObj) : null;
            const colIndex = i % 7;
            const isSunday = colIndex === 6;

            return (
              <div
                key={i}
                className={`day
  ${todayCell ? " today" : ""}
  ${selectedCell ? " selected" : ""}
  ${isInRange(cell.day) ? " range" : ""}
`}
                onClick={() => {
                  if (isCurrentMonth) {
                    handleDayClick(cell.day);
                  } else if (cell.type === "prev") {
                    goToPrevMonth();
                    setSelectedDate(
                      new Date(currentYear, currentMonth - 1, cell.day),
                    );
                  } else if (cell.type === "next") {
                    goToNextMonth();
                    setSelectedDate(
                      new Date(currentYear, currentMonth + 1, cell.day),
                    );
                  }
                }}
                onDoubleClick={() => {
                  if (!isCurrentMonth) return;

                  const startDate = new Date(
                    currentYear,
                    currentMonth,
                    cell.day,
                  );

                  setIsSelecting(true);
                  setRangeStart(startDate);
                  setRangeEnd(startDate);
                }}
                onMouseEnter={() => {
                  if (!isSelecting || !isCurrentMonth) return;

                  setRangeEnd(new Date(currentYear, currentMonth, cell.day));
                }}
                style={{
                  opacity: isCurrentMonth ? 1 : 0.35,
                  outline: selectedCell ? "2px solid #0000002f" : "none",
                  outlineOffset: "-1px",
                  borderRadius: "6px",
                }}
              >
                <h4
                  className={`date${todayCell ? " mark" : ""}`}
                  style={isSunday ? { color: "#fd6b6b" } : {}}
                >
                  {cell.day}
                </h4>

                {holiday && <div className="holiday" />}

                {cellEvents.slice(0, 3).map((ev, ei) => {
                  return (
                    <span
                      key={ei}
                      className="emoji"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDate(
                          new Date(currentYear, currentMonth, cell.day),
                        );
                        setOverlay("event-detail");
                      }}
                    >
                      {ev.title}
                    </span>
                  );
                })}

                {note && (
                  <div
                    className="event"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDate(
                        new Date(currentYear, currentMonth, cell.day),
                      );
                      setOverlay("event-detail");
                    }}
                  />
                )}

                {rangeNote && (
                  <div
                    className="range-note-indicator"
                    onClick={() => {
                      setSelectedDate(
                        new Date(currentYear, currentMonth, cell.day),
                      );
                      setOverlay("event-detail");
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <MobileAgenda />
      </div>
      <Overlay type={overlay} onClose={() => setOverlay(null)} />
    </div>
  );
};

export default Calender;
