# Quick Sort Rekursif vs Iteratif pada Catatan Harga Saham Harian

Tugas Besar Analisis Kompleksitas Algoritma 2026/2027, S1 Informatika, Fakultas Informatika, Telkom University. <br>
Proyek ini membandingkan Quick Sort rekursif dan iteratif (stack eksplisit) dalam Python untuk mengurutkan catatan harga saham IBM menurut `Date` atau `Close`. 
Keduanya memakai partisi Lomuto yang sama (pivot elemen terakhir, tanpa optimasi), sehingga perbedaan hanya ada pada tempat penyimpanan rentang tertunda.

## Rancangan pengujian

+ **Data:** [Kaggle Stock Market Dataset](https://www.kaggle.com/datasets/jacksoncrow/stock-market-dataset), berkas `IBM.csv` (14.663 baris).
+ **Ukuran masukan (n):** 1, 10, 100, 500, 1.000, 2.000, 5.000, 10.000.
+ **Skenario:** `riil_urut_date`, `riil_urut_close`, `terurut_turun`, `acak`, `banyak_duplikat`.
+ **Metrik:** waktu minimum (5 pengulangan), jumlah perbandingan, pemanggilan partisi, kedalaman rekursi maksimum,
  ukuran stack eksplisit maksimum, dan uji batas rekursi bawaan Python (1.000).
+ **Lingkungan:** Python 3.13.18 di Google Colab, seed 2026.

## Hasil utama

+ Waktu eksekusi: rasio waktu minimum rekursif/iteratif berkisar 0,975 sampai 1,058. Tanpa uji statistik, data tidak mendukung klaim bahwa salah satu versi lebih cepat.
+ Stack: pada n = 10.000, kedalaman rekursi mencapai 9.999 pada data terurut, sedangkan stack eksplisit hanya 1.
+ Batas rekursi 1.000: hanya versi rekursif yang gagal (`RecursionError`), pada data terurut mulai n = 1.000 dan pada `banyak_duplikat` di n = 10.000.
+ Perbedaan kedua versi terletak pada ketahanan terhadap batas rekursi, bukan pada kecepatan atau jumlah operasi.

<table>
  <tr>
    <td>Skenario (n = 10.000)</td>
    <td>Perbandingan</td>
    <td>Kedalaman rekursi</td>
    <td>Stack eksplisit</td>
  </tr>
  <tr>
    <td>riil_urut_date</td>
    <td>49.995.000</td>
    <td>9.999</td>
    <td>1</td>
  </tr>
  <tr>
    <td>riil_urut_close</td>
    <td>1.170.297</td>
    <td>252</td>
    <td>201</td>
  </tr>
  <tr>
    <td>terurut_turun</td>
    <td>49.995.000</td>
    <td>9.999</td>
    <td>1</td>
  </tr>
  <tr>
    <td>acak</td>
    <td>157.968</td>
    <td>40</td>
    <td>16</td>
  </tr>
  <tr>
    <td>banyak_duplikat</td>
    <td>5.039.446</td>
    <td>1.038</td>
    <td>6</td>
  </tr>
</table>

Keterbatasan: satu dataset, satu bahasa, perangkat keras Colab bersama, dan jumlah *swap* tidak diukur.
