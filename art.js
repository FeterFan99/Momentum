const paths={
 home:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
 chart:'M4 20v-6m5 6V9m6 11V5m5 15V11',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 gym:'M6 3v18m-3-14v10M18 3v18m3-14v10M6 12h12',
 head:'M12 19C5 15 6 8 12 3c6 5 7 12 0 16ZM7 12 2 9q0 11 10 11T22 9l-5 3',
 steps:'M6 15c-5-1-2-12 2-11 3 1 2 8 1 11Zm-1 3h4q-1 6-4 1ZM15 10c-1-6 0-9 3-8 3 1 5 9 1 10l-4 1ZM16 16l4-1q1 5-2 5z',
 check:'m4 12 5 5L20 6', plus:'M12 5v14M5 12h14', close:'M6 6l12 12M18 6 6 18',
 left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',edit:'m4 16 12-12 4 4L8 20l-5 1ZM14 6l4 4',
 swap:'M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 calendar:'M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4m-8 8h2m4 0h2',
 fire:'M12 22C3 22 1 12 8 7q-1 4 2 4 4-4 2-9c11 7 11 19 0 20ZM10 21q-2-4 3-8 4 6-1 9',
 info:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.5',
 down:'m5 11 7 7 7-7M12 3v15M4 21h16',
 copy:'M9 8h11v13H9ZM5 16H3V3h12v2',
 bell:'M4 18h16l-2-4v-4a6 6 0 0 0-12 0v4ZM10 21h4M12 4V2',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 flag:'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0'
};
export const icon=(name,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export const landscape=`<svg aria-hidden="true" class="land" viewBox="0 0 295 174" fill="none">
 <circle cx="213" cy="68" r="57" stroke="#b9ed9a" opacity=".16"/><circle cx="213" cy="68" r="46" stroke="#b9ed9a" opacity=".23"/>
 <circle cx="213" cy="68" r="35" fill="#efffa7"/>
 <path fill="#43836c" d="M0 174 83 106l15 6 47-44 48 38 39-24 63 37v55Z"/>
 <path fill="#76b78b" d="M28 174 129 113l19 6 62-60 53 49 32-14v80Z"/>
 <path fill="#b6e79b" d="m210 59-18 48-35 18-63 49H44l89-63 15 8Z"/>
 <path fill="#296550" d="m55 174 64-39 21 7 38-16 16 3 38-23 23 6 40-18v80Z"/>
 <path fill="#163f36" d="M36 174q80-40 146-19l113-33v52Z"/>
 <path fill="#e4f99b" d="M115 174q23-18 62-26t21-15q-28-10 2-24l2-1q-22 16 4 22 33 10-19 24-34 8-42 20Z"/>
 <path stroke="#143e35" stroke-width="2" d="M210 60V32"/><path fill="#ff704b" d="M211 32h22l-6 6 6 6h-22Z"/>
 <path stroke="#e4f6ce" stroke-width="1.6" stroke-linecap="round" d="m107 49 5 2 5-4m15-14 4 1 4-3m-48 39 4 2 5-4"/>
</svg>`;
