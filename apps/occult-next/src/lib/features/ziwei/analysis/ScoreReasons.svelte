<script lang="ts">
  import type { ScoreExplanation, ScoreReason } from '@/lib/ziwei/analysis/modules/annual-axes/explain';
  let { explanation, name }: { explanation: ScoreExplanation; name: string } = $props();
  const LIMIT = 5;
  const LAYER = { natal: 'Lá số gốc', decade: 'Đại Vận', annual: 'Lưu niên', resonance: 'Tương tác', other: '' } as const;
  const num = (value: number) => Math.abs(value).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const total = (items: ScoreReason[]) => items.reduce((sum, item) => sum + (item.points ?? 0), 0);
  const where = (reason: ScoreReason) => reason.palace?.startsWith('lưu niên')
    ? `Cung ${reason.palace}`
    : [LAYER[reason.layer], reason.palace && `cung ${reason.palace}`].filter(Boolean).join(', ');
  let sides = $derived((['support', 'pressure'] as const).map(side => {
    const items = explanation.reasons.filter(reason => reason.direction === side);
    return { side, title: side === 'support' ? 'Nâng điểm' : 'Hạ điểm', items: items.slice(0, LIMIT), rest: items.slice(LIMIT), sum: total(items) };
  }));
</script>

<section class="score-reasons" aria-label={`Vì sao ${name} ${num(explanation.score)}`}>
  <h3>Vì sao {name} {num(explanation.score)}</h3>
  {#if explanation.additive}
    <p>Bắt đầu từ 50{#if sides[0]!.sum}, cộng {num(sides[0]!.sum)}{/if}{#if sides[1]!.sum}, trừ {num(sides[1]!.sum)}{/if}{#if !explanation.reasons.length}, không có sao nào làm lệch{/if}.</p>
  {:else}<p>Những yếu tố mạnh nhất, xếp theo mức ảnh hưởng. Công thức Trung Châu không cộng dồn nên không quy ra điểm từng sao.</p>{/if}
  {#if explanation.silentDecade}<p>Đại Vận đang đi không có yếu tố nào tính cho {name}.</p>{/if}
  {#if explanation.reasons.length}
    <div class="reason-sides">
      {#each sides as { side, title, items, rest }}
        <div>
          <h4>{title}</h4>
          {#if items.length}<ul>
            {#each items as reason}
              <li>
                <span class="reason-name">{reason.label}</span>
                {#if reason.points !== null}<span class="reason-points">{side === 'support' ? '+' : '−'}{num(reason.points)}</span>{/if}
                <span class="reason-where">{where(reason)}</span>
                <i class={side} aria-hidden="true" style={`width: ${Math.max(2, reason.strength * 100)}%`}></i>
              </li>
            {/each}
            {#if rest.length}<li><span class="reason-where">Còn {rest.length} yếu tố nhỏ hơn{explanation.additive ? `, tổng ${side === 'support' ? '+' : '−'}${num(total(rest))}` : ''}</span></li>{/if}
          </ul>{:else}<p>Không có.</p>{/if}
        </div>
      {/each}
    </div>
  {/if}
</section>
