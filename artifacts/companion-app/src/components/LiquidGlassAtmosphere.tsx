import { motion, useReducedMotion } from "framer-motion";

const floatingObjects = [
  { col: 0, row: 0, left: "2%", top: "4%", delay: 0, duration: 7.2, rotate: -12 },
  { col: 1, row: 0, left: "69%", top: "4%", delay: 1.1, duration: 8.4, rotate: 14 },
  { col: 2, row: 0, left: "69%", top: "82%", delay: 2, duration: 9.1, rotate: -9 },
  { col: 0, row: 1, left: "2%", top: "54%", delay: 0.6, duration: 8, rotate: 11 },
  { col: 1, row: 1, left: "69%", top: "71%", delay: 1.7, duration: 9.4, rotate: 10 },
  { col: 2, row: 1, left: "12%", top: "84%", delay: 2.6, duration: 7.6, rotate: -15 },
];

export function LiquidGlassAtmosphere() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="liquid-atmosphere" aria-hidden="true">
      {floatingObjects.map((object) => (
        <motion.span
          key={`${object.col}-${object.row}`}
          className="liquid-float-object"
          style={{
            left: object.left,
            top: object.top,
            rotate: object.rotate,
            backgroundImage: `url(${import.meta.env.BASE_URL}rubber-toy-sprites.png)`,
            backgroundPosition: `${object.col * 50}% ${object.row * 100}%`,
            backgroundSize: "300% 200%",
          }}
          animate={reduceMotion ? undefined : { y: [0, -15, 5, 0], rotate: [object.rotate, object.rotate + 8, object.rotate - 5, object.rotate] }}
          transition={{ duration: object.duration, delay: object.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}
