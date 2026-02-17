const FILE_NAME = "notes.txt"
const newNote = "This is a new note.happy coding!\n";

//1. CREATE
async function addNote(content: string) {
try {
    const file = Bun.file(FILE_NAME);
    const existingContent = await file.exists() ? await file.text() : "";
    const timestamp = new Date().toISOString().replace('T', ' ').split('.')[0];
    const formattedNote = `[${timestamp}] ${content}\n`;
    
    await Bun.write(FILE_NAME, existingContent + formattedNote);
    
    console.log("✅ Catatan berhasil disimpan!");
  } catch (error) {
    console.error("❌ Gagal menyimpan catatan:", error);
  }
}

// 2. READ
async function readNotes() {
  const file = Bun.file(FILE_NAME);

  if (!await file.exists()) {
    console.log("\n📭 Belum ada catatan");
    return;
  }

  const content = await file.text();
  const lines = content.trim().split("\n").filter(line => line.trim() !== "");

  if (lines.length === 0) {
    console.log("\n📭 Catatan kosong");
    return;
  }

  console.log("\n--- DAFTAR CATATAN ---");
  lines.forEach((line, i) => {
    console.log(`${i + 1}. ${line}`);
  });
  console.log("----------------------\n"); 
}

// 3. DELETE 
async function deleteNote(number: number) {
  const file = Bun.file(FILE_NAME);

  if (!(await file.exists())) {
    console.log(" Tidak ada file catatan");
    return;
  }

  const content = await file.text();
  const lines = content.trim().split("\n").filter(line => line.trim() !== "");

  if (number < 1 || number > lines.length) {
    console.log(`Nomor tidak valid. Total ada ${lines.length} catatan.`);
    return;
  }

  // Hapus catatan dari array
  const removed = lines.splice(number - 1, 1);
  const newContent = lines.length > 0 ? lines.join("\n") + "\n" : "";
  await Bun.write(FILE_NAME, newContent);

  console.log(`Catatan dihapus: ${removed}`);
}

//4. UPDATE
async function updateNote(number: number, newContent: string) {
  const file = Bun.file(FILE_NAME);

  if (!(await file.exists())) {
    console.log("Tidak ada file catatan");
    return;
  }

  const content = await file.text();
  const lines = content.split("\n").filter(line => line.trim() !== "");

  if (number < 1 || number > lines.length) {
    console.log(`Nomor tidak valid. Total catatan: ${lines.length}`);
    return;
  }

  const timestamp = new Date().toISOString().replace('T', ' ').split('.')[0]; 
  lines[number - 1] = `[${timestamp}] ${newContent}`;

  await Bun.write(FILE_NAME, lines.join("\n") + "\n");
  
  console.log(`Catatan nomor ${number} berhasil diperbarui!`);
}

// 5. SEARCH - Cari catatan berdasarkan kata kunci
async function searchNotes(keyword: string) {
  const file = Bun.file(FILE_NAME);

  if (!(await file.exists())) {
    console.log("Tidak ada file catatan");
    return;
  }

  const content = await file.text();
  const lines = content
    .split("\n")
    .filter(line => line.trim() !== "");

  const results = lines.filter(line =>
    line.toLowerCase().includes(keyword.toLowerCase())
  );

  if (results.length === 0) {
    console.log(`Tidak ditemukan catatan dengan kata: "${keyword}"`);
    return;
  }

  console.log(`HASIL PENCARIAN: "${keyword}"`);
  results.forEach((line, i) => {
    console.log(`${i + 1}. ${line}`);
  });
  console.log("----------------------\n");
}

// Ambil input dari terminal: bun run index.ts "isi catatan"
const command = Bun.argv[2]; 
const value = Bun.argv[3];
const extra = Bun.argv[4]; 


if (command === "list" || command === "view") {
  await readNotes();
} 
// 1. Cek perintah UPDATE dulu
else if (command === "update") {
  if (value && extra) {
    const num = parseInt(value);
    if (!isNaN(num)) {
      await updateNote(num, extra);
      await readNotes();
    } else {
      console.log("Nomor harus berupa angka!");
    }
  } else {
    console.log('Contoh: bun index.ts update 1 "isi baru"');
  }
} 
// 2. Cek perintah DELETE
else if (command === "delete") {
  if (value) {
    const num = parseInt(value);
    if (!isNaN(num)) {
      await deleteNote(num);
      await readNotes();
    } else {
      console.log("Nomor harus berupa angka!");
    }
  } else {
    console.log("Contoh: bun index.ts delete 1");
  }
}

else if (command === "search") {
  if (value) {
    await searchNotes(value);
  } else {
    console.log('Contoh: bun index.ts search coding');
  }
}

else if (command) {
  await addNote(command);
  await readNotes();
} 
else {
  
  console.log(`
  📒 DAILY NOTES - CLI
  --------------------
  Tambah : bun index.ts "isi catatan"
  Lihat  : bun index.ts list
  Edit   : bun index.ts update [nomor] "isi baru"
  Hapus  : bun index.ts delete [nomor]
  Search : bun index.ts search "kata yang dicari"
  `);
}



