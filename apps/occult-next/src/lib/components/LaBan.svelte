<script lang="ts">
  export type Ring = 'tu-vi' | 'bat-tu' | 'kinh-dich';
  // Nam ở trên, theo chiều kim đồng hồ. hour: 0 = Tý … 11 = Hợi, null trước khi trang chạy ở client.
  let { ring = null, hour = null }: { ring?: Ring | null; hour?: number | null } = $props();
  const opacity = (name: Ring) => (!ring || ring === name ? 1 : 0.28);
</script>
<svg viewBox="0 0 640 640" role="img" aria-label="La bàn ba vòng: mười hai địa chi, mười thiên can và tám quẻ, phương Nam ở trên" style="display: block; width: 100%; height: auto">
<circle cx="320" cy="320" r="314" fill="var(--surface)"/>
<path d="M320.0 22.0L320.0 6.0M351.1 23.6L352.4 11.7M382.0 28.5L384.5 16.8M412.1 36.6L415.8 25.2M441.2 47.8L446.1 36.8M469.0 61.9L477.0 48.1M495.2 78.9L502.2 69.2M519.4 98.5L527.4 89.6M541.5 120.6L550.4 112.6M561.1 144.8L570.8 137.8M578.1 171.0L591.9 163.0M592.2 198.8L603.2 193.9M603.4 227.9L614.8 224.2M611.5 258.0L623.2 255.5M616.4 288.9L628.3 287.6M618.0 320.0L634.0 320.0M616.4 351.1L628.3 352.4M611.5 382.0L623.2 384.5M603.4 412.1L614.8 415.8M592.2 441.2L603.2 446.1M578.1 469.0L591.9 477.0M561.1 495.2L570.8 502.2M541.5 519.4L550.4 527.4M519.4 541.5L527.4 550.4M495.2 561.1L502.2 570.8M469.0 578.1L477.0 591.9M441.2 592.2L446.1 603.2M412.1 603.4L415.8 614.8M382.0 611.5L384.5 623.2M351.1 616.4L352.4 628.3M320.0 618.0L320.0 634.0M288.9 616.4L287.6 628.3M258.0 611.5L255.5 623.2M227.9 603.4L224.2 614.8M198.8 592.2L193.9 603.2M171.0 578.1L163.0 591.9M144.8 561.1L137.8 570.8M120.6 541.5L112.6 550.4M98.5 519.4L89.6 527.4M78.9 495.2L69.2 502.2M61.9 469.0L48.1 477.0M47.8 441.2L36.8 446.1M36.6 412.1L25.2 415.8M28.5 382.0L16.8 384.5M23.6 351.1L11.7 352.4M22.0 320.0L6.0 320.0M23.6 288.9L11.7 287.6M28.5 258.0L16.8 255.5M36.6 227.9L25.2 224.2M47.8 198.8L36.8 193.9M61.9 171.0L48.1 163.0M78.9 144.8L69.2 137.8M98.5 120.6L89.6 112.6M120.6 98.5L112.6 89.6M144.8 78.9L137.8 69.2M171.0 61.9L163.0 48.1M198.8 47.8L193.9 36.8M227.9 36.6L224.2 25.2M258.0 28.5L255.5 16.8M288.9 23.6L287.6 11.7" stroke="var(--muted)" stroke-width="1.5"/>
<g class="ring" opacity={opacity('tu-vi')}>
<circle cx="320" cy="320" r="292" fill="var(--elevated)"/>
{#if hour !== null}<path d="M244.4 37.9A292 292 0 0 1 395.6 37.9L376.9 107.5A220 220 0 0 0 263.1 107.5Z" fill="var(--highlight-surface)" transform={`rotate(${hour * 30 + 180} 320 320)`}/>{/if}
<path d="M376.9 107.5L395.6 37.9M475.6 164.4L526.5 113.5M532.5 263.1L602.1 244.4M532.5 376.9L602.1 395.6M475.6 475.6L526.5 526.5M376.9 532.5L395.6 602.1M263.1 532.5L244.4 602.1M164.4 475.6L113.5 526.5M107.5 376.9L37.9 395.6M107.5 263.1L37.9 244.4M164.4 164.4L113.5 113.5M263.1 107.5L244.4 37.9" stroke="var(--bg)" stroke-width="2"/>
<text x="320.0" y="70.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">午</text>
<text x="320.0" y="90.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Ngọ</text>
<text x="448.0" y="104.3" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">未</text>
<text x="448.0" y="124.3" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Mùi</text>
<text x="541.7" y="198.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">申</text>
<text x="541.7" y="218.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Thân</text>
<text x="576.0" y="326.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">酉</text>
<text x="576.0" y="346.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Dậu</text>
<text x="541.7" y="454.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">戌</text>
<text x="541.7" y="474.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Tuất</text>
<text x="448.0" y="547.7" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">亥</text>
<text x="448.0" y="567.7" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Hợi</text>
<text x="320.0" y="582.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">子</text>
<text x="320.0" y="602.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Tý</text>
<text x="192.0" y="547.7" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">丑</text>
<text x="192.0" y="567.7" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Sửu</text>
<text x="98.3" y="454.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">寅</text>
<text x="98.3" y="474.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Dần</text>
<text x="64.0" y="326.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">卯</text>
<text x="64.0" y="346.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Mão</text>
<text x="98.3" y="198.0" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">辰</text>
<text x="98.3" y="218.0" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Thìn</text>
<text x="192.0" y="104.3" font-size="36" text-anchor="middle" fill="var(--text)" font-weight="500" class="bazi-han">巳</text>
<text x="192.0" y="124.3" font-size="15" text-anchor="middle" fill="var(--text)" font-weight="500">Tỵ</text>
</g>
<circle cx="320" cy="320" r="220" fill="var(--bg)"/>
<g class="ring" opacity={opacity('bat-tu')}>
<circle cx="320" cy="320" r="217" fill="var(--surface)"/>
<text x="368.1" y="142.3" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">丁</text>
<text x="368.1" y="160.3" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Đinh</text>
<text x="499.7" y="273.9" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">庚</text>
<text x="499.7" y="291.9" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Canh</text>
<text x="499.7" y="370.1" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">辛</text>
<text x="499.7" y="388.1" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Tân</text>
<text x="368.1" y="501.7" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">壬</text>
<text x="368.1" y="519.7" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Nhâm</text>
<text x="271.9" y="501.7" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">癸</text>
<text x="271.9" y="519.7" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Quý</text>
<text x="140.3" y="370.1" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">甲</text>
<text x="140.3" y="388.1" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Giáp</text>
<text x="140.3" y="273.9" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">乙</text>
<text x="140.3" y="291.9" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Ất</text>
<text x="271.9" y="142.3" font-size="27" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">丙</text>
<text x="271.9" y="160.3" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Bính</text>
<text x="296.0" y="322.0" font-size="32" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">戊</text>
<text x="296.0" y="342.0" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Mậu</text>
<text x="344.0" y="322.0" font-size="32" text-anchor="middle" fill="var(--gold)" font-weight="500" class="bazi-han">己</text>
<text x="344.0" y="342.0" font-size="14" text-anchor="middle" fill="var(--muted)" font-weight="500">Kỷ</text>
</g>
<g class="ring" opacity={opacity('kinh-dich')}>
<path fill-rule="evenodd" d="M320 166a154 154 0 1 0 .01 0ZM320 242a78 78 0 1 1 -.01 0Z" fill="var(--elevated)"/>
<path d="M294 217h52v9h-52ZM294 198h21v9h-21ZM325 198h21v9h-21ZM294 179h52v9h-52Z" fill="var(--text)" transform="rotate(0 320 320)"/>
<path d="M294 217h21v9h-21ZM325 217h21v9h-21ZM294 198h21v9h-21ZM325 198h21v9h-21ZM294 179h21v9h-21ZM325 179h21v9h-21Z" fill="var(--text)" transform="rotate(45 320 320)"/>
<path d="M294 217h52v9h-52ZM294 198h52v9h-52ZM294 179h21v9h-21ZM325 179h21v9h-21Z" fill="var(--text)" transform="rotate(90 320 320)"/>
<path d="M294 217h52v9h-52ZM294 198h52v9h-52ZM294 179h52v9h-52Z" fill="var(--text)" transform="rotate(135 320 320)"/>
<path d="M294 217h21v9h-21ZM325 217h21v9h-21ZM294 198h52v9h-52ZM294 179h21v9h-21ZM325 179h21v9h-21Z" fill="var(--text)" transform="rotate(180 320 320)"/>
<path d="M294 217h21v9h-21ZM325 217h21v9h-21ZM294 198h21v9h-21ZM325 198h21v9h-21ZM294 179h52v9h-52Z" fill="var(--text)" transform="rotate(225 320 320)"/>
<path d="M294 217h52v9h-52ZM294 198h21v9h-21ZM325 198h21v9h-21ZM294 179h21v9h-21ZM325 179h21v9h-21Z" fill="var(--text)" transform="rotate(270 320 320)"/>
<path d="M294 217h21v9h-21ZM325 217h21v9h-21ZM294 198h52v9h-52ZM294 179h52v9h-52Z" fill="var(--text)" transform="rotate(315 320 320)"/>
</g></svg>

<style>
  .ring { transition: opacity .25s; }
  @media (prefers-reduced-motion: reduce) { .ring { transition: none; } }
</style>
