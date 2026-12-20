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
  <label>Giờ sinh <select disabled={!ready} bind:value={draft.birthHour}>{#each BRANCHES as hour, index}<option value={hour}>{hour} {han[index]} · {ranges[index]}</option>{/each}</select></label>
  <label>Giới tính <select disabled={!ready} bind:value={draft.gender}><option value="F">Nữ</option><option value="M">Nam</option></select></label>
  <label>Múi giờ <select disabled={!ready} bind:value={draft.timezone} aria-describedby="bazi-timezone-guidance"><option value={7}>UTC+7</option><option value={8}>UTC+8</option></select></label>
  <small id="bazi-timezone-guidance">Nếu sinh ở miền Nam Việt Nam trong giai đoạn 1959–1975, chọn UTC+8.</small>
  <p>Giờ dân dụng theo chi được dùng để an trụ. Kinh độ mặc định {DEFAULT_MANUAL_LONGITUDE}°E chỉ là tham chiếu, chưa chọn nơi sinh.</p>
  <button type="submit" disabled={!ready}>{generated ? 'Cập nhật lá số' : 'Lập lá số'}</button><button type="button" disabled={!ready} onclick={() => {draft = defaultProfile(); error = ''; notice = '';}}>Đặt lại hồ sơ</button>
</form>
