import { getConditionTone } from '../services/weatherConditions';

export default function AtmosphereMark({ condition = 'Clear' }) {
  const tone = getConditionTone(condition);

  return (
    <div className={`prism-composition prism-composition--${tone}`} aria-hidden="true">
      <div className="prism-composition__blur prism-composition__blur--one" />
      <div className="prism-composition__blur prism-composition__blur--two" />
      <svg
        className="prism-composition__art"
        viewBox="0 0 520 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="prism-top" x1="126" y1="54" x2="355" y2="183" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" stopOpacity=".86" />
            <stop offset=".5" stopColor="#BDE8EA" stopOpacity=".58" />
            <stop offset="1" stopColor="#8D83D7" stopOpacity=".3" />
          </linearGradient>
          <linearGradient id="prism-left" x1="126" y1="118" x2="240" y2="314" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" stopOpacity=".7" />
            <stop offset="1" stopColor="#8FCFD6" stopOpacity=".22" />
          </linearGradient>
          <linearGradient id="prism-right" x1="240" y1="183" x2="354" y2="314" gradientUnits="userSpaceOnUse">
            <stop stopColor="#786ACD" stopOpacity=".34" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity=".42" />
          </linearGradient>
          <linearGradient id="diamond-face" x1="351" y1="70" x2="440" y2="130" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" stopOpacity=".9" />
            <stop offset="1" stopColor="#8A7BD3" stopOpacity=".4" />
          </linearGradient>
          <filter id="prism-shadow" x="65" y="18" width="410" height="340" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>

        <path
          d="M240 54L354 118L240 183L126 118L240 54Z"
          fill="url(#prism-top)"
          stroke="white"
          strokeOpacity=".92"
          strokeWidth="1.7"
        />
        <path
          d="M126 118L240 183V314L126 248V118Z"
          fill="url(#prism-left)"
          stroke="white"
          strokeOpacity=".76"
          strokeWidth="1.7"
        />
        <path
          d="M354 118L240 183V314L354 248V118Z"
          fill="url(#prism-right)"
          stroke="white"
          strokeOpacity=".76"
          strokeWidth="1.7"
        />
        <path d="M240 54V183" stroke="white" strokeOpacity=".7" strokeWidth="1.2" />
        <path d="M126 118L240 118L354 118" stroke="white" strokeOpacity=".24" strokeWidth="1" />
        <path d="M240 183L240 314" stroke="white" strokeOpacity=".65" strokeWidth="1.2" />
        <path d="M155 135L225 176V278" stroke="white" strokeOpacity=".34" strokeWidth="1.2" />
        <path d="M325 135L255 176V278" stroke="#4D2FBA" strokeOpacity=".2" strokeWidth="1.2" />

        <g className="prism-composition__diamond">
          <path d="M390 54L451 89L390 124L329 89L390 54Z" fill="url(#diamond-face)" stroke="white" strokeOpacity=".88" strokeWidth="1.5" />
          <path d="M329 89L390 124L390 198L329 164V89Z" fill="#D9F4F0" fillOpacity=".54" stroke="white" strokeOpacity=".7" strokeWidth="1.5" />
          <path d="M451 89L390 124V198L451 164V89Z" fill="#7A6BC8" fillOpacity=".25" stroke="white" strokeOpacity=".72" strokeWidth="1.5" />
          <path d="M390 54V124" stroke="white" strokeOpacity=".7" />
        </g>

        <g opacity=".66">
          <circle cx="95" cy="80" r="3.5" fill="#FFFFFF" />
          <circle cx="422" cy="255" r="4" fill="#FFFFFF" />
          <path d="M68 228H101" stroke="#4D2FBA" strokeOpacity=".36" strokeWidth="1.2" />
          <path d="M85 211V245" stroke="#4D2FBA" strokeOpacity=".36" strokeWidth="1.2" />
        </g>
      </svg>
      <span className="prism-composition__glint prism-composition__glint--one" />
      <span className="prism-composition__glint prism-composition__glint--two" />
    </div>
  );
}
