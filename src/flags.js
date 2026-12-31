// Vector flags stay sharp on high-density screens, including in the offline export.
const cross='M-2-5Q0-4.3 2-5L1.35-1.35 5-2Q4.3 0 5 2L1.35 1.35 2 5Q0 4.3-2 5L-1.35 1.35-5 2Q-4.3 0-5-2L-1.35-1.35Z';
const flags={
 ka:`<g fill="#e21725"><path d="M26 0h8v40h-8zM0 16h60v8H0z"/>${[[13,8],[47,8],[13,32],[47,32]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="${cross}"/>`).join('')}</g>`,
 en:'<g transform="scale(1.0 1.3333)"><path fill="#012169" d="M0 0h60v30H0z"/><path stroke="#fff" stroke-width="6" d="m0 0 60 30m0-30L0 30"/><path fill="#c8102e" d="M0 0h4.47L30 12.76V15zM60 0v2.24L34.47 15H30zM60 30h-4.47L30 17.24V15zM0 30v-2.24L25.53 15H30z"/><path stroke="white" stroke-width="10" d="M30 0v30M0 15h60"/><path stroke="#c8102e" stroke-width="6" d="M30 0v30M0 15h60"/></g>',
 ru:'<path fill="#0039a6" d="M0 13.333h60V27H0z"/><path fill="#d52b1e" d="M0 26.667h60V40H0z"/>',
 it:'<path fill="#009246" d="M0 0h20v40H0z"/><path fill="#ce2b37" d="M40 0h20v40H40z"/>'
};
export const flagImages=Object.fromEntries(Object.entries(flags).map(([code,art])=>[code,
 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="white"/>${art}</svg>`)
]));
