<script lang="ts">
  import type { BirthInput, School } from '@/types/chart';
  import { parseAnnualYear, parseBirthHourBranch, parseSolarDate, parseTimezoneOffset } from '@/lib/ziwei/calculation-input';
  import { normalizeDraft, type ProfileContext } from '../../../chart/workspace-memory';
  import Button from '../../../components/ui/Button.svelte';
  let { input = $bindable(), school = $bindable(), context = $bindable(), ready, generated, ongenerate }:
    { input: BirthInput; school: School; context: ProfileContext; ready: boolean; generated: boolean; ongenerate: () => void } = $props();
  let errors: Partial<Record<'solarDate' | 'birthHour' | 'timezone' | 'annualYear', string>> = $state({});
  const hours = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  const ranges = ['23–01','01–03','03–05','05–07','07–09','09–11','11–13','13–15','15–17','17–19','19–21','21–23'];
  function submit() {
    const draft = normalizeDraft(input);
    const found: typeof errors = {};
    try { parseSolarDate(draft.solarDate); } catch { found.solarDate = 'Ngày sinh không hợp lệ.'; }
    try { parseBirthHourBranch(draft.birthHour); } catch { found.birthHour = 'Giờ sinh không hợp lệ.'; }
    try { parseTimezoneOffset(draft.timezone); } catch { found.timezone = 'Múi giờ phải là số nguyên từ −12 đến 14.'; }
    try { parseAnnualYear(draft.annualYear); } catch { found.annualYear = 'Năm xem phải từ 1900 đến 2100.'; }
    errors = found;
    if (Object.keys(found).length === 0) ongenerate();
  }
  function reset() {
    input = { solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: String(new Date().getFullYear()), flowBase: 'dai-van' };
    school = 'nam-phai'; context = { name: '', occupation: '', relationship: '' }; errors = {};
  }
</script>
<form novalidate onsubmit={(event) => { event.preventDefault(); submit(); }}>
  {#if Object.keys(errors).length}<div class="profile-errors" role="alert"><strong>Vui lòng kiểm tra thông tin:</strong><ul>{#each Object.values(errors) as message}<li>{message}</li>{/each}</ul></div>{/if}
  <label>Ngày sinh <input disabled={!ready} type="date" bind:value={input.solarDate} aria-invalid={!!errors.solarDate} aria-describedby={errors.solarDate ? 'date-error' : undefined} required />{#if errors.solarDate}<span id="date-error">{errors.solarDate}</span>{/if}</label>
  <label>Giờ sinh <select disabled={!ready} bind:value={input.birthHour} aria-invalid={!!errors.birthHour} aria-describedby={errors.birthHour ? 'hour-error' : undefined}>{#each hours as hour, index}<option value={hour}>{hour} · {ranges[index]}</option>{/each}</select>{#if errors.birthHour}<span id="hour-error">{errors.birthHour}</span>{/if}</label>
  {#if input.birthHour === 'Tý'}<label>Ngày của giờ Tý <select disabled={!ready} value={input.ziDay ?? 'entered'} onchange={(event) => input.ziDay = event.currentTarget.value === 'next' ? 'next' : 'entered'} aria-describedby="zi-day-guidance"><option value="entered">Giữ ngày đã nhập</option><option value="next">Tính sang ngày sau</option></select></label>
  <small id="zi-day-guidance">Sinh 00:00–00:59 thì giữ ngày đã nhập. Sinh 23:00–23:59 thì các phái khác nhau: Vương Đình Chi (Trung Châu) đổi ngày lúc 0 giờ, nhiều nguồn Việt Nam đổi ngày lúc 23 giờ.</small>{/if}<label>Giới tính <select disabled={!ready} bind:value={input.gender}><option value="female">Nữ</option><option value="male">Nam</option></select></label>
  <label>Trường phái <select disabled={!ready} bind:value={school}><option value="nam-phai">Nam Phái</option><option value="trung-chau">Trung Châu</option></select></label>
  <div class="field-pair"><label>Múi giờ UTC <input disabled={!ready} type="number" min="-12" max="14" step="1" bind:value={input.timezone} aria-invalid={!!errors.timezone} aria-describedby={errors.timezone ? 'timezone-error' : undefined} required />{#if errors.timezone}<span id="timezone-error">{errors.timezone}</span>{/if}</label><label>Năm xem <input disabled={!ready} type="number" min="1900" max="2100" bind:value={input.annualYear} aria-invalid={!!errors.annualYear} aria-describedby={errors.annualYear ? 'year-error' : undefined} required />{#if errors.annualYear}<span id="year-error">{errors.annualYear}</span>{/if}</label></div>
  <details class="profile-advanced"><summary>Cài đặt nâng cao và ngữ cảnh</summary><label>Chế độ xem hạn <select disabled={!ready} bind:value={input.flowBase}><option value="luu-nien">Lưu Niên</option><option value="tieu-han">Tiểu Hạn</option><option value="dai-van">Lưu Niên Đại Vận</option></select></label><p>Ngữ cảnh tùy chọn không thay đổi phép lập lá số.</p><label>Tên <input disabled={!ready} type="text" bind:value={context.name} autocomplete="off" /></label><label>Tình trạng nghề nghiệp <input disabled={!ready} type="text" bind:value={context.occupation} autocomplete="off" /></label><label>Tình trạng quan hệ <input disabled={!ready} type="text" bind:value={context.relationship} autocomplete="off" /></label></details>
  <Button type="submit" disabled={!ready}>{generated ? 'Cập nhật lá số' : 'Lập lá số'}</Button>
  <button class="outline-button" type="button" disabled={!ready} onclick={reset}>Đặt lại hồ sơ</button>
</form>
