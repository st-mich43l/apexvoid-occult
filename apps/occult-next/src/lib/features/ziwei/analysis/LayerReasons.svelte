<script lang="ts">
  import type { LayeredExplanation } from '@/lib/ziwei/analysis/modules/annual-axes/v0.15/explain';
  let { explanation, name }: { explanation: LayeredExplanation; name: string } = $props();
  const TITLE = { natal: 'Lá số gốc', decade: 'Đại Vận', year: 'Trong năm' } as const;
  const num = (value: number) => Math.abs(value).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signed = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${num(value)}`;
</script>

<section class="score-reasons" aria-label={`Vì sao ${name} ${num(explanation.score)}`}>
  <h3>Vì sao {name} {num(explanation.score)}</h3>
  <p>50 là mức trung bình của nhiều lá số. Ba lớp dưới đây cộng lại thành điểm.</p>
  <ol class="layer-reasons">
    {#each explanation.layers as { layer, points, places, support, pressure }}
      <li>
        <h4>{TITLE[layer]}</h4>
        <span class="reason-points">{signed(points)}</span>
        <div>
          {#each places as place}<p>{place}</p>{/each}
          {#if support.length}<p class="layer-factors">Nâng: {support.join('; ')}</p>{/if}
          {#if pressure.length}<p class="layer-factors">Hạ: {pressure.join('; ')}</p>{/if}
        </div>
      </li>
    {/each}
  </ol>
</section>
