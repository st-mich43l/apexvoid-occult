<script lang="ts">
  import { BRANCHES } from '@/lib/calendar/sexagenary';
  import { daysInUtcMonth } from '@/lib/bazi/form-datetime';
  import { DEFAULT_MANUAL_LONGITUDE } from '@/lib/bazi/provinces';
  import { defaultProfile, profileInstant, type BaziProfile } from './calculation';
  let { draft = $bindable(), ready, generated, ongenerate }: { draft: BaziProfile; ready: boolean; generated: boolean; ongenerate: () => void } = $props();
  let error = $state('');
  let notice = $state('');
  const ranges = ['23–01','01–03','03–05','05–07','07–09','09–11','11–13','13–15','15–17','17–19','19–21','21–23'];
  const han = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const maxYear = new Date().getUTCFullYear() + 1;
  let days = $derived(daysInUtcMonth(Number(draft.year), Number(draft.month)));
  function update(part: 'year' | 'month', value: number) {
    const next = { ...draft, [part]: value };
    const limit = daysInUtcMonth(next.year, next.month);
    notice = next.day > limit ? `Ngày đã được điều chỉnh xuống ${limit} để phù hợp tháng.` : '';
    next.day = Math.min(next.day, limit);
    draft = next;
  }
  function submit() { try { profileInstant(draft); error = ''; ongenerate(); } catch { error = 'Vui lòng kiểm tra ngày, giờ sinh và múi giờ.'; } }
</script>
<form class="bazi-profile" onsubmit={(event) => {event.preventDefault(); submit();}}>
  <h2>Hồ sơ sinh</h2><p>Dữ liệu chỉ được giữ trong bộ nhớ của trang.</p>
  {#if error}<p role="alert" class="error">{error}</p>{/if}
  <div class="bazi-date"><label>Ngày <select disabled={!ready} bind:value={draft.day}>{#each Array.from({length: days}, (_,i) => i+1) as day}<option value={day}>{day}</option>{/each}</select></label><label>Tháng <select disabled={!ready} value={draft.month} onchange={(event) => update('month', Number(event.currentTarget.value))}>{#each Array.from({length:12}, (_,i) => i+1) as month}<option value={month}>{month}</option>{/each}</select></label><label>Năm <select disabled={!ready} value={draft.year} onchange={(event) => update('year', Number(event.currentTarget.value))}>{#each Array.from({length:maxYear-1899}, (_,i) => maxYear-i) as year}<option value={year}>{year}</option>{/each}</select></label></div>
  {#if notice}<p role="status">{notice}</p>{/if}
  <label>Độ chính xác <select disabled={!ready} value={draft.exactTime === undefined ? 'period' : 'exact'} onchange={(event) => { draft.exactTime = event.currentTarget.value === 'exact' ? '' : undefined; }}><option value="period">Khoảng giờ theo địa chi</option><option value="exact">Biết giờ và phút</option></select></label>
  {#if draft.exactTime !== undefined}
    <label>Giờ và phút sinh <input type="time" required disabled={!ready} bind:value={draft.exactTime} /></label>
  {:else}
  <label>Giờ sinh <select disabled={!ready} bind:value={draft.birthHour}>{#each BRANCHES as hour, index}<option value={hour}>{hour} {han[index]} · {ranges[index]}</option>{/each}</select></label>
  {#if draft.birthHour === 'Tý'}<label>Ngày ghi trên hồ sơ <select disabled={!ready} value={draft.ziDate ?? 'early'} onchange={(event) => draft.ziDate = event.currentTarget.value === 'late' ? 'late' : 'early'}><option value="early">Ngày có 00:00 (23:00 thuộc ngày trước)</option><option value="late">Ngày có 23:00 (00:00 thuộc ngày sau)</option></select></label>{/if}
  {/if}
  <label>Giới tính <select disabled={!ready} bind:value={draft.gender}><option value="F">Nữ</option><option value="M">Nam</option></select></label>
  <label>Múi giờ <select disabled={!ready} bind:value={draft.timezone} aria-describedby="bazi-timezone-guidance"><option value={7}>UTC+7</option><option value={8}>UTC+8</option></select></label>
  <small id="bazi-timezone-guidance">Chọn múi giờ theo nơi và ngày sinh. Một số hồ sơ ở miền Nam Việt Nam dùng UTC+8.</small>
  <label>Độ lệch UTC khác (tùy chọn) <input disabled={!ready} type="text" bind:value={draft.explicitOffset} placeholder="+07:06:30" /></label>
  <label>Kinh độ nơi sinh (tùy chọn) <input disabled={!ready} type="number" min="-180" max="180" step="any" bind:value={draft.longitude} /></label>
  <p>Trụ giờ tính theo giờ dân sự. Kinh độ mặc định {DEFAULT_MANUAL_LONGITUDE}°E chỉ là tham chiếu, chưa chọn nơi sinh.</p>
  <button type="submit" disabled={!ready}>{generated ? 'Cập nhật lá số' : 'Lập lá số'}</button><button type="button" disabled={!ready} onclick={() => {draft = defaultProfile(); error = ''; notice = '';}}>Đặt lại hồ sơ</button>
</form>
