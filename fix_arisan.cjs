const fs = require('fs');
let path = 'api.kkpus.id/controllers/financing/getArisanReport.js';
let content = fs.readFileSync(path, 'utf8');

// The current state has these issues (lines 174-201):
// '1100': // Piutang Anggota     -> needs { added
// '9900': // Hibah              -> needs { added  
// '6900': // Kerugian Cadangan   -> needs { added
// '2100': // Utang Anggota      -> needs { added
// '1500': // Aset Tetap pinjam   -> needs { added
// '2000': // Sisa Hasil Usaha    -> needs { added
// '6000': // Beban Operasional   -> needs { added
// The trailing commas after each entry need to become }

// Also line 201: }; -> }, then };

// Let's fix step by step

// 1. Add { after '1100': // Piutang Anggota
content = content.replace(/'1100': \/\/ Piutang Anggota/, "'1100': { // Piutang Anggota");

// 2. Add { after '9900': // Hibah  
content = content.replace(/'9900': \/\/ Hibah/, "'9900': { // Hibah");

// 3. Add { after '6900': // Kerugian Cadangan
content = content.replace(/'6900': \/\/ Kerugian Kadangan/, "'6900': { // Kerugian Cadangan");

// Oops wrong, let me fix:
content = content.replace(/'6900': \/\/ Kerugian Cadangan/, "'6900': { // Kerugian Cadangan");

// 4. Add { after '2100': // Utang Anggota
content = content.replace(/'2100': \/\/ Utang Anggota/, "'2100': { // Utang Anggota");

// 5. Add { after '1500': // Aset Tetap pinjam
content = content.replace(/'1500': \/\/ Aset Tetap pinjam/, "'1500': { // Aset Tetap pinjam");

// 6. Add { after '2000': // Sisa Hasil Usaha
content = content.replace(/'2000': \/\/ Sisa Hasil Usaha/, "'2000': { // Sisa Hasil Usaha");

// 7. Add { after '6000': // Beban Operasional
content = content.replace(/'6000': \/\/ Beban Operasional/, "'6000': { // Beban Operasional");

// Now fix the trailing commas that should be }
// The entries that needed { now have it, but the , after mutasi block should become }
// Looking at the file, the pattern is: after mutasi: { debet: 0, kredit: 0 } there's a line with "      ,"
// That comma needs to become "      }"

console.log("Current content around lines 174-201:");
const lines = content.split('\n');
for (let i = 173; i < 202; i++) {
  console.log((i+1) + ': ' + lines[i].replace(/\r/g, ''));
}
