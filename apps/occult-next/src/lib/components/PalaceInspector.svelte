<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartPhiFlow } from '@/types/chart';
  import { projectPalaceStars, starSourceLabel } from './palace-presentation';

  let { view, showPhi = true, onPhi }: { view: PalaceView; showPhi?: boolean; onPhi?: (flow: ChartPhiFlow) => void } = $props();
  let groups = $derived(projectPalaceStars(view.stars));
  const layerLabel: Record<string, string> = {
    major: 'Chính tinh', soft: 'Cát tinh', wealth: 'Tài tinh', helper: 'Phụ tinh',
    move: 'Thiên di', romance: 'Tình cảm', tough: 'Hung tinh', harm: 'Sát tinh', void: 'Không vong',
  };
</script>

<div class="inspector-content">
  <div class="eyebrow">CUNG ĐANG CHỌN · {String(view.palace.index + 1).padStart(2, '0')}</div>
  <h2>{view.palace.name}</h2>
  <p class="palace-sub">{view.palace.stem ?? '—'} {view.palace.branch} · <span class="cjk" lang="zh-Hant">{view.branchHan}</span>{view.palace.isMenh ? ' · MỆNH' : ''}{view.palace.isThan ? ' · THÂN' : ''}</p>
  <div class="inspector-divider"></div>
  <div class="detail-label">CHÍNH TINH</div>
  <div class="star-list">
    {#each groups.major as star (`${star.fact.name}|${star.fact.source ?? ''}`)}
      <div class="inspector-star"><strong class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}</strong><span>{star.brightness ?? 'Chưa có độ sáng'}{star.element ? ` · ${star.element}` : ''}<small>{starSourceLabel(star.fact) ?? 'Nguồn chưa ghi'}</small></span></div>
    {:else}<p class="muted">Vô Chính Diệu · Không có chính tinh tọa thủ</p>{/each}
  </div>
  <div class="detail-label">CÁT TINH · SAO HỖ TRỢ</div>
  <div class="star-list">
    {#each groups.benefic as star (`${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`)}
      <div class="inspector-star"><strong class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}</strong><span>{star.brightness ?? 'Độ sáng không có'}{star.element ? ` · ${star.element}` : ''}<small>{starSourceLabel(star.fact) ?? 'Nguồn chưa ghi'}{star.fact.targetStar ? ` · đích ${star.fact.targetStar}` : ''}{star.fact.layer ? ` · ${layerLabel[star.fact.layer] ?? star.fact.layer}` : ''}</small></span></div>
    {:else}<p class="muted">Không có sao trong nhóm này.</p>{/each}
  </div>
  <div class="detail-label">SAO CÒN LẠI</div>
  <div class="star-list">
    {#each groups.malefic as star (`${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`)}
      <div class="inspector-star"><strong class="star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''}>{star.fact.name}</strong><span>{star.brightness ?? 'Độ sáng không có'}{star.element ? ` · ${star.element}` : ''}<small>{starSourceLabel(star.fact) ?? 'Nguồn chưa ghi'}{star.fact.targetStar ? ` · đích ${star.fact.targetStar}` : ''}{star.fact.layer ? ` · ${layerLabel[star.fact.layer] ?? star.fact.layer}` : ''}</small></span></div>
    {:else}<p class="muted">Không có sao trong nhóm này.</p>{/each}
  </div>
  {#if view.voidMarkers.length}
    <div class="detail-label">TUẦN · TRIỆT</div>
    <div class="star-list">{#each view.voidMarkers as marker (`${marker.type}|${marker.branches.join('|')}`)}<div><strong>{marker.type}</strong><span>{marker.branches.join(' – ')}</span></div>{/each}</div>
  {/if}
  {#if view.palace.majorFortune}<div class="detail-label">ĐẠI VẬN</div><p>{view.palace.majorFortune.start}–{view.palace.majorFortune.end} tuổi{view.palace.majorPalaceName ? ` · ${view.palace.majorPalaceName}` : ''}</p>{/if}
  {#if view.palace.changSheng || view.palace.flowMonths?.length || view.palace.isSmallLimitPalace || view.palace.isTaiTuePalace || view.palace.isLuuNienDaiVan || view.palace.annualPalaceName}
    <div class="detail-label">LỚP THỜI GIAN</div>
    <p>{view.palace.changSheng ? `Tràng Sinh: ${view.palace.changSheng}` : ''}{view.palace.isSmallLimitPalace ? ' · Tiểu Hạn' : ''}{view.palace.isTaiTuePalace ? ' · Lưu Thái Tuế' : ''}{view.palace.isLuuNienDaiVan ? ' · Lưu niên đại vận' : ''}{view.palace.annualPalaceName ? ` · Lưu niên: ${view.palace.annualPalaceName}` : ''}{view.palace.flowMonths?.length ? ` · Vị trí tháng ${view.palace.flowMonths.map(item => item.month).join(', ')}` : ''}</p>
  {/if}
  {#if showPhi && view.phiFlows.length}
    <div class="detail-label">PHI HÓA</div>
    <div class="star-list">{#each view.phiFlows as flow (`${flow.mutagen}|${flow.starName}|${flow.target?.index ?? 'none'}`)}<button type="button" class="phi-choice" onclick={() => onPhi?.(flow)}><strong>{flow.mutagen} → {flow.starName}</strong><span>{flow.target?.name ?? 'Chưa có đích'}{flow.self ? ' · Tự hóa' : ''}</span></button>{/each}</div>
  {/if}
  <p class="inspector-note">Nhóm “sao còn lại” tuân theo phân loại hiển thị hiện có; không đồng nghĩa với kết luận riêng về tính chất sao.</p>
</div>
