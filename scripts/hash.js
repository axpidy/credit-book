const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('\n--- Generator Hash Password Kelola Pinjaman ---');

rl.question('Masukkan Password yang ingin di-hash: ', (password) => {
    if (!password) {
        console.log('Password tidak boleh kosong!');
        process.exit(1);
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    console.log('\n====================================================');
    console.log('HASIL HASH ANDA (Copy kode di bawah ini):');
    console.log('----------------------------------------------------');
    console.log(hash);
    console.log('====================================================\n');
    console.log('Petunjuk: Paste kode di atas ke kolom password di Neon Console.\n');

    rl.close();
});
