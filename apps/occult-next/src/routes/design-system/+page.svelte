<script lang="ts">
 import { Dialog, Tabs } from 'bits-ui';
 import { onMount } from 'svelte';
 let ready = $state(false);
 onMount(() => { ready = true; });
 import Button from '../../lib/components/ui/Button.svelte';
 let name = $state('');
 let open = $state(false);
 const elements = [{name:'Mộc',token:'--element-moc'}, {name:'Hỏa',token:'--element-hoa'}, {name:'Thổ',token:'--element-tho'}, {name:'Kim',token:'--element-kim'}, {name:'Thủy',token:'--element-thuy'}, {name:'Hóa Lộc',token:'--mutagen-loc'}, {name:'Hóa Quyền',token:'--mutagen-quyen'}, {name:'Hóa Khoa',token:'--mutagen-khoa'}, {name:'Hóa Kỵ',token:'--mutagen-ky'}];
</script>
<svelte:head><title>Design System · ApexVoid</title><meta name="robots" content="noindex,nofollow" /></svelte:head>
<main id="main" class="wrap design-showcase">
 <p class="eyebrow">NỘI BỘ / CELESTIAL ATELIER</p><h1>Design system</h1><p>Thử nghiệm các thành phần và biểu tượng trong giao diện hiện tại.</p>
 <section><h2>Kiểu chữ</h2><h3 class="showcase-display">Thiên · Địa · Nhân <span class="cjk">天地人</span></h3><p>Nội dung tiếng Việt: Trường phái, Ngũ Hành, Tử Vi, mười hai cung. <span class="numeric">0123456789</span></p></section>
 <section><h2>Màu ngữ nghĩa</h2><p>Các nhãn giữ nguyên ý nghĩa trong cả hai chế độ. Màu không phải là tín hiệu duy nhất.</p><div class="swatches">{#each elements as item}<div class="swatch"><span class="swatch-sample" style={`--swatch:var(${item.token})`}></span><strong>{item.name}</strong><code>{item.token}</code></div>{/each}</div></section>
 <section><h2>Hành động &amp; biểu mẫu</h2><div class="showcase-actions"><Button>Mặc định</Button><Button variant="outline">Viền</Button><Button disabled>Không khả dụng</Button><Button variant="outline" size="icon" aria-label="Thêm">＋</Button></div><label class="showcase-label">Tên mẫu<input bind:value={name} placeholder="Dữ liệu thử nghiệm" /></label><p>Xin chào {name || 'bạn'}.</p></section>
 <section><h2>Điều hướng</h2><Tabs.Root value="one"><Tabs.List aria-label="Ví dụ tab" class="showcase-tabs"><Tabs.Trigger value="one">Tổng quan</Tabs.Trigger><Tabs.Trigger value="two">Chi tiết</Tabs.Trigger></Tabs.List><Tabs.Content value="one"><p>Thông tin tổng quan.</p></Tabs.Content><Tabs.Content value="two"><p>Thông tin chi tiết.</p></Tabs.Content></Tabs.Root></section>
 <section><h2>Đối thoại</h2><Dialog.Root bind:open><Dialog.Trigger disabled={!ready} class="button secondary">Mở đối thoại</Dialog.Trigger><Dialog.Portal><Dialog.Overlay class="dialog-overlay"/><Dialog.Content class="dialog-content" onkeydown={(event) => { if (event.key === 'Tab') { event.preventDefault(); event.currentTarget.querySelector<HTMLButtonElement>('button')?.focus(); } }}><Dialog.Title>Ví dụ đối thoại</Dialog.Title><Dialog.Description>Nhấn Escape hoặc đóng để quay lại.</Dialog.Description><Dialog.Close class="outline-button">Đóng</Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root></section>
</main>
<style>
 .design-showcase{padding-top:3rem;padding-bottom:5rem;max-width:1100px}.design-showcase h1{font:500 2.5rem 'Plus Jakarta Sans Variable',serif}.design-showcase section{border-top:1px solid var(--border);padding:2rem 0}.design-showcase h2{font:500 1.5rem 'Plus Jakarta Sans Variable',serif}.showcase-display{font:400 2rem 'Plus Jakarta Sans Variable',serif}.swatches{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem}.swatch{display:grid;gap:.5rem;padding:1rem;border:1px solid var(--border);background:var(--surface)}.swatch-sample{height:2rem;background:var(--swatch)}.swatch code{font-size:.7rem;overflow-wrap:anywhere}.showcase-actions{display:flex;flex-wrap:wrap;gap:.75rem}.showcase-label{display:grid;gap:.5rem;margin-top:1rem;max-width:20rem}.showcase-label input{min-height:44px;border:1px solid var(--border);background:var(--surface);padding:.5rem}:global(.showcase-tabs){display:flex;gap:.5rem}:global(.showcase-tabs button){padding:.7rem;border:1px solid var(--border);background:var(--surface);color:var(--text)}
</style>
