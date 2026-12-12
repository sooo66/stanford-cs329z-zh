<script setup>
// Project a sampled height field onto an isometric grid.
function point(x, y) {
  const hill = (a, b) => Math.exp(-((x-a)**2 + (y-b)**2)/12)
  const z = 66*hill(10,5) + 36*hill(5,11)
  return [374+6*(x-y), 120+3*(x+y)-z].map(n => n.toFixed(1)).join(',')
}
function line(i, across) {
  return Array.from({length:65}, (_, k) =>
    across ? point(i,k/4) : point(k/4,i)).join(' ')
}
</script>

<template>
  <svg viewBox="0 0 480 300" role="img" aria-label="智能体向环境发出行动，再根据环境返回的观察决定下一步行动">
    <defs>
      <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 5 5 0" stroke="currentColor"/>
      </pattern>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0 0 8 4 0 8Z" fill="var(--vp-c-brand-1)"/>
      </marker>
    </defs>
    <g fill="none" stroke="currentColor">
      <path d="M10 158 106 110 202 158 106 206Z M278 168 374 120 470 168 374 216Z" stroke-dasharray="3 4"/>
      <g v-for="i in [2,1,0]" :key="i" :transform="`translate(106 ${116+i*15})`">
        <path d="M-72 0 0 -36 72 0V8L0 44 -72 8Z" fill="var(--vp-c-bg)"/>
        <path d="M-72 0 0 36V44L-72 8Z" fill="url(#hatch)"/>
        <path d="M-72 0 0 36 72 0 0 -36Z" :fill="i ? 'none' : 'var(--vp-c-brand-3)'"/>
      </g>
      <g stroke="white" transform="matrix(1 .5 -1 .5 106 116)">
        <rect x="-18" y="-18" width="36" height="36"/>
        <path v-for="i in [-12,-4,4,12]" :key="i" :d="`M${i} -18v-10 M${i} 18v10 M-18 ${i}h-10 M18 ${i}h10`"/>
      </g>
      <g v-for="(_,i) in 17" :key="i" stroke-width=".85">
        <polyline :points="line(i,true)"/>
        <polyline :points="line(i,false)"/>
      </g>
      <g stroke="var(--vp-c-brand-1)" stroke-width="1.8" marker-end="url(#arrow)">
        <path d="M154 91 240 48 331 93"/>
        <path d="M320 194 240 234 160 194"/>
      </g>
    </g>
    <g fill="currentColor" text-anchor="middle" font-size="19">
      <text x="106" y="242">智能体</text>
      <text x="374" y="252">环境</text>
      <g fill="var(--vp-c-brand-1)" font-size="17">
        <text x="240" y="31">行动</text>
        <text x="240" y="267">观察</text>
      </g>
    </g>
  </svg>
</template>
