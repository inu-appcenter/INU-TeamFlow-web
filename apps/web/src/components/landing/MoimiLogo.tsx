'use client';

import { useEffect, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

const M_PATH =
  'M117.5 423.0C141.6 420.2 156.7 412.0 167.3 396.0C177.5 380.4 179.0 362.3 174.0 315.0C170.1 278.6 168.6 231.7 171.0 221.2C176.6 197.2 202.8 193.4 214.0 215.1C217.3 221.3 219.0 230.6 220.5 249.1C224.1 292.6 235.0 307.2 267.1 311.1C297.6 314.8 321.8 301.9 329.0 278.2C331.0 271.7 331.5 268.1 334.5 239.9C335.3 231.8 336.8 223.9 338.1 220.6C347.8 194.5 376.5 194.6 382.6 220.7C385.4 232.6 384.1 279.9 380.0 316.0C374.0 368.9 377.1 387.7 394.3 405.1C417.3 428.3 470.7 429.9 503.0 408.5C534.6 387.5 548.1 351.8 552.1 278.9C555.2 223.6 548.1 138.2 537.8 107.0C510.0 22.0 416.8 -15.4 347.6 30.8C323.9 46.6 300.5 77.9 288.0 110.2C286.5 114.2 284.9 117.5 284.4 117.7C283.9 117.9 281.1 113.2 278.1 107.3C246.6 43.7 201.3 10.9 145.0 10.9C77.7 10.8 23.4 59.5 10.1 132.0C3.2 169.5 -1.0 248.9 2.0 284.0C5.8 328.0 8.2 341.6 15.7 362.0C31.7 405.3 70.1 428.4 117.5 423.0Z';
const O_PATH =
  'M228.5 425.0C331.3 410.9 385.0 337.9 368.5 235.0C353.8 143.0 278.6 95.1 162.5 104.0C62.7 111.6 0.8 175.0 1.0 269.3C1.3 358.3 57.5 416.7 152.0 425.9C164.1 427.1 218.0 426.5 228.5 425.0Z';
const IMI_PATH =
  'M115.5 421.1C158.8 412.0 176.4 383.3 181.1 314.4C185.8 244.7 172.8 203.1 141.9 188.1C98.3 167.1 35.8 178.0 16.6 210.0C-5.5 246.6 -4.5 345.1 18.3 388.5C32.8 416.0 73.9 429.8 115.5 421.1ZM351.0 422.0C375.5 417.9 388.6 407.3 394.7 386.4C396.2 381.2 396.4 373.3 396.9 322.5C397.5 264.5 397.5 264.5 400.1 258.9C407.7 242.7 425.5 245.2 430.7 263.2C431.9 267.3 432.4 277.1 433.0 307.5C434.0 357.6 435.9 366.2 448.5 378.5C468.1 397.7 521.3 399.9 545.0 382.5C561.7 370.1 564.7 359.2 566.0 304.5C566.8 268.4 567.2 264.6 570.5 257.7C575.5 247.1 587.5 245.1 594.9 253.5C600.3 259.7 600.3 260.1 601.0 321.5C601.7 383.5 601.7 383.8 607.7 395.8C617.4 415.0 647.7 425.7 687.0 423.6C768.1 419.2 791.4 387.0 789.7 281.0C788.4 200.1 768.7 152.9 723.5 122.6C695.5 103.7 670.8 96.7 632.0 96.6C596.9 96.5 576.8 102.0 551.3 118.6C536.2 128.4 512.9 154.2 509.5 165.0C508.5 168.2 506.7 167.3 504.1 162.2C487.3 129.0 459.0 108.2 417.5 98.8C402.6 95.4 361.4 95.4 346.5 98.8C313.1 106.4 292.1 117.5 270.2 139.3C237.3 171.9 223.8 216.0 223.7 291.5C223.7 323.1 225.4 341.6 230.1 360.0C239.7 397.2 261.0 415.6 302.0 422.1C314.6 424.1 338.5 424.1 351.0 422.0ZM958.0 421.6C1008.9 411.5 1029.1 374.4 1029.3 290.5C1029.5 209.3 1007.7 180.3 944.5 178.3C867.6 175.8 838.9 207.6 839.0 295.5C839.1 372.3 858.9 409.7 905.1 420.4C921.0 424.1 942.9 424.6 958.0 421.6ZM105.5 153.0C153.0 148.5 178.9 121.2 176.7 78.0C174.5 34.6 143.6 9.6 92.0 9.6C39.5 9.6 8.4 37.1 8.6 83.5C8.7 124.2 33.9 149.2 78.5 153.0C91.9 154.1 93.5 154.1 105.5 153.0ZM954.0 153.0C1003.5 148.6 1029.5 122.0 1027.7 77.6C1026.2 39.1 1003.8 16.6 960.9 10.5C899.1 1.7 856.1 31.5 856.1 83.0C856.1 132.2 892.6 158.4 954.0 153.0Z';
const FACE_PATH =
  'M208.0 340.0C278.0 335.3 303.0 320.1 303.0 282.0C303.0 240.2 279.0 204.4 246.3 197.5C225.6 193.1 203.0 198.0 187.8 210.1C185.1 212.3 185.1 212.3 181.1 208.8C165.1 195.1 134.1 191.9 112.3 201.6C84.7 213.8 63.9 251.2 65.3 286.0C66.2 309.8 76.3 322.3 101.7 331.1C122.8 338.4 171.3 342.4 208.0 340.0Z';
const EYES_PATH =
  'M133.6 282.5C145.0 269.5 138.5 240.5 124.6 242.3C112.8 243.9 107.3 263.8 114.5 278.6C119.1 288.0 127.4 289.7 133.6 282.5ZM251.8 283.6C261.2 275.2 261.5 253.0 252.4 245.0C243.0 236.8 232.3 245.2 231.2 261.6C230.0 280.3 241.7 292.8 251.8 283.6ZM117.0 262.1C113.4 255.4 121.5 247.3 125.6 253.5C127.3 256.1 126.9 260.2 124.8 262.7C123.2 264.7 118.2 264.3 117.0 262.1ZM238.2 262.8C236.3 260.9 236.7 254.6 238.8 252.7C244.1 247.9 249.7 255.7 245.4 261.8C243.7 264.2 240.1 264.7 238.2 262.8Z';
const MOUTH_PATH =
  'M197.7 308.7C203.9 305.5 209.0 299.9 209.0 296.2C209.0 289.8 203.6 289.3 197.5 294.9C192.2 299.8 186.6 301.5 180.9 300.0C178.7 299.4 174.9 297.1 172.5 294.9C164.4 287.4 156.6 293.6 163.7 302.0C171.8 311.7 186.1 314.5 197.7 308.7Z';

type PartProps = { className?: string };

export function LogoM({ className }: PartProps) {
  return (
    <svg
      viewBox="0 0 554 433"
      className={className}
      style={{ overflow: 'visible' }}
      aria-hidden
    >
      <path d={M_PATH} fill="#6694E8" />
    </svg>
  );
}

export function LogoImi({ className }: PartProps) {
  return (
    <svg
      viewBox="0 0 1031 433"
      className={className}
      style={{ overflow: 'visible' }}
      aria-hidden
    >
      <path d={IMI_PATH} fill="#6694E8" />
    </svg>
  );
}

function Face() {
  return (
    <>
      <path d={FACE_PATH} fill="#fff" />
      <path d={EYES_PATH} fill="#020A3A" fillRule="evenodd" />
      <path d={MOUTH_PATH} fill="#6694E8" />
    </>
  );
}

const toLook = (distance: number) => distance / (Math.abs(distance) + 250);

export function LogoO({ className }: PartProps) {
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useReducedMotion();

  const lookX = useSpring(0, { stiffness: 150, damping: 18 });
  const lookY = useSpring(0, { stiffness: 150, damping: 18 });

  const faceX = useTransform(lookX, (v) => v * 14);
  const faceY = useTransform(lookY, (v) => v * 12);
  const eyesX = useTransform(lookX, (v) => v * 18);
  const eyesY = useTransform(lookY, (v) => v * 16);
  const mouthX = useTransform(lookX, (v) => v * 9);
  const mouthY = useTransform(lookY, (v) => v * 7);

  useEffect(() => {
    if (reduce) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      lookX.set(toLook(e.clientX - (rect.left + rect.width / 2)));
      lookY.set(toLook(e.clientY - (rect.top + rect.height / 2)));
    };

    const handleLeave = () => {
      lookX.set(0);
      lookY.set(0);
    };

    window.addEventListener('pointermove', handleMove);
    document.documentElement.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, [reduce, lookX, lookY]);

  return (
    <svg
      ref={ref}
      viewBox="0 102 372 325"
      className={className}
      style={{ overflow: 'visible' }}
      aria-hidden
    >
      <path d={O_PATH} fill="#6694E8" />
      <motion.g style={{ x: faceX, y: faceY }}>
        <path d={FACE_PATH} fill="#fff" />
        <motion.g style={{ x: eyesX, y: eyesY }}>
          <motion.path
            d={EYES_PATH}
            fill="#020A3A"
            fillRule="evenodd"
            animate={reduce ? undefined : { scaleY: [1, 0.08, 1, 0.08, 1] }}
            transition={{
              duration: 0.5,
              times: [0, 0.2, 0.45, 0.7, 1],
              delay: 1.5,
              repeat: Infinity,
              repeatDelay: 4.5,
            }}
          />
        </motion.g>
        <motion.g style={{ x: mouthX, y: mouthY }}>
          <path d={MOUTH_PATH} fill="#6694E8" />
        </motion.g>
      </motion.g>
    </svg>
  );
}

export default function MoimiLogo({ className }: PartProps) {
  return (
    <svg
      viewBox="0 0 2036 433"
      style={{ overflow: 'visible' }}
      className={className}
      role="img"
      aria-label="Moimi"
    >
      <path d={M_PATH} fill="#6694E8" />
      <g transform="translate(594 0)">
        <path d={O_PATH} fill="#6694E8" />
        <Face />
      </g>
      <path d={IMI_PATH} fill="#6694E8" transform="translate(1005 0)" />
    </svg>
  );
}
