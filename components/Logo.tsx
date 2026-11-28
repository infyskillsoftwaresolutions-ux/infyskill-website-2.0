import Link from 'next/link';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 259 280" aria-hidden="true">
      <g transform="translate(0,280) scale(0.1,-0.1)" fill="#4F6BFF">
        <path d="M1265 2282 c-9 -10 -223 -445 -476 -967 -494 -1019 -484 -995 -417-1003 29 -3 644 220 664 241 6 7 78 149 159 317 192 397 248 481 433 641 l64 55 -175 356 c-188 384 -208 412 -252 360z" />
        <path d="M1671 1468 c-143 -154 -237 -342 -248 -499 l-6 -76 88 -172 c49 -94 93 -175 99 -179 22 -17 614 -232 638 -232 28 0 48 17 48 42 0 18 -566 1158-574 1158 -3 0 -23 -19 -45 -42z" />
      </g>
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="is-logo" aria-label="InfySkill home">
      <LogoMark />
      <b>
        INFY<span>SKILL</span>
      </b>
    </Link>
  );
}
