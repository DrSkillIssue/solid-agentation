import type { JSX } from "solid-js"

// Small X for marker delete
export const IconClose = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 16 16" fill="none">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  </svg>
)

// Plus icon
export const IconPlus = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  </svg>
)

// Checkmark icon
export const IconCheck = (props: { size?: number }) => (
  <svg width={props.size ?? 16} height={props.size ?? 16} viewBox="0 0 16 16" fill="none">
    <path
      d="M3 8l3.5 3.5L13 5"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)

// Checkbox checkmark (smaller, optimized for checkboxes)
export const IconCheckSmall = (props: { size?: number }) => (
  <svg width={props.size ?? 14} height={props.size ?? 14} viewBox="0 0 14 14" fill="none">
    <path
      d="M3.9375 7L6.125 9.1875L10.5 4.8125"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)

// List with sparkle icon
export const IconListSparkle = (props: { size?: number; width?: number; height?: number; style?: JSX.CSSProperties }) => (
  <svg width={props.width ?? props.size ?? 24} height={props.height ?? props.size ?? 24} viewBox="0 0 24 24" fill="none" style={props.style}>
    <g clip-path="url(#clip0_list_sparkle)">
      <path
        d="M11.5 12L5.5 12"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M18.5 6.75L5.5 6.75"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M9.25 17.25L5.5 17.25"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16 12.75L16.5179 13.9677C16.8078 14.6494 17.3506 15.1922 18.0323 15.4821L19.25 16L18.0323 16.5179C17.3506 16.8078 16.8078 17.3506 16.5179 18.0323L16 19.25L15.4821 18.0323C15.1922 17.3506 14.6494 16.8078 13.9677 16.5179L12.75 16L13.9677 15.4821C14.6494 15.1922 15.1922 14.6494 15.4821 13.9677L16 12.75Z"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_list_sparkle">
        <rect width="24" height="24" fill="white" />
      </clipPath>
    </defs>
  </svg>
)

// Help/Question mark icon for tooltips
export const IconHelp = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 20} height={props.height ?? props.size ?? 20} viewBox="0 0 20 20" fill="none">
    <path
      d="M10 16.0417C6.66328 16.0417 3.95834 13.3367 3.95834 10C3.95834 6.66328 6.66328 3.95833 10 3.95833C13.3367 3.95833 16.0417 6.66328 16.0417 10C16.0417 13.3367 13.3367 16.0417 10 16.0417Z"
      stroke="currentColor"
      stroke-opacity="0.2"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M8.24188 8.18736C8.38392 7.78357 8.66429 7.44309 9.03331 7.22621C9.40234 7.00933 9.83621 6.93005 10.2581 7.00241C10.68 7.07477 11.0626 7.29411 11.3383 7.62157C11.6139 7.94903 11.7648 8.36348 11.7642 8.79152C11.7642 9.99986 10 10.604 10 10.604V10.8333"
      stroke="currentColor"
      stroke-opacity="0.2"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M10 13.0208H10.006"
      stroke="currentColor"
      stroke-opacity="0.2"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)

// Animated checkmark with draw + bounce effect
export const IconCheckSmallAnimated = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 14} height={props.height ?? props.size ?? 14} viewBox="0 0 14 14" fill="none">
    <style>{`
      @keyframes checkDraw {
        0% { stroke-dashoffset: 12; }
        100% { stroke-dashoffset: 0; }
      }
      @keyframes checkBounce {
        0% { transform: scale(0.5); opacity: 0; }
        50% { transform: scale(1.12); opacity: 1; }
        75% { transform: scale(0.95); }
        100% { transform: scale(1); }
      }
      .check-path-animated {
        stroke-dasharray: 12;
        stroke-dashoffset: 0;
        transform-origin: center;
        animation: checkDraw 0.18s ease-out, checkBounce 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
    `}</style>
    <path
      class="check-path-animated"
      d="M3.9375 7L6.125 9.1875L10.5 4.8125"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)

// Copy icon (two overlapping rectangles)
export const IconCopyAlt = (props: { size?: number }) => (
  <svg width={props.size ?? 16} height={props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <path
      d="M4.75 11.25C4.75 10.4216 5.42157 9.75 6.25 9.75H12.75C13.5784 9.75 14.25 10.4216 14.25 11.25V17.75C14.25 18.5784 13.5784 19.25 12.75 19.25H6.25C5.42157 19.25 4.75 18.5784 4.75 17.75V11.25Z"
      stroke="currentColor"
      stroke-width="1.5"
    />
    <path
      d="M17.25 14.25H17.75C18.5784 14.25 19.25 13.5784 19.25 12.75V6.25C19.25 5.42157 18.5784 4.75 17.75 4.75H11.25C10.4216 4.75 9.75 5.42157 9.75 6.25V6.75"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  </svg>
)

// Animated copy/checkmark icon
const COPY_VISIBLE: JSX.CSSProperties = { opacity: 1, transform: "scale(1)", "transform-origin": "center" }
const COPY_HIDDEN: JSX.CSSProperties = { opacity: 0, transform: "scale(0.8)", "transform-origin": "center" }
const CHECK_VISIBLE: JSX.CSSProperties = { opacity: 1, transform: "scale(1)", "transform-origin": "center" }
const CHECK_HIDDEN: JSX.CSSProperties = { opacity: 0, transform: "scale(0.8)", "transform-origin": "center" }

export const IconCopyAnimated = (props: { size?: number; width?: number; height?: number; copied?: boolean }) => {
  return (
  <svg width={props.width ?? props.size ?? 24} height={props.height ?? props.size ?? 24} viewBox="0 0 24 24" fill="none">
    <style>{`
      .copy-icon, .check-icon {
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
    `}</style>
    {/* Copy icon */}
    <g
      class="copy-icon"
      style={props.copied ? COPY_HIDDEN : COPY_VISIBLE}
    >
      <path
        d="M4.75 11.25C4.75 10.4216 5.42157 9.75 6.25 9.75H12.75C13.5784 9.75 14.25 10.4216 14.25 11.25V17.75C14.25 18.5784 13.5784 19.25 12.75 19.25H6.25C5.42157 19.25 4.75 18.5784 4.75 17.75V11.25Z"
        stroke="currentColor"
        stroke-width="1.5"
      />
      <path
        d="M17.25 14.25H17.75C18.5784 14.25 19.25 13.5784 19.25 12.75V6.25C19.25 5.42157 18.5784 4.75 17.75 4.75H11.25C10.4216 4.75 9.75 5.42157 9.75 6.25V6.75"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </g>
    {/* Checkmark circle */}
    <g
      class="check-icon"
      style={props.copied ? CHECK_VISIBLE : CHECK_HIDDEN}
    >
      <path
        d="M12 20C7.58172 20 4 16.4182 4 12C4 7.58172 7.58172 4 12 4C16.4182 4 20 7.58172 20 12C20 16.4182 16.4182 20 12 20Z"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M15 10L11 14.25L9.25 12.25"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
  </svg>
  )
}

// Eye icon (original)
export const IconEye = (props: { size?: number }) => (
  <svg width={props.size ?? 16} height={props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <path
      d="M4.91516 12.7108C4.63794 12.2883 4.63705 11.7565 4.91242 11.3328C5.84146 9.9033 8.30909 6.74994 12 6.74994C15.6909 6.74994 18.1585 9.9033 19.0876 11.3328C19.3629 11.7565 19.3621 12.2883 19.0848 12.7108C18.1537 14.13 15.6873 17.2499 12 17.2499C8.31272 17.2499 5.8463 14.13 4.91516 12.7108Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M12 14.25C13.2426 14.25 14.25 13.2426 14.25 12C14.25 10.7574 13.2426 9.75 12 9.75C10.7574 9.75 9.75 10.7574 9.75 12C9.75 13.2426 10.7574 14.25 12 14.25Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)

// Animated eye icon that transitions between open/closed states
export const IconEyeAnimated = (props: { size?: number; width?: number; height?: number; isOpen?: boolean }) => (
  <svg width={props.width ?? props.size ?? 24} height={props.height ?? props.size ?? 24} viewBox="0 0 24 24" fill="none">
    <style>{`
      .eye-open, .eye-closed {
        transition: opacity 0.2s ease;
      }
    `}</style>
    {/* Open state */}
    <g class="eye-open" style={{ opacity: props.isOpen !== false ? 1 : 0 }}>
      <path
        d="M3.91752 12.7539C3.65127 12.2996 3.65037 11.7515 3.9149 11.2962C4.9042 9.59346 7.72688 5.49994 12 5.49994C16.2731 5.49994 19.0958 9.59346 20.0851 11.2962C20.3496 11.7515 20.3487 12.2996 20.0825 12.7539C19.0908 14.4459 16.2694 18.4999 12 18.4999C7.73064 18.4999 4.90918 14.4459 3.91752 12.7539Z"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M12 14.8261C13.5608 14.8261 14.8261 13.5608 14.8261 12C14.8261 10.4392 13.5608 9.17392 12 9.17392C10.4392 9.17392 9.17391 10.4392 9.17391 12C9.17391 13.5608 10.4392 14.8261 12 14.8261Z"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
    {/* Closed state */}
    <g class="eye-closed" style={{ opacity: props.isOpen !== false ? 0 : 1 }}>
      <path
        d="M18.6025 9.28503C18.9174 8.9701 19.4364 8.99481 19.7015 9.35271C20.1484 9.95606 20.4943 10.507 20.7342 10.9199C21.134 11.6086 21.1329 12.4454 20.7303 13.1328C20.2144 14.013 19.2151 15.5225 17.7723 16.8193C16.3293 18.1162 14.3852 19.2497 12.0008 19.25C11.4192 19.25 10.8638 19.1823 10.3355 19.0613C9.77966 18.934 9.63498 18.2525 10.0382 17.8493C10.2412 17.6463 10.5374 17.573 10.8188 17.6302C11.1993 17.7076 11.5935 17.75 12.0008 17.75C13.8848 17.7497 15.4867 16.8568 16.7693 15.7041C18.0522 14.5511 18.9606 13.1867 19.4363 12.375C19.5656 12.1543 19.5659 11.8943 19.4373 11.6729C19.2235 11.3049 18.921 10.8242 18.5364 10.3003C18.3085 9.98991 18.3302 9.5573 18.6025 9.28503ZM12.0008 4.75C12.5814 4.75006 13.1358 4.81803 13.6632 4.93953C14.2182 5.06741 14.362 5.74812 13.9593 6.15091C13.7558 6.35435 13.4589 6.42748 13.1771 6.36984C12.7983 6.29239 12.4061 6.25006 12.0008 6.25C10.1167 6.25 8.51415 7.15145 7.23028 8.31543C5.94678 9.47919 5.03918 10.8555 4.56426 11.6729C4.43551 11.8945 4.43582 12.1542 4.56524 12.375C4.77587 12.7343 5.07189 13.2012 5.44718 13.7105C5.67623 14.0213 5.65493 14.4552 5.38193 14.7282C5.0671 15.0431 4.54833 15.0189 4.28292 14.6614C3.84652 14.0736 3.50813 13.5369 3.27129 13.1328C2.86831 12.4451 2.86717 11.6088 3.26739 10.9199C3.78185 10.0345 4.77959 8.51239 6.22247 7.2041C7.66547 5.89584 9.61202 4.75 12.0008 4.75Z"
        fill="currentColor"
      />
      <path d="M5 19L19 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </g>
  </svg>
)

// Animated pause/play icon
export const IconPausePlayAnimated = (props: { size?: number; width?: number; height?: number; isPaused?: boolean }) => (
  <svg width={props.width ?? props.size ?? 24} height={props.height ?? props.size ?? 24} viewBox="0 0 24 24" fill="none">
    <style>{`
      .pause-bar, .play-triangle {
        transition: opacity 0.15s ease;
      }
    `}</style>
    {/* Pause bars */}
    <path
      class="pause-bar"
      d="M8 6L8 18"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      style={{ opacity: props.isPaused ? 0 : 1 }}
    />
    <path
      class="pause-bar"
      d="M16 18L16 6"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      style={{ opacity: props.isPaused ? 0 : 1 }}
    />
    {/* Play triangle */}
    <path
      class="play-triangle"
      d="M17.75 10.701C18.75 11.2783 18.75 12.7217 17.75 13.299L8.75 18.4952C7.75 19.0725 6.5 18.3509 6.5 17.1962L6.5 6.80384C6.5 5.64914 7.75 4.92746 8.75 5.50481L17.75 10.701Z"
      stroke="currentColor"
      stroke-width="1.5"
      style={{ opacity: props.isPaused ? 1 : 0 }}
    />
  </svg>
)

// Gear icon
export const IconGear = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <path
      d="M10.6504 5.81117C10.9939 4.39628 13.0061 4.39628 13.3496 5.81117C13.5715 6.72517 14.6187 7.15891 15.4219 6.66952C16.6652 5.91193 18.0881 7.33479 17.3305 8.57815C16.8411 9.38134 17.2748 10.4285 18.1888 10.6504C19.6037 10.9939 19.6037 13.0061 18.1888 13.3496C17.2748 13.5715 16.8411 14.6187 17.3305 15.4219C18.0881 16.6652 16.6652 18.0881 15.4219 17.3305C14.6187 16.8411 13.5715 17.2748 13.3496 18.1888C13.0061 19.6037 10.9939 19.6037 10.6504 18.1888C10.4285 17.2748 9.38135 16.8411 8.57815 17.3305C7.33479 18.0881 5.91193 16.6652 6.66952 15.4219C7.15891 14.6187 6.72517 13.5715 5.81117 13.3496C4.39628 13.0061 4.39628 10.9939 5.81117 10.6504C6.72517 10.4285 7.15891 9.38134 6.66952 8.57815C5.91193 7.33479 7.33479 5.91192 8.57815 6.66952C9.38135 7.15891 10.4285 6.72517 10.6504 5.81117Z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="1.5" />
  </svg>
)

// Trash can icon (filled)
export const IconTrashAlt = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <path
      d="M13.5 4C14.7426 4 15.75 5.00736 15.75 6.25V7H18.5C18.9142 7 19.25 7.33579 19.25 7.75C19.25 8.16421 18.9142 8.5 18.5 8.5H17.9678L17.6328 16.2217C17.61 16.7475 17.5912 17.1861 17.5469 17.543C17.5015 17.9087 17.4225 18.2506 17.2461 18.5723C16.9747 19.0671 16.5579 19.4671 16.0518 19.7168C15.7227 19.8791 15.3772 19.9422 15.0098 19.9717C14.6514 20.0004 14.2126 20 13.6865 20H10.3135C9.78735 20 9.34856 20.0004 8.99023 19.9717C8.62278 19.9422 8.27729 19.8791 7.94824 19.7168C7.44205 19.4671 7.02532 19.0671 6.75391 18.5723C6.57751 18.2506 6.49853 17.9087 6.45312 17.543C6.40883 17.1861 6.39005 16.7475 6.36719 16.2217L6.03223 8.5H5.5C5.08579 8.5 4.75 8.16421 4.75 7.75C4.75 7.33579 5.08579 7 5.5 7H8.25V6.25C8.25 5.00736 9.25736 4 10.5 4H13.5ZM7.86621 16.1562C7.89013 16.7063 7.90624 17.0751 7.94141 17.3584C7.97545 17.6326 8.02151 17.7644 8.06934 17.8516C8.19271 18.0763 8.38239 18.2577 8.6123 18.3711C8.70153 18.4151 8.83504 18.4545 9.11035 18.4766C9.39482 18.4994 9.76335 18.5 10.3135 18.5H13.6865C14.2367 18.5 14.6052 18.4994 14.8896 18.4766C15.165 18.4545 15.2985 18.4151 15.3877 18.3711C15.6176 18.2577 15.8073 18.0763 15.9307 17.8516C15.9785 17.7644 16.0245 17.6326 16.0586 17.3584C16.0938 17.0751 16.1099 16.7063 16.1338 16.1562L16.4668 8.5H7.5332L7.86621 16.1562ZM9.97656 10.75C10.3906 10.7371 10.7371 11.0626 10.75 11.4766L10.875 15.4766C10.8879 15.8906 10.5624 16.2371 10.1484 16.25C9.73443 16.2629 9.38794 15.9374 9.375 15.5234L9.25 11.5234C9.23706 11.1094 9.56255 10.7629 9.97656 10.75ZM14.0244 10.75C14.4384 10.7635 14.7635 11.1105 14.75 11.5244L14.6201 15.5244C14.6066 15.9384 14.2596 16.2634 13.8457 16.25C13.4317 16.2365 13.1067 15.8896 13.1201 15.4756L13.251 11.4756C13.2645 11.0617 13.6105 10.7366 14.0244 10.75ZM10.5 5.5C10.0858 5.5 9.75 5.83579 9.75 6.25V7H14.25V6.25C14.25 5.83579 13.9142 5.5 13.5 5.5H10.5Z"
      fill="currentColor"
    />
  </svg>
)

// X mark / close icon
export const IconXmark = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <g clip-path="url(#clip0_2_53)">
      <path
        d="M16.25 16.25L7.75 7.75"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M7.75 16.25L16.25 7.75"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_2_53">
        <rect width="24" height="24" fill="white" />
      </clipPath>
    </defs>
  </svg>
)

// X mark large
export const IconXmarkLarge = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 24} height={props.height ?? props.size ?? 24} viewBox="0 0 24 24" fill="none">
    <path
      d="M16.7198 6.21973C17.0127 5.92683 17.4874 5.92683 17.7803 6.21973C18.0732 6.51262 18.0732 6.9874 17.7803 7.28027L13.0606 12L17.7803 16.7197C18.0732 17.0126 18.0732 17.4874 17.7803 17.7803C17.4875 18.0731 17.0127 18.0731 16.7198 17.7803L12.0001 13.0605L7.28033 17.7803C6.98746 18.0731 6.51268 18.0731 6.21979 17.7803C5.92689 17.4874 5.92689 17.0126 6.21979 16.7197L10.9395 12L6.21979 7.28027C5.92689 6.98738 5.92689 6.51262 6.21979 6.21973C6.51268 5.92683 6.98744 5.92683 7.28033 6.21973L12.0001 10.9395L16.7198 6.21973Z"
      fill="currentColor"
    />
  </svg>
)

// Sun icon (light mode)
export const IconSun = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5" />
    <path d="M12 5V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M12 21V19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M16.95 7.05L18.36 5.64" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M5.64 18.36L7.05 16.95" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M19 12H21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M3 12H5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M16.95 16.95L18.36 18.36" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    <path d="M5.64 5.64L7.05 7.05" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  </svg>
)

// Moon icon (dark mode)
export const IconMoon = (props: { size?: number; width?: number; height?: number }) => (
  <svg width={props.width ?? props.size ?? 16} height={props.height ?? props.size ?? 16} viewBox="0 0 24 24" fill="none">
    <path
      d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
)
