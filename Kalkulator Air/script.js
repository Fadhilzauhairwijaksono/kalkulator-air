/**
 * AQUA DOA - script.js
 * Monitoring Penggunaan Air Fasilitas Sekolah
 * ============================================
 * Fitur:
 * 1. Array of Objects (fasilitasAir)
 * 2. CRUD: Tambah, Edit, Hapus data
 * 3. Kalkulasi Volume Harian & Bulanan
 * 4. Persamaan Linear V(x) = a * x + Grafik
 * 5. Simulasi Penghematan (Slider)
 * 6. Deteksi Fasilitas Paling Boros
 * 7. LocalStorage untuk penyimpanan data
 */

// ============================================
// ARRAY OF OBJECTS - Penyimpanan utama data
// ============================================
let fasilitasAir = [];

// Counter ID otomatis (unik untuk setiap entri)
let nextId = 1;

// ============================================
// INISIALISASI APLIKASI
// ============================================

/**
 * Fungsi yang dipanggil saat halaman pertama kali dibuka.
 * Memuat data dari LocalStorage dan merender semua tampilan.
 */
function init() {
  // Muat data dari LocalStorage jika ada
  muatDariLocalStorage();

  // Tampilkan tanggal sekarang di topbar
  tampilkanTanggal();

  // Render semua tampilan berdasarkan data
  renderSemua();
}

// ============================================
// LOCAL STORAGE - Simpan & Muat Data
// ============================================

/**
 * Menyimpan array fasilitasAir ke LocalStorage sebagai JSON.
 */
function simpanKeLocalStorage() {
  localStorage.setItem('fasilitasAir', JSON.stringify(fasilitasAir));
  localStorage.setItem('nextId', nextId.toString());
}

/**
 * Memuat data dari LocalStorage dan memasukkannya ke array fasilitasAir.
 */
function muatDariLocalStorage() {
  const dataTersimpan = localStorage.getItem('fasilitasAir');
  const idTersimpan   = localStorage.getItem('nextId');

  if (dataTersimpan) {
    fasilitasAir = JSON.parse(dataTersimpan);
  }

  if (idTersimpan) {
    nextId = parseInt(idTersimpan);
  }
}

// ============================================
// FUNGSI UTILITAS
// ============================================

/**
 * Memformat angka dengan pemisah ribuan.
 * @param {number} angka - Angka yang akan diformat
 * @returns {string} Angka terformat, contoh: 1.000,50
 */
function formatAngka(angka) {
  return angka.toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

/**
 * Menampilkan tanggal dan jam saat ini di topbar.
 */
function tampilkanTanggal() {
  const el = document.getElementById('currentDate');
  const sekarang = new Date();
  const opsi = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  el.textContent = sekarang.toLocaleDateString('id-ID', opsi);
}

/**
 * Menampilkan notifikasi toast di pojok kanan bawah.
 * @param {string} pesan   - Teks yang ditampilkan
 * @param {string} tipe    - 'success' | 'danger' | 'warning'
 */
function tampilkanToast(pesan, tipe = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = pesan;
  toast.className   = `toast ${tipe} show`;

  // Sembunyikan toast setelah 3 detik
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

/**
 * Menentukan class CSS untuk badge kategori.
 * @param {string} kategori
 * @returns {string} Nama class CSS
 */
function kelasKategori(kategori) {
  if (kategori === 'Tempat Wudhu') return 'wudhu';
  if (kategori === 'Toilet')       return 'toilet';
  if (kategori === 'Taman')        return 'taman';
  return '';
}

// ============================================
// KALKULASI VOLUME
// ============================================

/**
 * Menghitung volume harian satu fasilitas.
 * Rumus: Debit × Durasi × Frekuensi × Jumlah Pengguna
 * @param {object} fasilitas - Objek fasilitas dari array fasilitasAir
 * @returns {number} Volume harian dalam liter
 */
function hitungVolumeHarian(fasilitas) {
  return (
    fasilitas.debitLiterPerMenit *
    fasilitas.durasiMenit *
    fasilitas.frekuensiHarian *
    fasilitas.jumlahPengguna
  );
}

/**
 * Menghitung total volume harian dari seluruh fasilitas.
 * @returns {number} Total volume harian semua fasilitas
 */
function hitungTotalHarian() {
  // Gunakan reduce() untuk menjumlahkan semua volume harian
  return fasilitasAir.reduce((total, fasilitas) => {
    return total + hitungVolumeHarian(fasilitas);
  }, 0);
}

// ============================================
// RENDER UTAMA - Update semua tampilan
// ============================================

/**
 * Merender ulang semua komponen UI sekaligus.
 * Dipanggil setiap kali data berubah (tambah/edit/hapus).
 */
function renderSemua() {
  renderTabel();
  updateKalkulasi();
  updatePersamaanLinear();
  hitungPenghematan();
  updateFasilitasBoros();
  updateJumlahFasilitas();
}

// ============================================
// TABEL DATA FASILITAS
// ============================================

/**
 * Merender tabel data fasilitas dari array fasilitasAir.
 */
function renderTabel() {
  const tbody     = document.getElementById('tbodyFasilitas');
  const emptyMsg  = document.getElementById('tableEmpty');
  const table     = document.getElementById('tabelFasilitas');

  // Kosongkan tabel dulu sebelum mengisi ulang
  tbody.innerHTML = '';

  if (fasilitasAir.length === 0) {
    // Jika tidak ada data, tampilkan pesan kosong
    table.style.display = 'none';
    emptyMsg.style.display = 'flex';
    return;
  }

  // Ada data: tampilkan tabel, sembunyikan pesan kosong
  table.style.display = 'table';
  emptyMsg.style.display = 'none';

  // Isi baris tabel untuk setiap fasilitas
  fasilitasAir.forEach((fasilitas, index) => {
    const volumeHarian = hitungVolumeHarian(fasilitas);
    const kelasK       = kelasKategori(fasilitas.kategori);

    const baris = document.createElement('tr');
    baris.innerHTML = `
      <td>${index + 1}</td>
      <td>${fasilitas.namaFasilitas}</td>
      <td>
        <span class="kategori-badge ${kelasK}">${fasilitas.kategori}</span>
      </td>
      <td>${formatAngka(fasilitas.debitLiterPerMenit)}</td>
      <td>${formatAngka(fasilitas.durasiMenit)}</td>
      <td>${fasilitas.frekuensiHarian}</td>
      <td>${fasilitas.jumlahPengguna}</td>
      <td><strong>${formatAngka(volumeHarian)} L</strong></td>
      <td>
        <div class="td-actions">
          <button class="btn-edit" onclick="editData(${fasilitas.id})">✏️ Edit</button>
          <button class="btn-hapus" onclick="hapusData(${fasilitas.id})">🗑️ Hapus</button>
        </div>
      </td>
    `;
    tbody.appendChild(baris);
  });
}

// ============================================
// FORM - SIMPAN DATA (Tambah / Edit)
// ============================================

/**
 * Menyimpan data dari form ke array fasilitasAir.
 * Jika editId diisi → mode Edit. Jika kosong → mode Tambah.
 * @param {Event} event - Submit event dari form
 */
function simpanData(event) {
  event.preventDefault(); // Cegah reload halaman

  // Ambil nilai dari setiap input
  const namaFasilitas       = document.getElementById('namaFasilitas').value.trim();
  const kategori            = document.getElementById('kategori').value;
  const debitLiterPerMenit  = parseFloat(document.getElementById('debit').value);
  const durasiMenit         = parseFloat(document.getElementById('durasi').value);
  const frekuensiHarian     = parseInt(document.getElementById('frekuensi').value);
  const jumlahPengguna      = parseInt(document.getElementById('pengguna').value);
  const editId              = document.getElementById('editId').value;

  // Validasi: pastikan tidak ada nilai yang NaN atau kosong
  if (!namaFasilitas || !kategori || isNaN(debitLiterPerMenit) ||
      isNaN(durasiMenit) || isNaN(frekuensiHarian) || isNaN(jumlahPengguna)) {
    tampilkanToast('Mohon isi semua data dengan benar!', 'warning');
    return;
  }

  if (editId) {
    // ---- MODE EDIT ----
    // Cari index fasilitas dengan id yang sesuai
    const idx = fasilitasAir.findIndex(f => f.id === parseInt(editId));

    if (idx !== -1) {
      // Update properti objek yang sudah ada
      fasilitasAir[idx].namaFasilitas      = namaFasilitas;
      fasilitasAir[idx].kategori           = kategori;
      fasilitasAir[idx].debitLiterPerMenit = debitLiterPerMenit;
      fasilitasAir[idx].durasiMenit        = durasiMenit;
      fasilitasAir[idx].frekuensiHarian    = frekuensiHarian;
      fasilitasAir[idx].jumlahPengguna     = jumlahPengguna;
    }

    tampilkanToast('✅ Data berhasil diperbarui!', 'success');

  } else {
    // ---- MODE TAMBAH ----
    // Buat objek baru dan masukkan ke array
    const fasilitasBaru = {
      id:                nextId,       // ID unik
      namaFasilitas:     namaFasilitas,
      kategori:          kategori,
      debitLiterPerMenit: debitLiterPerMenit,
      durasiMenit:       durasiMenit,
      frekuensiHarian:   frekuensiHarian,
      jumlahPengguna:    jumlahPengguna
    };

    fasilitasAir.push(fasilitasBaru); // Tambah ke akhir array
    nextId++;                          // Increment ID counter

    tampilkanToast('✅ Data fasilitas berhasil ditambahkan!', 'success');
  }

  // Simpan ke LocalStorage
  simpanKeLocalStorage();

  // Reset form ke kondisi awal
  resetForm();

  // Render ulang semua tampilan
  renderSemua();
}

// ============================================
// EDIT DATA
// ============================================

/**
 * Mengisi form dengan data fasilitas yang ingin diedit.
 * @param {number} id - ID fasilitas yang akan diedit
 */
function editData(id) {
  // Cari fasilitas berdasarkan ID
  const fasilitas = fasilitasAir.find(f => f.id === id);

  if (!fasilitas) {
    tampilkanToast('Data tidak ditemukan!', 'danger');
    return;
  }

  // Isi form dengan data fasilitas
  document.getElementById('namaFasilitas').value  = fasilitas.namaFasilitas;
  document.getElementById('kategori').value        = fasilitas.kategori;
  document.getElementById('debit').value           = fasilitas.debitLiterPerMenit;
  document.getElementById('durasi').value          = fasilitas.durasiMenit;
  document.getElementById('frekuensi').value       = fasilitas.frekuensiHarian;
  document.getElementById('pengguna').value        = fasilitas.jumlahPengguna;
  document.getElementById('editId').value          = fasilitas.id; // Simpan ID di hidden field

  // Ubah teks tombol simpan
  document.getElementById('btnSimpan').textContent = '💾 Perbarui Data';

  // Scroll ke atas agar form terlihat
  document.getElementById('section-input').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// HAPUS DATA
// ============================================

/**
 * Menghapus fasilitas dari array berdasarkan ID.
 * @param {number} id - ID fasilitas yang akan dihapus
 */
function hapusData(id) {
  // Konfirmasi sebelum menghapus
  const konfirm = confirm('Yakin ingin menghapus data ini?');
  if (!konfirm) return;

  // Filter: buat array baru tanpa fasilitas yang ID-nya sesuai
  fasilitasAir = fasilitasAir.filter(f => f.id !== id);

  // Simpan perubahan ke LocalStorage
  simpanKeLocalStorage();

  // Render ulang semua tampilan
  renderSemua();

  tampilkanToast('🗑️ Data berhasil dihapus!', 'danger');
}

// ============================================
// RESET FORM
// ============================================

/**
 * Mengosongkan semua input form dan kembali ke mode tambah.
 */
function resetForm() {
  document.getElementById('formFasilitas').reset();
  document.getElementById('editId').value          = '';
  document.getElementById('btnSimpan').textContent = '💾 Simpan Data';
}

// ============================================
// UPDATE KALKULASI VOLUME
// ============================================

/**
 * Menghitung dan menampilkan total volume harian & bulanan.
 */
function updateKalkulasi() {
  const totalHarian  = hitungTotalHarian();
  const totalBulanan = totalHarian * 30;

  document.getElementById('totalHarian').textContent   = `${formatAngka(totalHarian)} Liter`;
  document.getElementById('totalBulanan').textContent  = `${formatAngka(totalBulanan)} Liter`;
  document.getElementById('jumlahFasilitas').textContent = `${fasilitasAir.length} Fasilitas`;
}

/**
 * Memperbarui badge jumlah fasilitas di topbar.
 */
function updateJumlahFasilitas() {
  document.getElementById('totalFasilitas').textContent = fasilitasAir.length;
}

// ============================================
// PERSAMAAN LINEAR & GRAFIK
// ============================================

/**
 * Memperbarui tampilan persamaan linear V(x) = a * x
 * dan menggambar grafik garisnya.
 */
function updatePersamaanLinear() {
  const a = hitungTotalHarian(); // 'a' = total pemakaian per hari

  // Tampilkan persamaan
  const formulaEl = document.getElementById('formulaDisplay');
  formulaEl.textContent = `V(x) = ${formatAngka(a)}x`;

  // Contoh hasil untuk 1, 7, dan 30 hari
  document.getElementById('ex1Hari').textContent  = `${formatAngka(a * 1)} L`;
  document.getElementById('ex7Hari').textContent  = `${formatAngka(a * 7)} L`;
  document.getElementById('ex30Hari').textContent = `${formatAngka(a * 30)} L`;

  // Gambar grafik
  gambarGrafik(a);
}

/**
 * Menggambar grafik garis di canvas menggunakan Canvas API.
 * @param {number} a - Total pemakaian air per hari (koefisien)
 */
function gambarGrafik(a) {
  const canvas = document.getElementById('grafikLinear');
  const ctx    = canvas.getContext('2d');

  // Ukuran canvas
  const lebar  = canvas.width;
  const tinggi = canvas.height;

  // Margin di dalam canvas
  const marginKiri  = 70;
  const marginBawah = 40;
  const marginAtas  = 20;
  const marginKanan = 20;

  // Area plot
  const plotLebar  = lebar  - marginKiri - marginKanan;
  const plotTinggi = tinggi - marginBawah - marginAtas;

  // Bersihkan canvas
  ctx.clearRect(0, 0, lebar, tinggi);

  // === BACKGROUND ===
  ctx.fillStyle = '#f8fbff';
  ctx.fillRect(0, 0, lebar, tinggi);

  // Data titik grafik: x dari 0 sampai 30
  const jumlahHariMax = 30;
  const nilaiMax      = a * jumlahHariMax;

  // === GARIS GRID (horizontal) ===
  ctx.strokeStyle = '#e0eef5';
  ctx.lineWidth   = 1;
  const gridCount = 5;

  for (let i = 0; i <= gridCount; i++) {
    const y = marginAtas + plotTinggi - (i / gridCount) * plotTinggi;
    ctx.beginPath();
    ctx.moveTo(marginKiri, y);
    ctx.lineTo(marginKiri + plotLebar, y);
    ctx.stroke();

    // Label sumbu Y
    const nilaiY = nilaiMax > 0 ? (i / gridCount) * nilaiMax : i * 100;
    ctx.fillStyle    = '#5a7a8a';
    ctx.font         = '11px Inter, sans-serif';
    ctx.textAlign    = 'right';
    ctx.fillText(formatAngka(Math.round(nilaiY)), marginKiri - 6, y + 4);
  }

  // === SUMBU X & Y ===
  ctx.strokeStyle = '#90bad0';
  ctx.lineWidth   = 1.5;

  // Sumbu Y
  ctx.beginPath();
  ctx.moveTo(marginKiri, marginAtas);
  ctx.lineTo(marginKiri, marginAtas + plotTinggi);
  ctx.stroke();

  // Sumbu X
  ctx.beginPath();
  ctx.moveTo(marginKiri, marginAtas + plotTinggi);
  ctx.lineTo(marginKiri + plotLebar, marginAtas + plotTinggi);
  ctx.stroke();

  // === LABEL SUMBU X (0, 7, 14, 21, 30) ===
  const titikX = [0, 7, 14, 21, 30];
  ctx.fillStyle = '#5a7a8a';
  ctx.font      = '11px Inter, sans-serif';
  ctx.textAlign = 'center';

  titikX.forEach(hari => {
    const xPos = marginKiri + (hari / jumlahHariMax) * plotLebar;
    const yPos = marginAtas + plotTinggi;

    // Garis tick
    ctx.beginPath();
    ctx.moveTo(xPos, yPos);
    ctx.lineTo(xPos, yPos + 5);
    ctx.stroke();

    ctx.fillText(`${hari}h`, xPos, yPos + 16);
  });

  // === GAMBAR GARIS GRAFIK ===
  if (a <= 0) {
    // Jika belum ada data, tampilkan teks informasi
    ctx.fillStyle = '#aac4d4';
    ctx.font      = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tambahkan data untuk melihat grafik', lebar / 2, tinggi / 2);
    return;
  }

  // Area bawah grafik (shading)
  ctx.beginPath();
  ctx.moveTo(marginKiri, marginAtas + plotTinggi); // Titik awal (0,0)

  for (let hari = 0; hari <= jumlahHariMax; hari++) {
    const volume = a * hari;
    const xPos   = marginKiri + (hari / jumlahHariMax) * plotLebar;
    const yPos   = marginAtas + plotTinggi - (volume / nilaiMax) * plotTinggi;
    ctx.lineTo(xPos, yPos);
  }

  ctx.lineTo(marginKiri + plotLebar, marginAtas + plotTinggi); // Kembali ke bawah
  ctx.closePath();

  // Gradient untuk area
  const gradientArea = ctx.createLinearGradient(0, marginAtas, 0, marginAtas + plotTinggi);
  gradientArea.addColorStop(0, 'rgba(0, 119, 182, 0.18)');
  gradientArea.addColorStop(1, 'rgba(0, 180, 216, 0.03)');
  ctx.fillStyle = gradientArea;
  ctx.fill();

  // Garis grafik utama
  ctx.beginPath();
  ctx.moveTo(marginKiri, marginAtas + plotTinggi); // (0, 0)

  for (let hari = 0; hari <= jumlahHariMax; hari++) {
    const volume = a * hari;
    const xPos   = marginKiri + (hari / jumlahHariMax) * plotLebar;
    const yPos   = marginAtas + plotTinggi - (volume / nilaiMax) * plotTinggi;
    ctx.lineTo(xPos, yPos);
  }

  const gradientLine = ctx.createLinearGradient(marginKiri, 0, marginKiri + plotLebar, 0);
  gradientLine.addColorStop(0, '#0077b6');
  gradientLine.addColorStop(1, '#00b4d8');

  ctx.strokeStyle = gradientLine;
  ctx.lineWidth   = 2.5;
  ctx.lineJoin    = 'round';
  ctx.stroke();

  // === TITIK-TITIK KHUSUS (1, 7, 30 hari) ===
  const titikSpesial = [1, 7, 30];
  titikSpesial.forEach(hari => {
    const volume = a * hari;
    const xPos   = marginKiri + (hari / jumlahHariMax) * plotLebar;
    const yPos   = marginAtas + plotTinggi - (volume / nilaiMax) * plotTinggi;

    // Lingkaran titik
    ctx.beginPath();
    ctx.arc(xPos, yPos, 5, 0, Math.PI * 2);
    ctx.fillStyle   = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#0077b6';
    ctx.lineWidth   = 2;
    ctx.stroke();

    // Label nilai di atas titik
    ctx.fillStyle = '#0077b6';
    ctx.font      = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    const labelY  = yPos - 10;
    ctx.fillText(`${formatAngka(Math.round(volume))}L`, xPos, labelY);
  });
}

// ============================================
// SIMULASI PENGHEMATAN AIR
// ============================================

/**
 * Menghitung dan menampilkan simulasi penghematan air
 * berdasarkan persentase slider.
 */
function hitungPenghematan() {
  const slider      = document.getElementById('sliderHemat');
  const persentase  = parseInt(slider.value);

  // Update tampilan badge persentase
  document.getElementById('sliderValueBadge').textContent = `${persentase}%`;

  // Update warna fill slider secara dinamis
  slider.style.setProperty('--range-fill', `${(persentase / 50) * 100}%`);

  // Ambil total volume harian
  const volumeHarian = hitungTotalHarian();

  // Hitung penghematan sesuai rumus
  const airDihemat          = volumeHarian * persentase / 100;
  const volumeSetelah       = volumeHarian - airDihemat;
  const penghematanBulanan  = airDihemat * 30;

  // Tampilkan hasil ke layar
  document.getElementById('hematSebelum').textContent = `${formatAngka(volumeHarian)} Liter`;
  document.getElementById('hematAir').textContent     = `${formatAngka(airDihemat)} Liter`;
  document.getElementById('hematSetelah').textContent = `${formatAngka(volumeSetelah)} Liter`;
  document.getElementById('hematBulanan').textContent = `${formatAngka(penghematanBulanan)} Liter`;
}

// ============================================
// DETEKSI FASILITAS PALING BOROS
// ============================================

/**
 * Menemukan fasilitas dengan volume harian tertinggi
 * menggunakan metode reduce(), lalu menampilkannya.
 */
function updateFasilitasBoros() {
  const borosEmpty  = document.getElementById('borosEmpty');
  const borosResult = document.getElementById('borosResult');

  if (fasilitasAir.length === 0) {
    // Tidak ada data: tampilkan pesan kosong
    borosEmpty.style.display  = 'flex';
    borosResult.style.display = 'none';
    return;
  }

  // Sembunyikan pesan kosong, tampilkan hasil
  borosEmpty.style.display  = 'none';
  borosResult.style.display = 'block';

  // Gunakan reduce() untuk menemukan fasilitas paling boros
  const fasilitasBoros = fasilitasAir.reduce((paling, fasilitas) => {
    const volumePaling   = hitungVolumeHarian(paling);
    const volumeSekarang = hitungVolumeHarian(fasilitas);
    return volumeSekarang > volumePaling ? fasilitas : paling;
  }, fasilitasAir[0]); // Nilai awal: fasilitas pertama

  const volumeBoros = hitungVolumeHarian(fasilitasBoros);

  // Tampilkan informasi fasilitas paling boros
  document.getElementById('borosNama').textContent    = fasilitasBoros.namaFasilitas;
  document.getElementById('borosKategori').textContent = fasilitasBoros.kategori;
  document.getElementById('borosVolume').textContent  = `${formatAngka(volumeBoros)} Liter/Hari`;

  // ---- BUAT RANKING SEMUA FASILITAS ----
  // Buat salinan array, hitung volume, lalu urutkan dari terbesar
  const diurutkan = fasilitasAir
    .map(f => ({
      ...f,
      volumeHarian: hitungVolumeHarian(f)
    }))
    .sort((a, b) => b.volumeHarian - a.volumeHarian); // Urut descending

  // Render daftar ranking
  const rankingList = document.getElementById('rankingList');
  rankingList.innerHTML = '';

  diurutkan.forEach((fasilitas, index) => {
    const peringkat    = index + 1;
    const kelasRank    = peringkat <= 3 ? `rank-${peringkat}` : '';

    const item = document.createElement('div');
    item.className = 'ranking-item';
    item.innerHTML = `
      <div class="ranking-no ${kelasRank}">${peringkat}</div>
      <div class="ranking-nama">${fasilitas.namaFasilitas}
        <small style="color:#5a7a8a; display:block;">${fasilitas.kategori}</small>
      </div>
      <div class="ranking-volume">${formatAngka(fasilitas.volumeHarian)} L/hari</div>
    `;
    rankingList.appendChild(item);
  });
}

// ============================================
// NAVIGASI SIDEBAR
// ============================================

/**
 * Mengatur nav-item aktif di sidebar saat diklik.
 * @param {HTMLElement} elDiklik - Elemen nav-item yang diklik
 */
function setActive(elDiklik) {
  // Hapus class 'active' dari semua nav-item
  const semuaNav = document.querySelectorAll('.nav-item');
  semuaNav.forEach(el => el.classList.remove('active'));

  // Tambah class 'active' ke nav-item yang diklik
  elDiklik.classList.add('active');

  // Tutup sidebar di mobile setelah klik
  if (window.innerWidth <= 900) {
    document.getElementById('sidebar').classList.remove('open');
  }
}

/**
 * Membuka/menutup sidebar di tampilan mobile.
 */
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}

// ============================================
// JALANKAN APLIKASI
// ============================================

// Jalankan fungsi init saat DOM sudah siap
document.addEventListener('DOMContentLoaded', init);
