<script lang="ts">
  import LaBan from './LaBan.svelte';
  /** Giờ sinh đang chọn trong form; nêm trên la bàn xoay theo. Bát Tự viết Tị, Tử Vi viết Tỵ. */
  let { birthHour, ring }: { birthHour: string; ring: 'tu-vi' | 'bat-tu' } = $props();
  const names = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const hour = $derived(names.indexOf(birthHour === 'Tị' ? 'Tỵ' : birthHour));
  const start = $derived((hour * 2 + 23) % 24);
</script>

<div class="entry-art">
  <LaBan hour={hour < 0 ? null : hour} />
  {#if hour >= 0}<p>Giờ {names[hour]}, từ {start} đến {(start + 2) % 24} giờ{ring === 'tu-vi' ? '. Đổi giờ sinh, ô sáng đổi theo.' : '. Giờ sinh quyết định trụ thứ tư.'}</p>{/if}
</div>
