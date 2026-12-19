# TodoApp — React Native + Expo + Firebase

Project latihan CRUD berdasarkan PDF tugas. Fitur: tambah, tampil, edit, hapus.

## Menjalankan aplikasi

1. Ekstrak ZIP.
2. Buka folder `TodoApp-ReactNative-Expo-Firebase` di VS Code.
3. Buka Terminal di VS Code, pastikan terminal berada di folder project.
4. Jalankan:

   ```bash
   npm install
   npx expo start
   ```

5. Buka Expo Go di HP Android dan scan QR. Pastikan laptop dan HP berada di jaringan Wi-Fi yang sama. Jika tidak bisa, coba `npx expo start --tunnel`.

## Menghubungkan Firebase (agar data online)

Aplikasi bisa langsung dicoba dalam mode lokal tanpa konfigurasi Firebase. Untuk memenuhi bagian Firebase pada tugas:

1. Buka https://console.firebase.google.com/ dan buat project.
2. Tambahkan aplikasi Web (ikon `</>`), lalu salin konfigurasi Firebase.
3. Tempel nilai konfigurasi ke `firebaseConfig.js`, menggantikan teks `ISI_...`.
4. Buka Build > Firestore Database > Create database. Untuk latihan kelas, pilih Test mode jika sesuai instruksi dosen.
5. Jalankan ulang Expo (`Ctrl+C`, lalu `npx expo start`).

Saat konfigurasi Firebase sudah diisi, aplikasi otomatis memakai koleksi Firestore bernama `todos` dengan field `heading` dan `createdAt`. Jika belum diisi, aplikasi memakai penyimpanan lokal HP (AsyncStorage), bukan database online.

## Catatan
- Jangan membagikan kredensial project Firebase secara publik.
- Jika Firestore menolak akses, periksa aturan (Rules) dan pengaturan database Firebase.
- Untuk penggunaan produksi, tambahkan Firebase Authentication dan aturan keamanan yang sesuai.
