<script lang="ts">
  import type { ChartData, School } from '@/types/chart';
  let { chart, school }: { chart: ChartData; school: School } = $props();
</script>

<section class="chart-metadata" aria-label="Thông tin lá số">
  <header class="chart-metadata-heading"><span>APEXVOID OCCULT · LÁ SỐ TỬ VI</span><strong>Lá số Tử Vi</strong><small>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</small></header>
  <dl>
    <div><dt>Dương lịch</dt><dd>{chart.solar.day}/{chart.solar.month}/{chart.solar.year} · giờ {chart.birthHourBranch}</dd></div>
    <div><dt>Âm lịch</dt><dd>{chart.lunar.day}/{chart.lunar.month}/{chart.lunar.year}{chart.lunar.leap ? ' (nhuận)' : ''}</dd></div>
    <div><dt>Năm sinh</dt><dd>{chart.yearStem} {chart.yearBranch}</dd></div>
    <div><dt>Tháng sinh</dt><dd>{chart.birthMonthStem} {chart.birthMonthBranch}</dd></div>
    <div><dt>Ngày sinh</dt><dd>{chart.birthDayStem} {chart.birthDayBranch}</dd></div>
    <div><dt>Giờ sinh</dt><dd>{chart.birthHourStem} {chart.birthHourBranch}</dd></div>
    <div><dt>Mệnh · Cục</dt><dd>{chart.menhElement} · {chart.cuc.name}</dd></div>
    <div><dt>Quan hệ</dt><dd>{chart.cucMenhRelation.label}</dd></div>
    <div><dt>Âm Dương · chiều</dt><dd>{chart.yearPolarity} · {chart.direction}</dd></div>
    <div class="metadata-current"><dt>Năm xem · tuổi</dt><dd>{chart.annualYear} · {chart.nominalAge} tuổi</dd></div>
  </dl>
</section>
