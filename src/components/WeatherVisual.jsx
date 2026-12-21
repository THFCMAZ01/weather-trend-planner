const CONDITION_TONES = {
  Clear: 'clear',
  'Partly Cloudy': 'partly',
  Overcast: 'cloudy',
  Cloudy: 'cloudy',
  Foggy: 'fog',
  Drizzle: 'rain',
  'Freezing Drizzle': 'rain',
  Rain: 'rain',
  'Freezing Rain': 'rain',
  Snow: 'snow',
  'Rain Showers': 'rain',
  'Snow Showers': 'snow',
  Thunderstorm: 'storm',
};

export function getConditionTone(condition) {
  return CONDITION_TONES[condition] ?? 'cloudy';
}

export function WeatherScene({ condition = 'Clear', large = false }) {
  const tone = getConditionTone(condition);
  const showSun = tone === 'clear' || tone === 'partly';
  const showRain = tone === 'rain' || tone === 'storm';
  const showSnow = tone === 'snow';

  return (
    <div
      className={`weather-scene weather-scene--${tone}${large ? ' weather-scene--large' : ''}`}
      aria-hidden="true"
    >
      <div className="weather-scene__halo weather-scene__halo--one" />
      <div className="weather-scene__halo weather-scene__halo--two" />
      <svg className="weather-scene__art" viewBox="0 0 640 460" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="sun-core" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(440 142) rotate(90) scale(112)">
            <stop stopColor="#FFFBE9" />
            <stop offset=".52" stopColor="#FFE8A9" />
            <stop offset="1" stopColor="#F8BD72" stopOpacity=".05" />
          </radialGradient>
          <linearGradient id="cloud-back" x1="280" y1="176" x2="420" y2="323" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#DCEAF8" />
          </linearGradient>
          <linearGradient id="cloud-front" x1="140" y1="242" x2="344" y2="374" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset=".7" stopColor="#E5F1FB" />
            <stop offset="1" stopColor="#C9DDF1" />
          </linearGradient>
          <linearGradient id="rain-drop" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#75BDEB" />
            <stop offset="1" stopColor="#438DCE" />
          </linearGradient>
          <filter id="cloud-shadow" x="36" y="150" width="570" height="300" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        {showSun && (
          <g className="weather-scene__sun">
            <circle cx="440" cy="142" r="112" fill="url(#sun-core)" />
            <circle cx="440" cy="142" r="74" fill="#FFEAB8" fillOpacity=".48" />
            <circle cx="440" cy="142" r="53" fill="#FFF4CF" />
            <circle cx="440" cy="142" r="40" fill="#FFE2A0" fillOpacity=".68" />
          </g>
        )}

        <g className="weather-scene__cloud weather-scene__cloud--back">
          <path d="M259 298C240 298 224 282 224 263C224 245 239 230 258 230C265 194 297 168 335 168C369 168 398 189 409 220C415 217 423 215 431 215C458 215 480 237 480 264C480 282 465 298 447 298H259Z" fill="#B6CCE3" fillOpacity=".42" filter="url(#cloud-shadow)" transform="translate(0 15)" />
          <path d="M259 285C240 285 224 270 224 251C224 233 239 218 258 218C265 182 297 156 335 156C369 156 398 177 409 208C415 205 423 203 431 203C458 203 480 225 480 252C480 270 465 285 447 285H259Z" fill="url(#cloud-back)" />
        </g>

        <g className="weather-scene__cloud weather-scene__cloud--front">
          <path d="M112 349C84 349 62 327 62 300C62 275 82 254 108 252C117 212 152 183 195 183C236 183 270 211 280 249C289 244 299 241 310 241C343 241 370 268 370 301C370 328 349 349 322 349H112Z" fill="#B5C9DF" fillOpacity=".55" transform="translate(0 12)" />
          <path d="M112 336C84 336 62 314 62 287C62 262 82 241 108 239C117 199 152 170 195 170C236 170 270 198 280 236C289 231 299 228 310 228C343 228 370 255 370 288C370 315 349 336 322 336H112Z" fill="url(#cloud-front)" />
          <path d="M87 286C92 264 110 250 132 250" stroke="white" strokeOpacity=".9" strokeWidth="5" strokeLinecap="round" />
        </g>

        {showRain && (
          <g className="weather-scene__precipitation" stroke="url(#rain-drop)" strokeWidth="7" strokeLinecap="round">
            <path d="M142 368L132 394" />
            <path d="M206 365L196 391" />
            <path d="M270 366L260 393" />
            <path d="M324 359L314 385" />
          </g>
        )}

        {showSnow && (
          <g className="weather-scene__precipitation" stroke="#77B5E4" strokeWidth="3" strokeLinecap="round">
            <path d="M143 376V394M134 385H152M137 379L149 391M149 379L137 391" />
            <path d="M220 374V392M211 383H229M214 377L226 389M226 377L214 389" />
            <path d="M296 373V391M287 382H305M290 376L302 388M302 376L290 388" />
          </g>
        )}

        {tone === 'storm' && (
          <path d="M265 292L239 342H268L250 388L322 315H286L307 292H265Z" fill="#F4B85F" stroke="#E9A344" strokeLinejoin="round" />
        )}

        {tone === 'fog' && (
          <g className="weather-scene__fog" stroke="#FFFFFF" strokeOpacity=".78" strokeWidth="10" strokeLinecap="round">
            <path d="M82 368H354" />
            <path d="M150 394H438" />
            <path d="M236 420H518" />
          </g>
        )}

        <path d="M0 410C108 379 202 402 300 392C418 379 504 394 640 365V460H0V410Z" fill="#FFFFFF" fillOpacity=".28" />
        <path d="M0 432C120 411 218 426 332 414C454 400 541 420 640 399V460H0V432Z" fill="#FFFFFF" fillOpacity=".38" />
      </svg>
      <span className="weather-scene__orbit weather-scene__orbit--one" />
      <span className="weather-scene__orbit weather-scene__orbit--two" />
    </div>
  );
}

export function WeatherGlyph({ condition = 'Unknown' }) {
  const tone = getConditionTone(condition);

  return (
    <svg className={`weather-glyph weather-glyph--${tone}`} viewBox="0 0 52 44" fill="none" aria-hidden="true">
      {tone === 'clear' && (
        <>
          <circle cx="26" cy="22" r="9" fill="currentColor" />
          <path d="M26 2V7M26 37V42M6 22H11M41 22H46M12 8L16 12M36 32L40 36M40 8L36 12M16 32L12 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {tone === 'partly' && (
        <>
          <circle cx="34" cy="14" r="8" fill="#F3BA68" />
          <path d="M34 2V5M34 23V26M22 14H25M43 14H46M25 5L28 8M40 20L43 23M43 5L40 8" stroke="#E7A34E" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 35C4 35 2 31 2 27C2 22 6 18 11 18C13 12 18 9 24 10C30 10 34 15 35 21C42 19 48 23 48 29C48 33 45 35 41 35H9Z" fill="#D5E8F7" stroke="#8FB9D9" strokeWidth="1.4" />
        </>
      )}
      {(tone === 'cloudy' || tone === 'fog') && (
        <>
          <path d="M10 32C5 32 3 29 3 25C3 20 7 17 12 17C14 10 20 7 26 8C33 8 38 13 39 20C45 19 49 23 49 28C49 31 46 32 42 32H10Z" fill="#D8E8F6" stroke="#86B0D2" strokeWidth="1.4" />
          {tone === 'fog' && <path d="M8 37H43M15 42H36" stroke="#80A9C9" strokeWidth="2" strokeLinecap="round" />}
        </>
      )}
      {(tone === 'rain' || tone === 'storm' || tone === 'snow') && (
        <>
          <path d="M10 27C5 27 3 24 3 20C3 15 7 12 12 12C14 5 20 2 26 3C33 3 38 8 39 15C45 14 49 18 49 23C49 26 46 27 42 27H10Z" fill="#D8E8F6" stroke="#86B0D2" strokeWidth="1.4" />
          {tone === 'rain' && <path d="M16 32L13 39M28 32L25 39M40 32L37 39" stroke="#4C9DDB" strokeWidth="2.7" strokeLinecap="round" />}
          {tone === 'snow' && <path d="M17 32V39M13.5 35.5H20.5M29 32V39M25.5 35.5H32.5M41 32V39M37.5 35.5H44.5" stroke="#4C9DDB" strokeWidth="1.7" strokeLinecap="round" />}
          {tone === 'storm' && <path d="M28 28L22 36H28L25 43L36 32H30L34 28H28Z" fill="#EAAE51" />}
        </>
      )}
    </svg>
  );
}
